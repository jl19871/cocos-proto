/**
 * Execute pbjs and pbts commands from protobufjs
 */
import { spawn } from 'child_process';
import { logger } from '../utils/logger';

/**
 * Execute a protobufjs CLI command
 */
function executeCommand(command: string, args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    logger.debug(`Executing: ${command} ${args.join(' ')}`);

    const proc = spawn(command, args, {
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';

    proc.stdout?.on('data', (data) => {
      stdout += data.toString();
    });

    proc.stderr?.on('data', (data) => {
      stderr += data.toString();
    });

    proc.on('close', (code) => {
      if (code === 0) {
        resolve(stdout);
      } else {
        reject(
          new Error(
            `${command} failed with code ${code}\n` + `stderr: ${stderr}\n` + `stdout: ${stdout}`
          )
        );
      }
    });

    proc.on('error', (err) => {
      reject(new Error(`Failed to execute ${command}: ${err.message}`));
    });
  });
}

/**
 * Execute pbjs command
 */
export async function execPbjs(args: string[]): Promise<string> {
  try {
    // Try to use local pbjs from node_modules
    const pbjsPath = require.resolve('protobufjs/cli/pbjs');
    return await executeCommand(process.execPath, [pbjsPath, ...args]);
  } catch (error) {
    // Fallback to global pbjs
    logger.debug('Local pbjs not found, using global installation');
    return await executeCommand('pbjs', args);
  }
}

/**
 * Execute pbts command
 */
export async function execPbts(args: string[]): Promise<string> {
  try {
    // Try to use local pbts from node_modules
    const pbtsPath = require.resolve('protobufjs/cli/pbts');
    return await executeCommand(process.execPath, [pbtsPath, ...args]);
  } catch (error) {
    // Fallback to global pbts
    logger.debug('Local pbts not found, using global installation');
    return await executeCommand('pbts', args);
  }
}
