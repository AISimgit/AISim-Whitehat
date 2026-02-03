#!/usr/bin/env node
/**
 * AISim WhiteHat CLI — Prevent the next Moltbook.
 * Five agents. One scan.
 */

import { runScan } from "./scan.js";

const args = process.argv.slice(2);
const command = args[0] || "scan";

async function main() {
  if (command === "scan") {
    const target = args[1] || process.cwd();
    await runScan(target);
  } else if (command === "fix") {
    console.log(`
  AISim WhiteHat — Automated Fixes

  Coming soon! For now, review the scan report and apply fixes manually.

  See: https://whitehat.aisim.app/docs/remediation
`);
    process.exit(0);
  } else if (command === "--help" || command === "-h") {
    console.log(`
  ╔═══════════════════════════════════════════════════════════╗
  ║     AISim WhiteHat — AI Agent Security                   ║
  ╚═══════════════════════════════════════════════════════════╝

  USAGE
    $ whitehat scan [path]    Run security scan (default: current directory)
    $ whitehat fix [path]     Apply automated fixes (coming soon)
    $ whitehat --help         Show this help
    $ whitehat --version      Show version

  EXAMPLES
    $ whitehat scan
    $ whitehat scan ./my-project
    $ whitehat scan /opt/my-ai-agent

  AGENTS
    Database Guardian   — Open DBs, connection strings, auth
    API Sentinel        — Tokens, auth, rate limits, CORS
    Rate Limit Enforcer — Throttling, bots, DDoS
    Auth Validator      — Passwords, JWT, sessions, 2FA
    Secrets Scanner     — Keys, .env, git history

  WEBSITE
    https://whitehat.aisim.app

  "Don't be the next Moltbook"
`);
    process.exit(0);
  } else if (command === "--version" || command === "-v") {
    const { createRequire } = await import("module");
    const pkg = createRequire(import.meta.url)("../package.json") as { version: string };
    console.log(`  AISim WhiteHat v${pkg.version}`);
    process.exit(0);
  } else {
    console.error(`  Unknown command: ${command}`);
    console.error(`  Use: whitehat --help`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("  Error:", err.message);
  process.exit(1);
});
