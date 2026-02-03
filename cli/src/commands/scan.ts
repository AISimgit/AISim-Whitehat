import chalk from 'chalk';
import ora from 'ora';
import * as fs from 'fs';
import * as path from 'path';
import { glob } from 'glob';
import { ScannerAgent } from '../agents/scanner.js';
import { InfraAgent } from '../agents/infra.js';
import { AuthAgent } from '../agents/auth.js';
import { ApiAgent } from '../agents/api.js';
import { ComplianceAgent } from '../agents/compliance.js';

interface ScanOptions {
  agents: string;
  output: string;
  file?: string;
  dryRun?: boolean;
}

interface Finding {
  id: string;
  agent: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  type: string;
  file?: string;
  line?: number;
  message: string;
  remediation: string;
}

export async function scanCommand(targetPath: string, options: ScanOptions) {
  const absolutePath = path.resolve(targetPath);

  if (!fs.existsSync(absolutePath)) {
    console.error(chalk.red(`Error: Path does not exist: ${absolutePath}`));
    process.exit(1);
  }

  const agentList = options.agents.split(',').map(a => a.trim().toLowerCase());

  console.log(chalk.bold(`\nTarget: ${chalk.cyan(absolutePath)}`));
  console.log(chalk.bold(`Agents: ${chalk.cyan(agentList.join(', '))}\n`));

  if (options.dryRun) {
    console.log(chalk.yellow('DRY RUN - No actual scanning will be performed\n'));
    const files = await glob('**/*', { cwd: absolutePath, nodir: true, ignore: ['node_modules/**', '.git/**'] });
    console.log(`Would scan ${files.length} files with agents: ${agentList.join(', ')}`);
    return;
  }

  const allFindings: Finding[] = [];
  const startTime = Date.now();

  // Run each agent
  for (const agentName of agentList) {
    const spinner = ora(`Running ${agentName.toUpperCase()} agent...`).start();

    try {
      let findings: Finding[] = [];

      switch (agentName) {
        case 'scanner':
          findings = await new ScannerAgent().scan(absolutePath);
          break;
        case 'infra':
          findings = await new InfraAgent().scan(absolutePath);
          break;
        case 'auth':
          findings = await new AuthAgent().scan(absolutePath);
          break;
        case 'api':
          findings = await new ApiAgent().scan(absolutePath);
          break;
        case 'compliance':
          // Compliance agent runs after all others
          break;
        default:
          spinner.warn(`Unknown agent: ${agentName}`);
          continue;
      }

      allFindings.push(...findings);
      const critCount = findings.filter(f => f.severity === 'critical').length;
      const highCount = findings.filter(f => f.severity === 'high').length;

      if (critCount > 0) {
        spinner.fail(`${agentName.toUpperCase()}: ${chalk.red(`${critCount} critical`)}, ${chalk.yellow(`${highCount} high`)} findings`);
      } else if (highCount > 0) {
        spinner.warn(`${agentName.toUpperCase()}: ${chalk.yellow(`${highCount} high`)} findings`);
      } else {
        spinner.succeed(`${agentName.toUpperCase()}: ${chalk.green('No critical/high findings')}`);
      }
    } catch (error) {
      spinner.fail(`${agentName.toUpperCase()}: Error - ${error}`);
    }
  }

  // Run compliance agent to generate report
  if (agentList.includes('compliance')) {
    const spinner = ora('Running COMPLIANCE agent (generating report)...').start();
    const complianceAgent = new ComplianceAgent();
    const report = complianceAgent.generateReport(allFindings, absolutePath, Date.now() - startTime);
    spinner.succeed('COMPLIANCE: Report generated');

    // Output report
    if (options.output === 'json' || options.file?.endsWith('.json')) {
      const jsonOutput = JSON.stringify(report, null, 2);
      if (options.file) {
        fs.writeFileSync(options.file, jsonOutput);
        console.log(chalk.green(`\nReport saved to: ${options.file}`));
      } else {
        console.log(jsonOutput);
      }
    } else {
      // Console output
      printConsoleReport(allFindings, Date.now() - startTime);
    }
  } else {
    printConsoleReport(allFindings, Date.now() - startTime);
  }
}

function printConsoleReport(findings: Finding[], duration: number) {
  const critical = findings.filter(f => f.severity === 'critical');
  const high = findings.filter(f => f.severity === 'high');
  const medium = findings.filter(f => f.severity === 'medium');
  const low = findings.filter(f => f.severity === 'low');

  console.log(chalk.bold('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'));
  console.log(chalk.bold('                          SCAN RESULTS'));
  console.log(chalk.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'));

  console.log(`  Duration: ${chalk.cyan((duration / 1000).toFixed(2))}s`);
  console.log(`  Total Findings: ${chalk.bold(findings.length.toString())}`);
  console.log();
  console.log(`  ${chalk.bgRed.white(' CRITICAL ')} ${critical.length}`);
  console.log(`  ${chalk.bgYellow.black('   HIGH   ')} ${high.length}`);
  console.log(`  ${chalk.bgBlue.white('  MEDIUM  ')} ${medium.length}`);
  console.log(`  ${chalk.bgGray.white('   LOW    ')} ${low.length}`);

  if (critical.length > 0) {
    console.log(chalk.bold.red('\n\n🚨 CRITICAL FINDINGS (Fix Immediately)\n'));
    critical.forEach((f, i) => {
      console.log(chalk.red(`  ${i + 1}. [${f.id}] ${f.message}`));
      if (f.file) console.log(chalk.gray(`     File: ${f.file}${f.line ? `:${f.line}` : ''}`));
      console.log(chalk.cyan(`     Fix: ${f.remediation}\n`));
    });
  }

  if (high.length > 0) {
    console.log(chalk.bold.yellow('\n⚠️  HIGH FINDINGS\n'));
    high.forEach((f, i) => {
      console.log(chalk.yellow(`  ${i + 1}. [${f.id}] ${f.message}`));
      if (f.file) console.log(chalk.gray(`     File: ${f.file}${f.line ? `:${f.line}` : ''}`));
      console.log(chalk.cyan(`     Fix: ${f.remediation}\n`));
    });
  }

  console.log(chalk.bold('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'));
  console.log(chalk.gray('  AISim Whitehat | whitehat.aisim.app'));
  console.log(chalk.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'));
}
