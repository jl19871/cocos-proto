/**
 * Proto file parser and validator
 * Supports proto2 and proto3, auto-fixes missing package declarations
 */
import * as fs from 'fs-extra';
import * as path from 'path';
import { ProtoFileInfo } from '../types';
import { logger } from './logger';

/**
 * Parse proto file and extract metadata
 */
export async function parseProtoFile(filePath: string): Promise<ProtoFileInfo> {
  const content = await fs.readFile(filePath, 'utf-8');
  const name = path.basename(filePath);

  // Detect syntax version
  const syntax = detectSyntax(content);

  // Check for package declaration
  const packageMatch = content.match(/^\s*package\s+([\w.]+)\s*;/m);
  const hasPackage = !!packageMatch;
  const packageName = packageMatch ? packageMatch[1] : undefined;

  return {
    path: filePath,
    name,
    hasPackage,
    packageName,
    syntax,
    content,
  };
}

/**
 * Detect proto syntax version
 */
function detectSyntax(content: string): 'proto2' | 'proto3' | 'unknown' {
  const syntaxMatch = content.match(/^\s*syntax\s*=\s*["']proto([23])["']\s*;/m);

  if (syntaxMatch) {
    return syntaxMatch[1] === '3' ? 'proto3' : 'proto2';
  }

  // Proto2 is implicit if no syntax declaration
  // Check for proto3-specific features
  if (content.includes('map<')) {
    return 'proto3';
  }

  // Default to proto2 (implicit in older files)
  return content.includes('required') || content.includes('optional') ? 'proto2' : 'unknown';
}

/**
 * Parse all proto files in a directory
 */
export async function parseProtoDirectory(dirPath: string): Promise<ProtoFileInfo[]> {
  const files = await fs.readdir(dirPath);
  const protoFiles = files.filter((file) => path.extname(file) === '.proto');

  if (protoFiles.length === 0) {
    throw new Error(`No .proto files found in: ${dirPath}`);
  }

  logger.debug(`Found ${protoFiles.length} proto file(s)`);

  const results: ProtoFileInfo[] = [];
  for (const file of protoFiles) {
    const filePath = path.join(dirPath, file);
    const info = await parseProtoFile(filePath);
    results.push(info);

    logger.debug(`  - ${file} [${info.syntax}${info.hasPackage ? `, package: ${info.packageName}` : ', no package'}]`);
  }

  return results;
}

/**
 * Auto-fix proto file by adding package declaration
 */
export function autoFixProtoContent(fileInfo: ProtoFileInfo, defaultPackage: string): string {
  if (fileInfo.hasPackage) {
    return fileInfo.content;
  }

  logger.warn(`Auto-fixing ${fileInfo.name}: adding package declaration`);

  let { content } = fileInfo;

  // Find the best position to insert package
  const syntaxMatch = content.match(/^\s*syntax\s*=\s*["']proto[23]["']\s*;/m);

  if (syntaxMatch) {
    // Insert after syntax declaration
    const insertPos = syntaxMatch.index! + syntaxMatch[0].length;
    content = content.slice(0, insertPos) + '\n\npackage ' + defaultPackage + ';\n' + content.slice(insertPos);
  } else {
    // Insert at the beginning (before any imports or messages)
    const lines = content.split('\n');
    let insertIndex = 0;

    // Skip leading comments and empty lines
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line && !line.startsWith('//') && !line.startsWith('/*')) {
        insertIndex = i;
        break;
      }
    }

    lines.splice(insertIndex, 0, `package ${defaultPackage};`, '');
    content = lines.join('\n');
  }

  return content;
}

/**
 * Validate proto files and return files that need fixing
 */
export function validateProtoFiles(files: ProtoFileInfo[]): {
  valid: ProtoFileInfo[];
  needsFix: ProtoFileInfo[];
  syntaxInfo: Map<string, number>;
} {
  const valid: ProtoFileInfo[] = [];
  const needsFix: ProtoFileInfo[] = [];
  const syntaxInfo = new Map<string, number>();

  for (const file of files) {
    // Count syntax versions
    const count = syntaxInfo.get(file.syntax) || 0;
    syntaxInfo.set(file.syntax, count + 1);

    if (file.hasPackage) {
      valid.push(file);
    } else {
      needsFix.push(file);
    }
  }

  return { valid, needsFix, syntaxInfo };
}

/**
 * Generate package name from file name
 */
export function generatePackageName(fileName: string, defaultPackage: string): string {
  // Remove extension
  const baseName = path.basename(fileName, '.proto');

  // Convert to lowercase and replace invalid characters
  const packagePart = baseName.toLowerCase().replace(/[^a-z0-9_]/g, '_');

  // Combine with default package
  return `${defaultPackage}.${packagePart}`;
}
