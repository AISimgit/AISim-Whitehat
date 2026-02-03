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

export class InfraAgent {
  async scan(targetPath: string): Promise<Finding[]> {
    const findings: Finding[] = [];
    let findingId = 1;

    // Check Docker Compose files for exposed ports
    const composeFiles = await glob('**/docker-compose*.{yml,yaml}', {
      cwd: targetPath,
      nodir: true,
      ignore: ['node_modules/**']
    });

    const dangerousPorts = [
      { port: '5432', service: 'PostgreSQL' },
      { port: '3306', service: 'MySQL' },
      { port: '27017', service: 'MongoDB' },
      { port: '6379', service: 'Redis' },
      { port: '9200', service: 'Elasticsearch' },
      { port: '11211', service: 'Memcached' }
    ];

    for (const composeFile of composeFiles) {
      const filePath = path.join(targetPath, composeFile);
      try {
        const content = fs.readFileSync(filePath, 'utf-8');
        const lines = content.split('\n');

        lines.forEach((line, index) => {
          // Check for exposed database ports
          for (const { port, service } of dangerousPorts) {
            const portPattern = new RegExp(`["']?${port}:${port}["']?|["']?\\d+:${port}["']?`);
            if (portPattern.test(line)) {
              findings.push({
                id: `INF-${String(findingId++).padStart(3, '0')}`,
                agent: 'infra',
                severity: 'critical',
                type: 'exposed_database_port',
                file: composeFile,
                line: index + 1,
                message: `${service} port ${port} exposed to host`,
                remediation: 'Remove port binding or use Docker internal networking only'
              });
            }
          }
        });
      } catch (error) {
        // Skip unreadable files
      }
    }

    // Check Dockerfiles for security issues
    const dockerfiles = await glob('**/Dockerfile*', {
      cwd: targetPath,
      nodir: true,
      ignore: ['node_modules/**']
    });

    for (const dockerfile of dockerfiles) {
      const filePath = path.join(targetPath, dockerfile);
      try {
        const content = fs.readFileSync(filePath, 'utf-8');
        const lines = content.split('\n');

        let hasUserDirective = false;

        lines.forEach((line, index) => {
          // Check for USER directive
          if (/^USER\s+/i.test(line)) {
            hasUserDirective = true;
          }

          // Check for secrets in build args
          if (/ARG\s+.*(KEY|SECRET|PASSWORD|TOKEN)/i.test(line)) {
            findings.push({
              id: `INF-${String(findingId++).padStart(3, '0')}`,
              agent: 'infra',
              severity: 'high',
              type: 'secrets_in_build_args',
              file: dockerfile,
              line: index + 1,
              message: 'Secrets passed as build arguments (visible in image layers)',
              remediation: 'Use Docker secrets or runtime environment variables instead'
            });
          }
        });

        // Check if container runs as root
        if (!hasUserDirective) {
          findings.push({
            id: `INF-${String(findingId++).padStart(3, '0')}`,
            agent: 'infra',
            severity: 'high',
            type: 'docker_root_user',
            file: dockerfile,
            message: 'Container runs as root user (no USER directive)',
            remediation: 'Add USER directive with non-root user'
          });
        }
      } catch (error) {
        // Skip unreadable files
      }
    }

    // Check nginx configs for security headers
    const nginxFiles = await glob('**/nginx*.conf', {
      cwd: targetPath,
      nodir: true,
      ignore: ['node_modules/**']
    });

    for (const nginxFile of nginxFiles) {
      const filePath = path.join(targetPath, nginxFile);
      try {
        const content = fs.readFileSync(filePath, 'utf-8');

        if (!content.includes('Strict-Transport-Security')) {
          findings.push({
            id: `INF-${String(findingId++).padStart(3, '0')}`,
            agent: 'infra',
            severity: 'medium',
            type: 'missing_hsts',
            file: nginxFile,
            message: 'HSTS header not configured',
            remediation: 'Add: add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;'
          });
        }

        if (!content.includes('Content-Security-Policy')) {
          findings.push({
            id: `INF-${String(findingId++).padStart(3, '0')}`,
            agent: 'infra',
            severity: 'medium',
            type: 'missing_csp',
            file: nginxFile,
            message: 'Content-Security-Policy header not configured',
            remediation: 'Add appropriate CSP header based on application needs'
          });
        }

        if (!content.includes('X-Frame-Options')) {
          findings.push({
            id: `INF-${String(findingId++).padStart(3, '0')}`,
            agent: 'infra',
            severity: 'medium',
            type: 'missing_x_frame_options',
            file: nginxFile,
            message: 'X-Frame-Options header not configured',
            remediation: 'Add: add_header X-Frame-Options "DENY" always;'
          });
        }
      } catch (error) {
        // Skip unreadable files
      }
    }

    return findings;
  }
}
