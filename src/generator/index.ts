/**
 * Core protobuf code generator
 * Modern implementation with proto2/proto3 support
 */
import * as fs from 'fs-extra';
import * as path from 'path';
import * as os from 'os';
import { minify } from 'terser';
import { ProtobufConfig, GenerationResult, ProtoFileInfo } from '../types';
import { logger } from '../utils/logger';
import { parseProtoDirectory, validateProtoFiles, autoFixProtoContent } from '../utils/proto-parser';
import { fixDtsContent } from './dts-fixer';
import { execPbjs, execPbts } from './pbjs-executor';

/**
 * Main generator class
 */
export class ProtobufGenerator {
  private config: ProtobufConfig;
  private projectRoot: string;
  private tempDir: string;

  constructor(config: ProtobufConfig, projectRoot: string) {
    this.config = config;
    this.projectRoot = projectRoot;
    this.tempDir = path.join(os.tmpdir(), 'pbcocos', Date.now().toString());
  }

  /**
   * Generate protobuf code from .proto files
   */
  async generate(): Promise<GenerationResult> {
    const warnings: string[] = [];

    try {
      logger.section('Starting protobuf generation');

      // Setup temp directory
      await fs.ensureDir(this.tempDir);
      logger.debug(`Temp directory: ${this.tempDir}`);

      // Parse proto files
      const sourceDir = path.join(this.projectRoot, this.config.sourceRoot);
      logger.info(`Scanning proto files in: ${sourceDir}`);

      if (!(await fs.pathExists(sourceDir))) {
        throw new Error(`Source directory not found: ${sourceDir}`);
      }

      const protoFiles = await parseProtoDirectory(sourceDir);
      logger.success(`Found ${protoFiles.length} proto file(s)`);

      // Validate files
      const { needsFix, syntaxInfo } = validateProtoFiles(protoFiles);

      // Log syntax info
      logger.info('Proto syntax versions:');
      syntaxInfo.forEach((count, syntax) => {
        logger.info(`  - ${syntax}: ${count} file(s)`);
      });

      // Handle files without package
      let processedFiles = protoFiles;
      if (needsFix.length > 0) {
        logger.warn(`${needsFix.length} file(s) without package declaration`);

        if (this.config.autoFixPackage) {
          logger.info('Auto-fixing enabled, adding package declarations...');
          processedFiles = await this.fixProtoFiles(protoFiles);
          warnings.push(`Auto-fixed ${needsFix.length} file(s) by adding package declarations`);
        } else {
          throw new Error(
            `Proto files must have package declarations. Files without package:\n` +
              needsFix.map((f) => `  - ${f.name}`).join('\n') +
              `\n\nTip: Set "autoFixPackage": true in pbconfig.json to auto-fix`
          );
        }
      }

      // Generate JavaScript code
      logger.section('Generating JavaScript code');
      const jsFile = await this.generateJavaScript(processedFiles, sourceDir);
      logger.success(`Generated: ${path.basename(jsFile)}`);

      // Minify JavaScript
      logger.info('Minifying JavaScript...');
      const minJsFile = await this.minifyJavaScript(jsFile);
      logger.success(`Generated: ${path.basename(minJsFile)}`);

      // Generate TypeScript definitions
      logger.section('Generating TypeScript definitions');
      const dtsFile = await this.generateTypeScript(jsFile);
      logger.success(`Generated: ${path.basename(dtsFile)}`);

      // Cleanup
      await fs.remove(this.tempDir);
      logger.debug('Cleaned up temp directory');

      logger.section('Generation completed successfully!');

      return {
        success: true,
        outputFiles: {
          js: jsFile,
          minJs: minJsFile,
          dts: dtsFile,
        },
        warnings,
      };
    } catch (error) {
      // Cleanup on error
      await fs.remove(this.tempDir);

      const errorMessage = error instanceof Error ? error.message : String(error);
      logger.error(`Generation failed: ${errorMessage}`);

      return {
        success: false,
        outputFiles: {
          js: '',
          minJs: '',
          dts: '',
        },
        warnings,
        error: errorMessage,
      };
    }
  }

