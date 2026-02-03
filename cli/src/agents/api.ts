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

export class ApiAgent {
  async scan(targetPath: string): Promise<Finding[]> {
    const findings: Finding[] = [];
    let findingId = 1;

    // Find route/API files
    const apiFiles = await glob('**/*.{ts,tsx,js,jsx}', {
      cwd: targetPath,
      nodir: true,
      ignore: ['node_modules/**', 'dist/**', 'build/**', '*.min.js']
    });

    for (const file of apiFiles) {
      const filePath = path.join(targetPath, file);
      try {
        const content = fs.readFileSync(filePath, 'utf-8');
        const lines = content.split('\n');

        // Track if this file has routes
        const hasRoutes = /router\.(get|post|put|patch|delete)|app\.(get|post|put|patch|delete)/i.test(content);

        if (!hasRoutes) continue;

        lines.forEach((line, index) => {
          // Check for routes without auth middleware
          const routeMatch = /router\.(get|post|put|patch|delete)\s*\(\s*['"][^'"]+['"]\s*,\s*async/i.test(line);
          if (routeMatch && !/auth|verify|protect|authenticate/i.test(line)) {
            // Check if it's a public route
            const routePath = line.match(/['"]([^'"]+)['"]/)?.[1] || '';
            const publicPaths = ['/health', '/status', '/public', '/login', '/register', '/auth'];
            if (!publicPaths.some(p => routePath.includes(p))) {
              findings.push({
                id: `API-${String(findingId++).padStart(3, '0')}`,
                agent: 'api',
                severity: 'critical',
                type: 'missing_auth_middleware',
                file: file,
                line: index + 1,
                message: `Route handler missing authentication middleware: ${routePath}`,
                remediation: 'Add authenticateToken or similar middleware to route'
              });
            }
          }

          // Check for CORS wildcard
          if (/cors.*origin.*['"]\*['"]|origin\s*:\s*['"]\*['"]/i.test(line)) {
            findings.push({
              id: `API-${String(findingId++).padStart(3, '0')}`,
              agent: 'api',
              severity: 'critical',
              type: 'cors_wildcard',
              file: file,
              line: index + 1,
              message: 'CORS allows all origins (*)',
              remediation: 'Specify explicit allowed origins'
            });
          }

          // Check for SQL injection patterns
          if (/query\s*\(\s*`[^`]*\$\{|execute\s*\(\s*['"][^'"]*\s*\+/i.test(line)) {
            findings.push({
              id: `API-${String(findingId++).padStart(3, '0')}`,
              agent: 'api',
              severity: 'critical',
              type: 'sql_injection',
              file: file,
              line: index + 1,
              message: 'Potential SQL injection - string interpolation in query',
              remediation: 'Use parameterized queries ($1, $2) instead of string interpolation'
            });
          }

          // Check for command injection
          if (/exec\s*\([^)]*\+|spawn\s*\([^)]*\+|shell.*\$\{/i.test(line)) {
            findings.push({
              id: `API-${String(findingId++).padStart(3, '0')}`,
              agent: 'api',
              severity: 'critical',
              type: 'command_injection',
              file: file,
              line: index + 1,
              message: 'Potential command injection',
              remediation: 'Sanitize inputs, avoid shell execution with user data'
            });
          }

          // Check for verbose error messages
          if (/res\.(status|json).*error.*stack|err\.stack/i.test(line)) {
            findings.push({
              id: `API-${String(findingId++).padStart(3, '0')}`,
              agent: 'api',
              severity: 'medium',
              type: 'verbose_errors',
              file: file,
              line: index + 1,
              message: 'Stack trace may be exposed to clients',
              remediation: 'Log errors server-side, return generic messages to clients'
            });
          }

          // Check for missing rate limiting on sensitive endpoints
          if (/router\.post.*\/(login|auth|password|email|forgot)/i.test(line) &&
              !/rateLimit|rate-limit|throttle/i.test(content.substring(Math.max(0, content.indexOf(line) - 500), content.indexOf(line) + 200))) {
            findings.push({
              id: `API-${String(findingId++).padStart(3, '0')}`,
              agent: 'api',
              severity: 'high',
              type: 'no_rate_limit',
              file: file,
              line: index + 1,
              message: 'Sensitive endpoint may be missing rate limiting',
              remediation: 'Add rate limiting middleware (express-rate-limit)'
            });
          }
        });
      } catch (error) {
        // Skip unreadable files
      }
    }

    return findings;
  }
}
