#!/usr/bin/env node
/**
 * Copy protobuf runtime library to dist
 */
const fs = require('fs-extra');
const path = require('path');

async function main() {
  console.log('[COPY] Copying protobuf runtime library...');

  const distDir = path.join(__dirname, '../dist');
  const runtimeSrc = path.join(__dirname, '../runtime');
  const runtimeDest = path.join(distDir, 'runtime');

  try {
    // Ensure dist directory exists
    await fs.ensureDir(distDir);

    // Copy runtime files
    await fs.copy(runtimeSrc, runtimeDest);

    console.log('[OK] Runtime library copied successfully');
  } catch (error) {
    console.error('[ERROR] Failed to copy runtime library:', error.message);
    process.exit(1);
  }
}

main();
