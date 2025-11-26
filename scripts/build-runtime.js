#!/usr/bin/env node
/**
 * Build protobuf runtime library for browser/game engines
 * Creates a standalone protobuf.js library from protobufjs
 */
const fs = require('fs-extra');
const path = require('path');
const { minify } = require('terser');

async function main() {
  console.log('[BUILD] Building protobuf runtime library...');

  const runtimeDir = path.join(__dirname, '../runtime');
  await fs.ensureDir(runtimeDir);

  // Find protobufjs minimal runtime
  const protobufPath = path.join(
    __dirname,
    '../node_modules/protobufjs/dist/minimal/protobuf.min.js'
  );

  if (!(await fs.pathExists(protobufPath))) {
    console.error('[ERROR] protobufjs not found. Run npm install first.');
    process.exit(1);
  }

  // Read protobuf.js content
  let content = await fs.readFile(protobufPath, 'utf-8');

  // Wrap for global window scope
  const wrapped = `/**
 * protobuf.js v7.5.4 - Minimal Runtime
 * Wrapped for HTML5 game engines (Cocos, Egret, etc.)
 * @license BSD-3-Clause
 */
(function(global) {
  "use strict";

${content}

  // Export to window
  if (typeof window !== 'undefined') {
    window.protobuf = $protobuf;
  } else if (typeof global !== 'undefined') {
    global.protobuf = $protobuf;
  }

})(typeof window !== 'undefined' ? window : this);
`;

  // Write full version
  const outputJs = path.join(runtimeDir, 'protobuf-library.js');
  await fs.writeFile(outputJs, wrapped, 'utf-8');
  console.log('[OK] Created protobuf-library.js');

  // Create minified version
  const minified = await minify(wrapped, {
    compress: {
      dead_code: true,
      drop_debugger: true,
    },
    mangle: true,
  });

  const outputMinJs = path.join(runtimeDir, 'protobuf-library.min.js');
  await fs.writeFile(outputMinJs, minified.code, 'utf-8');
  console.log('[OK] Created protobuf-library.min.js');

  // Copy TypeScript definitions
  const dtsSource = path.join(
    __dirname,
    '../node_modules/protobufjs/index.d.ts'
  );

  // Create custom .d.ts for global mode
  const dtsContent = `/**
 * protobuf.js TypeScript definitions for global mode
 */

/// <reference types="protobufjs" />

declare namespace protobuf {
  export import Reader = protobufjs.Reader;
  export import Writer = protobufjs.Writer;
  export import util = protobufjs.util;
  export import roots = protobufjs.roots;
  export import Type = protobufjs.Type;
  export import Field = protobufjs.Field;
  export import Message = protobufjs.Message;
  export import Enum = protobufjs.Enum;
  export import Service = protobufjs.Service;
  export import Method = protobufjs.Method;
  export import Root = protobufjs.Root;
  export import Namespace = protobufjs.Namespace;
  export import Long = protobufjs.Long;
}

declare global {
  interface Window {
    protobuf: typeof protobufjs;
  }

  const protobuf: typeof protobufjs;
}

export as namespace protobuf;
export = protobufjs;
`;

  const outputDts = path.join(runtimeDir, 'protobuf-library.d.ts');
  await fs.writeFile(outputDts, dtsContent, 'utf-8');
  console.log('[OK] Created protobuf-library.d.ts');

  console.log('[SUCCESS] Runtime library built successfully!');
}

main().catch((error) => {
  console.error('[ERROR] Build failed:', error.message);
  process.exit(1);
});
