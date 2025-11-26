/**
 * Configuration management
 */
import * as fs from 'fs-extra';
import * as path from 'path';
import { ProtobufConfig } from './types';
import { logger } from './utils/logger';

/**
 * Default configuration
 */
export const DEFAULT_CONFIG: ProtobufConfig = {
  options: {
    noCreate: false,
    noVerify: false,
    noConvert: true,
    noDelimited: false,
    keepCase: true,
    forceLong: false,
    forceMessage: false,
  },
  sourceRoot: 'protofile',
  outputFile: 'bundles/protobuf-bundles.js',
  engine: 'generic',
  autoFixPackage: true,
  defaultPackage: 'game.proto',
};

/**
 * Config file name
 */
export const CONFIG_FILE_NAME = 'pbconfig.json';

/**
 * Load configuration from file or create default
 */
export async function loadConfig(projectRoot: string): Promise<ProtobufConfig> {
  const configPath = path.join(projectRoot, CONFIG_FILE_NAME);

  if (await fs.pathExists(configPath)) {
    logger.debug(`Loading config from: ${configPath}`);
    const userConfig = await fs.readJSON(configPath);

    // Merge with defaults
    const config: ProtobufConfig = {
      ...DEFAULT_CONFIG,
      ...userConfig,
      options: {
        ...DEFAULT_CONFIG.options,
        ...(userConfig.options || {}),
      },
    };

    validateConfig(config);
    return config;
  }

  logger.warn(`Config file not found, using defaults`);
  return DEFAULT_CONFIG;
}

/**
 * Create default config file
 */
export async function createDefaultConfig(projectRoot: string): Promise<void> {
  const configPath = path.join(projectRoot, CONFIG_FILE_NAME);

  if (await fs.pathExists(configPath)) {
    logger.warn('Config file already exists');
    return;
  }

  await fs.writeJSON(configPath, DEFAULT_CONFIG, { spaces: 2 });
  logger.success(`Created config file: ${configPath}`);
}

/**
 * Validate configuration
 */
function validateConfig(config: ProtobufConfig): void {
  if (!config.sourceRoot) {
    throw new Error('sourceRoot is required in config');
  }

  if (!config.outputFile) {
    throw new Error('outputFile is required in config');
  }

  if (!config.outputFile.endsWith('.js')) {
    throw new Error('outputFile must end with .js');
  }

  if (config.engine && !['cocos', 'egret', 'generic'].includes(config.engine)) {
    throw new Error(`Invalid engine type: ${config.engine}`);
  }
}

/**
 * Get engine-specific configuration
 */
export function getEngineConfig(engine: string) {
  switch (engine) {
    case 'cocos':
      return {
        type: 'cocos' as const,
        libraryDir: 'assets/scripts/protobuf',
      };
    case 'egret':
      return {
        type: 'egret' as const,
        propertiesFile: 'egretProperties.json',
        tsconfigFile: 'tsconfig.json',
        libraryDir: 'protobuf/library',
      };
    default:
      return {
        type: 'generic' as const,
        libraryDir: 'protobuf/library',
      };
  }
}
