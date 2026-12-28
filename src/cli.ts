#!/usr/bin/env node

import { CliArgs } from './cli/types';
import { parseArgs, showHelp, showVersion } from './cli/args';
import {
  handleInit,
  handleBuild,
  handleDev,
  handleCapture,
  handleLayouts
} from './cli/commands/project';
import {
  handleAddSection,
  handleAddChapter,
  handleMoveChapter,
  handleDeleteChapter,
  handleStats,
  handleCheck,
  handleSearch,
  handleUpdateMetadata
} from './cli/commands/structure';
import {
  handleContext,
  handleLearn,
  handleAnalyzeInit,
  handleAnalyzeContext,
  handleAnalyzeReport
} from './cli/commands/ai';
import { handleGuide, handleDiagnosticsGuide } from './cli/commands/guides';
import { handleMcp } from './cli/commands/mcp';

const args = process.argv.slice(2);

if (args.length === 0) {
  console.log(`Bitig - OOP Book Compiler CLI

Usage:
  bitig <command> [options]

To see all available commands and options, run:
  bitig --help

To initialize a new project, run:
  bitig init
`);
  process.exit(0);
}

const cliArgs = parseArgs(args);

if (cliArgs.version) {
  showVersion();
  process.exit(0);
}

if (
  cliArgs.help ||
  cliArgs.command === 'help' ||
  (!cliArgs.command && args.length > 0 && args[0].startsWith('-h'))
) {
  showHelp();
  process.exit(0);
}

type CommandHandler = (cliArgs: CliArgs) => void | Promise<void>;

const COMMANDS: Record<string, CommandHandler> = {
  init: (cliArgs) => handleInit(cliArgs),
  build: handleBuild,
  layouts: () => handleLayouts(),
  'add:section': handleAddSection,
  'add:chapter': handleAddChapter,
  'move:chapter': handleMoveChapter,
  'delete:chapter': handleDeleteChapter,
  stats: handleStats,
  status: handleStats,
  check: handleCheck,
  lint: handleCheck,
  context: handleContext,
  learn: handleLearn,
  search: handleSearch,
  dev: handleDev,
  serve: handleDev,
  'update:metadata': handleUpdateMetadata,
  'analyze:init': handleAnalyzeInit,
  'analyze:context': handleAnalyzeContext,
  'analyze:report': handleAnalyzeReport,
  capture: handleCapture,
  screenshot: handleCapture,
  mcp: handleMcp,
  guide: () => handleGuide(),
  'diagnostics-guide': () => handleDiagnosticsGuide(),
  'diagnostics:guide': () => handleDiagnosticsGuide(),
  'agnostics-guide': () => handleDiagnosticsGuide(),
  version: () => showVersion()
};

const command = cliArgs.command || 'build';
const handler = COMMANDS[command];

if (!handler) {
  console.error(`Error: Unknown command "${command}"`);
  showHelp();
  process.exit(1);
}

void handler(cliArgs);
