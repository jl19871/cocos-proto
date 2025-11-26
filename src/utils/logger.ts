/**
 * Modern logger utility with colors and formatting
 */
import chalk from 'chalk';

export class Logger {
  private verbose: boolean;

  constructor(verbose = false) {
    this.verbose = verbose;
  }

  info(message: string): void {
    console.log(chalk.blue('[INFO]'), message);
  }

  success(message: string): void {
    console.log(chalk.green('[SUCCESS]'), message);
  }

  warn(message: string): void {
    console.log(chalk.yellow('[WARN]'), message);
  }

  error(message: string): void {
    console.log(chalk.red('[ERROR]'), message);
  }

  debug(message: string): void {
    if (this.verbose) {
      console.log(chalk.gray('[DEBUG]'), chalk.gray(message));
    }
  }

  title(message: string): void {
    console.log('\n' + chalk.bold.cyan(message));
  }

  section(message: string): void {
    console.log('\n' + chalk.bold(message));
  }

  setVerbose(verbose: boolean): void {
    this.verbose = verbose;
  }
}

export const logger = new Logger();
