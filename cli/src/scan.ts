import { readdir, readFile, stat } from "fs/promises";
import { join, relative, resolve } from "path";
import type { Dirent } from "fs";

const EXCLUDE_DIRS = new Set([
  "node_modules", ".git", "dist", "build", ".next", "__pycache__",
  "venv", ".venv", "vendor", "target", ".cache", "coverage"
]);

const MAX_FILES = 50_000;
const MAX_LINE_MATCHES = 20;
const MAX_FILE_SIZE = 1024 * 1024; // 1MB

interface Finding {
  agent: string;
  category: string;
  message: string;
  file: string;
  line?: number;
  snippet?: string;
  severity: "critical" | "high" | "medium" | "low";
  remediation: string;
}

interface Pattern {
  agent: string;
  category: string;
  severity: "critical" | "high" | "medium" | "low";
  regex: RegExp;
  remediation: string;
}

const PATTERNS: Pattern[] = [
  // Database Guardian
  {
    agent: "Database Guardian",
    category: "MongoDB connection string",
    severity: "critical",
    regex: /mongodb(\+srv)?:\/\/[^\s'"]+/gi,
    remediation: "Move to environment variable, never commit credentials"
  },
  {
    agent: "Database Guardian",
    category: "PostgreSQL connection string",
    severity: "critical",
    regex: /postgres(ql)?:\/\/[^:]+:[^@]+@[^\s'"]+/gi,
    remediation: "Use DATABASE_URL env var, rotate password immediately"
  },
  {
    agent: "Database Guardian",
    category: "MySQL connection string",
    severity: "critical",
    regex: /mysql:\/\/[^:]+:[^@]+@[^\s'"]+/gi,
    remediation: "Move to environment variable, rotate credentials"
  },
  {
    agent: "Database Guardian",
    category: "Redis connection",
    severity: "high",
    regex: /redis:\/\/[^\s'"]+/gi,
    remediation: "Use REDIS_URL env var, enable authentication"
  },

  // API Sentinel
  {
    agent: "API Sentinel",
    category: "Bearer token",
    severity: "critical",
    regex: /Bearer\s+[a-zA-Z0-9_\-\.]{20,}/gi,
    remediation: "Remove hardcoded token, use secure token management"
  },
  {
    agent: "API Sentinel",
    category: "CORS wildcard",
    severity: "high",
    regex: /origin\s*[:=]\s*['"]?\*/gi,
    remediation: "Specify explicit allowed origins, never use wildcard in production"
  },
  {
    agent: "API Sentinel",
    category: "Missing auth middleware",
    severity: "high",
    regex: /router\.(get|post|put|patch|delete)\s*\(\s*['"][^'"]+['"]\s*,\s*async/gi,
    remediation: "Add authentication middleware to protected routes"
  },

  // Secrets Scanner
  {
    agent: "Secrets Scanner",
    category: "AWS Access Key",
    severity: "critical",
    regex: /AKIA[0-9A-Z]{16}/g,
    remediation: "Rotate AWS key immediately, use IAM roles or env vars"
  },
  {
    agent: "Secrets Scanner",
    category: "Google API Key",
    severity: "critical",
    regex: /AIza[0-9A-Za-z\-_]{35}/g,
    remediation: "Rotate key in Google Cloud Console, restrict key usage"
  },
  {
    agent: "Secrets Scanner",
    category: "Stripe Key",
    severity: "critical",
    regex: /(sk|pk)_(test|live)_[0-9a-zA-Z]{24,}/g,
    remediation: "Rotate Stripe key, use backend env vars only"
  },
  {
    agent: "Secrets Scanner",
    category: "GitHub Token",
    severity: "critical",
    regex: /(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{36,}/g,
    remediation: "Revoke and regenerate GitHub token"
  },
  {
    agent: "Secrets Scanner",
    category: "Anthropic API Key",
    severity: "critical",
    regex: /sk-ant-api[a-zA-Z0-9\-_]{80,}/g,
    remediation: "Rotate Anthropic key, use backend proxy"
  },
  {
    agent: "Secrets Scanner",
    category: "OpenAI API Key",
    severity: "critical",
    regex: /sk-[a-zA-Z0-9]{32,}/g,
    remediation: "Rotate OpenAI key, never expose in frontend"
  },
  {
    agent: "Secrets Scanner",
    category: "Private Key",
    severity: "critical",
    regex: /-----BEGIN\s+(RSA\s+|EC\s+|OPENSSH\s+)?PRIVATE\s+KEY-----/g,
    remediation: "Remove private key from code, use secure key management"
  },
  {
    agent: "Secrets Scanner",
    category: "Hardcoded API key",
    severity: "high",
    regex: /api[_-]?key\s*[:=]\s*['"]?[a-zA-Z0-9_\-]{20,}['"]?/gi,
    remediation: "Move API keys to environment variables"
  },
  {
    agent: "Secrets Scanner",
    category: "JWT Secret",
    severity: "critical",
    regex: /(jwt|JWT)[_\s]*(secret|SECRET)\s*[:=]\s*['"][^'"]{8,}['"]/g,
    remediation: "Use strong random secret from env var"
  },

  // Auth Validator
  {
    agent: "Auth Validator",
    category: "Plain password in code",
    severity: "critical",
    regex: /password\s*[:=]\s*['"][^'"]{8,}['"]/gi,
    remediation: "Never hardcode passwords, use secure credential storage"
  },
  {
    agent: "Auth Validator",
    category: "Weak hash algorithm",
    severity: "critical",
    regex: /(md5|sha1|sha256)\s*\([^)]*password/gi,
    remediation: "Use bcrypt or argon2 for password hashing"
  },
  {
    agent: "Auth Validator",
    category: "JWT without verification",
    severity: "critical",
    regex: /Buffer\.from\([^)]+\.split\(['"]\.['"]\)/g,
    remediation: "Use proper JWT verification with JWKS"
  },
  {
    agent: "Auth Validator",
    category: "Token in localStorage",
    severity: "high",
    regex: /localStorage\.(setItem|getItem)\s*\(\s*['"].*token/gi,
    remediation: "Use httpOnly cookies instead of localStorage"
  },

  // Rate Limit Enforcer
  {
    agent: "Rate Limit Enforcer",
    category: "Rate limiting present",
    severity: "low",
    regex: /rateLimit|rate-limit|throttle|express-rate-limit/gi,
    remediation: "Good! Rate limiting detected"
  },
];

async function* walkDir(
  dir: string,
  root: string,
  count: { n: number }
): AsyncGenerator<string> {
  if (count.n >= MAX_FILES) return;

  let entries: Dirent[];
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    if (count.n >= MAX_FILES) return;
    const fullPath = join(dir, entry.name);

    if (entry.isDirectory()) {
      if (EXCLUDE_DIRS.has(entry.name)) continue;
      yield* walkDir(fullPath, root, count);
    } else if (entry.isFile()) {
      // Check file extension
      if (/\.(js|ts|jsx|tsx|py|go|java|rb|php|env|json|yaml|yml|md|txt|sh|sql)$/i.test(entry.name)) {
        // Check file size
        try {
          const stats = await stat(fullPath);
          if (stats.size <= MAX_FILE_SIZE) {
            count.n++;
            yield fullPath;
          }
        } catch {
          // Skip inaccessible files
        }
      }
    }
  }
}

async function scanFile(filePath: string, root: string): Promise<Finding[]> {
  const findings: Finding[] = [];
  let content: string;

  try {
    content = await readFile(filePath, "utf-8");
  } catch {
    return [];
  }

  const relPath = relative(root, filePath);
  const lines = content.split(/\r?\n/);

  for (const pattern of PATTERNS) {
    let matchCount = 0;

    for (let i = 0; i < lines.length && matchCount < MAX_LINE_MATCHES; i++) {
      const line = lines[i];
      pattern.regex.lastIndex = 0; // Reset regex state

      if (pattern.regex.test(line)) {
        matchCount++;
        findings.push({
          agent: pattern.agent,
          category: pattern.category,
          severity: pattern.severity,
          file: relPath,
          line: i + 1,
          snippet: line.trim().slice(0, 80),
          message: `${pattern.category} found`,
          remediation: pattern.remediation
        });
      }
    }
  }

  return findings;
}

export async function runScan(targetDir: string): Promise<void> {
  const root = resolve(process.cwd(), targetDir);
  const count = { n: 0 };
  const startTime = Date.now();

  console.log(`
  ╔═══════════════════════════════════════════════════════════╗
  ║     AISim WhiteHat Security Scanner                      ║
  ║     Prevent the next Moltbook. Five agents. One scan.    ║
  ╚═══════════════════════════════════════════════════════════╝
`);
  console.log(`  Target: ${root}`);
  console.log(`  Scanning...\n`);

  const allFindings: Finding[] = [];

  for await (const file of walkDir(root, root, count)) {
    const findings = await scanFile(file, root);
    allFindings.push(...findings);
  }

  const duration = ((Date.now() - startTime) / 1000).toFixed(2);

  // Group by agent
  const byAgent = new Map<string, Finding[]>();
  for (const f of allFindings) {
    const list = byAgent.get(f.agent) || [];
    list.push(f);
    byAgent.set(f.agent, list);
  }

  // Report by agent
  const agents = [
    "Database Guardian",
    "API Sentinel",
    "Rate Limit Enforcer",
    "Auth Validator",
    "Secrets Scanner",
  ];

  for (const agent of agents) {
    const findings = byAgent.get(agent) || [];
    const critical = findings.filter(f => f.severity === "critical").length;
    const high = findings.filter(f => f.severity === "high").length;

    let status = "✓";
    let statusColor = "\x1b[32m"; // green
    if (critical > 0) {
      status = "✗";
      statusColor = "\x1b[31m"; // red
    } else if (high > 0) {
      status = "!";
      statusColor = "\x1b[33m"; // yellow
    }

    console.log(`  ${statusColor}${status}\x1b[0m ${agent}`);

    if (findings.length === 0) {
      console.log(`    No issues found\n`);
    } else {
      // Show top 5 findings
      const topFindings = findings.filter(f => f.severity !== "low").slice(0, 5);
      for (const f of topFindings) {
        const sevColor = f.severity === "critical" ? "\x1b[31m" :
                        f.severity === "high" ? "\x1b[33m" : "\x1b[36m";
        console.log(`    ${sevColor}${f.severity.toUpperCase()}\x1b[0m ${f.file}:${f.line}`);
        if (f.snippet) {
          console.log(`      ${f.snippet.slice(0, 60)}${f.snippet.length > 60 ? "..." : ""}`);
        }
      }
      if (findings.length > 5) {
        console.log(`    ... and ${findings.length - 5} more`);
      }
      console.log("");
    }
  }

  // Summary
  const critical = allFindings.filter(f => f.severity === "critical").length;
  const high = allFindings.filter(f => f.severity === "high").length;
  const medium = allFindings.filter(f => f.severity === "medium").length;
  const low = allFindings.filter(f => f.severity === "low").length;

  console.log(`  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`  SUMMARY`);
  console.log(`  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`  Files scanned: ${count.n}`);
  console.log(`  Duration: ${duration}s`);
  console.log(`  Total findings: ${allFindings.length}`);
  console.log(``);
  console.log(`  \x1b[31mCRITICAL\x1b[0m  ${critical}`);
  console.log(`  \x1b[33mHIGH\x1b[0m      ${high}`);
  console.log(`  \x1b[36mMEDIUM\x1b[0m    ${medium}`);
  console.log(`  \x1b[90mLOW\x1b[0m       ${low}`);

  if (critical > 0 || high > 0) {
    console.log(`
  ⚠️  Security issues found! Review and fix before deployment.

  Full report: https://whitehat.aisim.app/dashboard
  Documentation: https://whitehat.aisim.app/docs
`);
    process.exit(1);
  } else {
    console.log(`
  ✓ No critical or high severity issues found.

  Keep scanning regularly at https://whitehat.aisim.app
`);
  }
}