  /**
   * Fix proto files by adding package declarations
   */
  private async fixProtoFiles(files: ProtoFileInfo[]): Promise<ProtoFileInfo[]> {
    const fixedDir = path.join(this.tempDir, 'fixed-protos');
    await fs.ensureDir(fixedDir);

    const fixedFiles: ProtoFileInfo[] = [];

    for (const file of files) {
      let content = file.content;

      if (!file.hasPackage) {
        const defaultPackage = this.config.defaultPackage || 'game.proto';
        content = autoFixProtoContent(file, defaultPackage);
      }

      const fixedPath = path.join(fixedDir, file.name);
      await fs.writeFile(fixedPath, content, 'utf-8');

      // Re-parse fixed file
      const { parseProtoFile } = await import('../utils/proto-parser');
      const fixedInfo = await parseProtoFile(fixedPath);
      fixedFiles.push(fixedInfo);
    }

    return fixedFiles;
  }

  /**
   * Generate JavaScript code using pbjs
   */
  private async generateJavaScript(files: ProtoFileInfo[], sourceDir: string): Promise<string> {
    const tempJsFile = path.join(this.tempDir, 'temp.js');
    const outputFile = path.join(this.projectRoot, this.config.outputFile);

    // Prepare pbjs arguments
    const protoDir = files[0].path.includes(this.tempDir) ? path.dirname(files[0].path) : sourceDir;

    const protoNames = files.map((f) => f.name);

    const args = ['-t', 'static-module', '-w', 'commonjs', '--keep-case', '-p', protoDir, ...protoNames, '-o', tempJsFile];

    // Add options
    if (this.config.options.noCreate) args.unshift('--no-create');
    if (this.config.options.noVerify) args.unshift('--no-verify');
    if (this.config.options.noConvert) args.unshift('--no-convert');
    if (this.config.options.noDelimited) args.unshift('--no-delimited');
    if (this.config.options.forceLong) args.unshift('--force-long');
    if (this.config.options.forceMessage) args.unshift('--force-message');

    // Execute pbjs
    await execPbjs(args);

    // Post-process JavaScript for global mode
    let jsContent = await fs.readFile(tempJsFile, 'utf-8');

    // Transform for browser/game engine global scope
    jsContent = this.transformJavaScriptForGlobal(jsContent);

    // Write final output
    await fs.ensureDir(path.dirname(outputFile));
    await fs.writeFile(outputFile, jsContent, 'utf-8');

    return outputFile;
  }

  /**
   * Transform JavaScript for global scope usage
   */
  private transformJavaScriptForGlobal(content: string): string {
    // Replace CommonJS module with global assignments
    content = content.replace(
      /^\s*"use strict";\s*/m,
      `"use strict";
// @jam/cocos-protobuf generated code
// Compatible with Cocos Creator, Egret, and other HTML5 game engines

var $protobuf = window.protobuf || require("protobufjs/minimal");
$protobuf.roots.default = window;

`
    );

    // Transform module.exports to global window assignments
    content = content.replace(/module\.exports\s*=\s*\$root;?/, 'window.$root = $root;');

    return content;
  }

  /**
   * Minify JavaScript code
   */
  private async minifyJavaScript(jsFile: string): Promise<string> {
    const content = await fs.readFile(jsFile, 'utf-8');
    const minified = await minify(content, {
      compress: {
        dead_code: true,
        drop_debugger: true,
        unused: true,
      },
      mangle: true,
      format: {
        comments: false,
      },
    });

    if (!minified.code) {
      throw new Error('Minification failed');
    }

    const minFile = jsFile.replace('.js', '.min.js');
    await fs.writeFile(minFile, minified.code, 'utf-8');

    return minFile;
  }

  /**
   * Generate TypeScript definitions using pbts
   */
  private async generateTypeScript(jsFile: string): Promise<string> {
    const tempDtsFile = path.join(this.tempDir, 'temp.d.ts');
    const dtsFile = jsFile.replace('.js', '.d.ts');

    // Execute pbts
    await execPbts(['--main', jsFile, '-o', tempDtsFile]);

    // Post-process .d.ts file
    let dtsContent = await fs.readFile(tempDtsFile, 'utf-8');
    dtsContent = fixDtsContent(dtsContent);

    // Write final output
    await fs.writeFile(dtsFile, dtsContent, 'utf-8');

    return dtsFile;
  }
}

/**
 * Generate protobuf code (simplified API)
 */
export async function generate(config: ProtobufConfig, projectRoot: string): Promise<GenerationResult> {
  const generator = new ProtobufGenerator(config, projectRoot);
  return generator.generate();
}
