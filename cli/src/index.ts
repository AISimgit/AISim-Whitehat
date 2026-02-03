#!/usr/bin/env node
import { Command } from 'commander';
import chalk from 'chalk';
import { scanCommand } from './commands/scan.js';

const program = new Command();

console.log(chalk.cyan(`
 █████╗ ██╗███████╗██╗███╗   ███╗    ██╗    ██╗██╗  ██╗██╗████████╗███████╗██╗  ██╗ █████╗ ████████╗
██╔══██╗██║██╔════╝██║████╗ ████║    ██║    ██║██║  ██║██║╚══██╔══╝██╔════╝██║  ██║██╔══██╗╚══██╔══╝
███████║██║███████╗██║██╔████╔██║    ██║ █╗ ██║███████║██║   ██║   █████╗  ███████║███████║   ██║
██╔══██║██║╚════██║██║██║╚██╔╝██║    ██║███╗██║██╔══██║██║   ██║   ██╔══╝  ██╔══██║██╔══██║   ██║
██║  ██║██║███████║██║██║ ╚═╝ ██║    ╚███╔███╔╝██║  ██║██║   ██║   ███████╗██║  ██║██║  ██║   ██║
╚═╝  ╚═╝╚═╝╚══════╝╚═╝╚═╝     ╚═╝     ╚══╝╚══╝ ╚═╝  ╚═╝╚═╝   ╚═╝   ╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝   ╚═╝
`));
console.log(chalk.gray('  AI-Powered Security Scanner | whitehat.aisim.app\n'));

program
  .name('whitehat')
  .description('AI-powered security scanner with 5 specialized agents')
  .version('1.0.0');

program
  .command('scan')
  .description('Scan a directory for security vulnerabilities')
  .argument('<path>', 'Path to scan')
  .option('-a, --agents <agents>', 'Comma-separated list of agents (scanner,infra,auth,api,compliance)', 'scanner,infra,auth,api,compliance')
  .option('-o, --output <format>', 'Output format (json,markdown,console)', 'console')
  .option('-f, --file <path>', 'Output file path')
  .option('--dry-run', 'Show what would be scanned without running')
  .action(scanCommand);

program
  .command('agents')
  .description('List available security agents')
  .action(() => {
    console.log(chalk.bold('\nAvailable Agents:\n'));

    const agents = [
      { name: 'SCANNER', emoji: '🔍', desc: 'Code secrets, API keys, .env files, git history' },
      { name: 'INFRA', emoji: '🏗️', desc: 'Docker, nginx, ports, firewall, containers' },
      { name: 'AUTH', emoji: '🔐', desc: 'JWT, OAuth, sessions, password hashing' },
      { name: 'API', emoji: '🌐', desc: 'Endpoints, auth bypass, CORS, rate limiting' },
      { name: 'COMPLIANCE', emoji: '📋', desc: 'Report generation, OWASP mapping, remediation' },
    ];

    agents.forEach(agent => {
      console.log(`  ${agent.emoji} ${chalk.cyan(agent.name.padEnd(12))} ${chalk.gray(agent.desc)}`);
    });
    console.log();
  });

program.parse();
