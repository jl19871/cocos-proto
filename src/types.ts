/**
 * Core type definitions for @cocos/protobuf
 */

/**
 * Protobuf generation options
 */
export interface ProtobufOptions {
  /** Disable create() method generation */
  noCreate?: boolean;
  /** Disable verify() method generation */
  noVerify?: boolean;
  /** Disable convert() method generation */
  noConvert?: boolean;
  /** Disable delimited encode/decode methods */
  noDelimited?: boolean;
  /** Keep field casing instead of converting to camelCase */
  keepCase?: boolean;
  /** Force Long type usage even for numbers that fit in 32 bits */
  forceLong?: boolean;
  /** Force message type usage even for basic types */
  forceMessage?: boolean;
}

/**
 * Project configuration
 */
export interface ProtobufConfig {
  /** Protobuf generation options */
  options: ProtobufOptions;
  /** Source directory containing .proto files */
  sourceRoot: string;
  /** Output JavaScript file path */
  outputFile: string;
  /** Engine type for specialized configuration */
  engine?: 'cocos' | 'egret' | 'generic';
  /** Auto-fix proto files without package declarations */
  autoFixPackage?: boolean;
  /** Default package name for files without package */
  defaultPackage?: string;
}

/**
 * Proto file information
 */
export interface ProtoFileInfo {
  /** File path */
  path: string;
  /** File name */
  name: string;
  /** Whether file has package declaration */
  hasPackage: boolean;
  /** Package name if exists */
  packageName?: string;
  /** Syntax version (proto2 or proto3) */
  syntax: 'proto2' | 'proto3' | 'unknown';
  /** File content */
  content: string;
}

/**
 * Generation result
 */
export interface GenerationResult {
  /** Whether generation was successful */
  success: boolean;
  /** Output file paths */
  outputFiles: {
    js: string;
    minJs: string;
    dts: string;
  };
  /** Warning messages */
  warnings: string[];
  /** Error message if failed */
  error?: string;
}

/**
 * CLI command options
 */
export interface CLIOptions {
  /** Project root directory */
  projectRoot?: string;
  /** Config file path */
  config?: string;
  /** Verbose output */
  verbose?: boolean;
  /** Watch mode */
  watch?: boolean;
}

/**
 * Engine-specific configuration
 */
export interface EngineConfig {
  /** Engine type */
  type: 'cocos' | 'egret' | 'generic';
  /** Properties file path (egret) */
  propertiesFile?: string;
  /** TypeScript config file path */
  tsconfigFile?: string;
  /** Library output directory */
  libraryDir?: string;
}
