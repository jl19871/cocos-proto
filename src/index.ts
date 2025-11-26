/**
 * @jam/cocos-protobuf
 * Modern protobuf code generator for HTML5 game engines
 *
 * Main exports for programmatic usage
 */

export * from './types';
export * from './config';
export { generate, ProtobufGenerator } from './generator';
export { logger, Logger } from './utils/logger';
export { parseProtoFile, parseProtoDirectory, validateProtoFiles } from './utils/proto-parser';
