import * as fs from 'fs';
import * as path from 'path';
import { glob } from 'glob';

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

interface Pattern {
  name: string;
  regex: RegExp;
  severity: 'critical' | 'high' | 'medium' | 'low';
  message: string;
  remediation: string;
}

export class ScannerAgent {
  private patterns: Pattern[] = [
    {
      name: 'aws_access_key',
      regex: /AKIA[0-9A-Z]{16}/g,
      severity: 'critical',
      message: 'AWS Access Key ID found',
      remediation: 'Move to environment variable, rotate key immediately'
    },
    {
      name: 'google_api_key',
      regex: /AIza[0-9A-Za-z-_]{35}/g,
      severity: 'critical',
      message: 'Google API Key found',
      remediation: 'Move to environment variable, restrict key in Google Cloud Console'
    },
    {
      name: 'stripe_key',
      regex: /(sk|pk)_(test|live)_[0-9a-zA-Z]{24,}/g,
      severity: 'critical',
      message: 'Stripe API Key found',
      remediation: 'Move to environment variable, rotate key in Stripe Dashboard'
    },
    {
      name: 'github_token',
      regex: /(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{36,}/g,
      severity: 'critical',
      message: 'GitHub Token found',
      remediation: 'Move to environment variable, revoke and regenerate token'
    },
    {
      name: 'private_key',
      regex: /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/g,
      severity: 'critical',
      message: 'Private key found in code',
      remediation: 'Remove from code, store in secure secrets manager'
    },
    {
      name: 'database_url_password',
      regex: /(postgres|mysql|mongodb):\/\/[^:]+:[^@\s]+@/g,
      severity: 'critical',
      message: 'Database URL with embedded password found',
      remediation: 'Use environment variables for database credentials'
    },
    {
      name: 'jwt_secret_hardcoded',
      regex: /(jwt|JWT|secret|SECRET|key|KEY)\s*[:=]\s*['"][a-zA-Z0-9!@#$%^&*]{8,64}['"]/g,
      severity: 'high',
      message: 'Potential hardcoded secret/JWT key',
      remediation: 'Move secrets to environment variables'
    },
    {
      name: 'generic_api_key',
      regex: /api[_-]?key\s*[:=]\s*['"][a-zA-Z0-9]{20,}['"]/gi,
      severity: 'high',
      message: 'Hardcoded API key found',
      remediation: 'Move API keys to environment variables'
    }
  ];

  async scan(targetPath: string): Promise<Finding[]> {
    const findings: Finding[] = [];
    let findingId = 1;

    // Scan source files
    const files = await glob('**/*.{ts,tsx,js,jsx,json,yml,yaml,py,go,java,rb,php}', {
      cwd: targetPath,
      nodir: true,
      ignore: ['node_modules/**', '.git/**', 'dist/**', 'build/**', '*.min.js']
    });

    for (const file of files) {
      const filePath = path.join(targetPath, file);
      try {
        const content = fs.readFileSync(filePath, 'utf-8');
        const lines = content.split('\n');

        for (const pattern of this.patterns) {
          lines.forEach((line, index) => {
            if (pattern.regex.test(line)) {
              // Reset regex lastIndex
              pattern.regex.lastIndex = 0;

              findings.push({
                id: `SCN-${String(findingId++).padStart(3, '0')}`,
                agent: 'scanner',
                severity: pattern.severity,
                type: pattern.name,
                file: file,
                line: index + 1,
                message: pattern.message,
                remediation: pattern.remediation
              });
            }
          });
        }
      } catch (error) {
        // Skip unreadable files
      }
    }

    // Check .env file permissions
    const envFiles = await glob('**/.env*', {
      cwd: targetPath,
      nodir: true,
      dot: true,
      ignore: ['node_modules/**']
    });

    for (const envFile of envFiles) {
      const filePath = path.join(targetPath, envFile);
      try {
        const stats = fs.statSync(filePath);
        const mode = stats.mode & 0o777;

        // Check if world-readable (others have read permission)
        if (mode & 0o004) {
          findings.push({
            id: `SCN-${String(findingId++).padStart(3, '0')}`,
            agent: 'scanner',
            severity: 'critical',
            type: 'env_world_readable',
            file: envFile,
            message: `.env file is world-readable (mode: ${mode.toString(8)})`,
            remediation: 'Run: chmod 600 ' + envFile
          });
        }
      } catch (error) {
        // Skip inaccessible files
      }
    }

    return findings;
  }
}
