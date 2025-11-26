#!/usr/bin/env node
/**
 * Modern CLI for @jam/cocos-protobuf
 * Supports init, generate, and watch commands
 */
import { Command } from 'commander';
import * as path from 'path';
import { logger } from './utils/logger';
import { loadConfig, createDefaultConfig, DEFAULT_CONFIG } from './config';
import { generate } from './generator';

const program = new Command();

program
  .name('pb-cocos')
  .description('Modern protobuf code generator for HTML5 game engines by Jam')
  .version('1.0.0');

/**
 * Init command - creates default configuration
 */
program
  .command('init')
  .description('Initialize protobuf configuration in current directory')
  .option('-d, --dir <directory>', 'Target directory', '.')
  .action(async (options) => {
    try {
      const projectRoot = path.resolve(options.dir);
      logger.title('Initializing @jam/cocos-protobuf');
      logger.info(`Target directory: ${projectRoot}`);

      await createDefaultConfig(projectRoot);

      logger.section('Creating directory structure');
      const fs = await import('fs-extra');
      await fs.ensureDir(path.join(projectRoot, DEFAULT_CONFIG.sourceRoot));
      await fs.ensureDir(path.join(projectRoot, path.dirname(DEFAULT_CONFIG.outputFile)));

      logger.success(`Created: ${DEFAULT_CONFIG.sourceRoot}/`);
      logger.success(`Created: ${path.dirname(DEFAULT_CONFIG.outputFile)}/`);

      logger.section('Initialization completed!');
      logger.info('Next steps:');
      logger.info(`  1. Put your .proto files in ${DEFAULT_CONFIG.sourceRoot}/`);
      logger.info('  2. Run: pb-cocos generate');
      logger.info('  3. (Optional) Customize pbconfig.json');
    } catch (error) {
      logger.error(error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  });

/**
 * Generate command - generates code from proto files
 */
program
  .command('generate')
  .description('Generate JavaScript and TypeScript from proto files')
  .option('-d, --dir <directory>', 'Project directory', '.')
  .option('-c, --config <file>', 'Config file path', 'pbconfig.json')
  .option('-v, --verbose', 'Verbose output', false)
  .action(async (options) => {
    try {
      logger.setVerbose(options.verbose);

      const projectRoot = path.resolve(options.dir);
      logger.title('@jam/cocos-protobuf Generator');
      logger.info(`Project directory: ${projectRoot}`);

      // Load configuration
      const config = await loadConfig(projectRoot);
      logger.debug('Configuration loaded');

      // Generate
      const result = await generate(config, projectRoot);

      if (result.success) {
        // Show warnings
        if (result.warnings.length > 0) {
          logger.section('Warnings:');
          result.warnings.forEach((warning) => logger.warn(warning));
        }

        // Show output files
        logger.section('Output files:');
        logger.success(`JavaScript: ${path.relative(projectRoot, result.outputFiles.js)}`);
        logger.success(`Minified: ${path.relative(projectRoot, result.outputFiles.minJs)}`);
        logger.success(`TypeScript: ${path.relative(projectRoot, result.outputFiles.dts)}`);

        process.exit(0);
      } else {
        logger.error('Generation failed!');
        if (result.error) {
          console.error('\n' + result.error);
        }
        process.exit(1);
      }
    } catch (error) {
      logger.error(error instanceof Error ? error.message : String(error));
      if (options.verbose && error instanceof Error && error.stack) {
        console.error(error.stack);
      }
      process.exit(1);
    }
  });

/**
 * Watch command - watch proto files and regenerate on changes
 */
program
  .command('watch')
  .description('Watch proto files and regenerate on changes')
  .option('-d, --dir <directory>', 'Project directory', '.')
  .option('-v, --verbose', 'Verbose output', false)
  .action(async (options) => {
    try {
      logger.setVerbose(options.verbose);

      const projectRoot = path.resolve(options.dir);
      const config = await loadConfig(projectRoot);
      const sourceDir = path.join(projectRoot, config.sourceRoot);

      logger.title('Watch mode enabled');
      logger.info(`Watching: ${sourceDir}`);
      logger.info('Press Ctrl+C to stop\n');

      // Initial generation
      await generate(config, projectRoot);

      // Setup watcher
      const chokidar = await import('chokidar');
      const watcher = chokidar.watch(path.join(sourceDir, '*.proto'), {
        persistent: true,
        ignoreInitial: true,
      });

      watcher.on('change', async (filePath: string) => {
        logger.info(`\nFile changed: ${path.basename(filePath)}`);
        await generate(config, projectRoot);
      });

      watcher.on('add', async (filePath: string) => {
        logger.info(`\nFile added: ${path.basename(filePath)}`);
        await generate(config, projectRoot);
      });

      watcher.on('unlink', async (filePath: string) => {
        logger.info(`\nFile removed: ${path.basename(filePath)}`);
        await generate(config, projectRoot);
      });
    } catch (error) {
      logger.error(error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  });

/**
 * Info command - shows current configuration
 */
program
  .command('info')
  .description('Show current configuration')
  .option('-d, --dir <directory>', 'Project directory', '.')
  .action(async (options) => {
    try {
      const projectRoot = path.resolve(options.dir);
      const config = await loadConfig(projectRoot);

      logger.title('Configuration Info');
      console.log(JSON.stringify(config, null, 2));
    } catch (error) {
      logger.error(error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  });

// Parse commands
program.parse();
