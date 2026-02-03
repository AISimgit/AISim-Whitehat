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

export class AuthAgent {
  async scan(targetPath: string): Promise<Finding[]> {
    const findings: Finding[] = [];
    let findingId = 1;

    // Find auth-related files
    const authFiles = await glob('**/*.{ts,tsx,js,jsx}', {
      cwd: targetPath,
      nodir: true,
      ignore: ['node_modules/**', 'dist/**', 'build/**', '*.min.js']
    });

    for (const file of authFiles) {
      const filePath = path.join(targetPath, file);
      try {
        const content = fs.readFileSync(filePath, 'utf-8');
        const lines = content.split('\n');

        lines.forEach((line, index) => {
          // Check for JWT decoded without verification
          if (/Buffer\.from.*split.*base64|atob.*split/i.test(line) &&
              content.includes('jwt') || content.includes('JWT') || content.includes('token')) {
            findings.push({
              id: `AUTH-${String(findingId++).padStart(3, '0')}`,
              agent: 'auth',
              severity: 'critical',
              type: 'jwt_no_verification',
              file: file,
              line: index + 1,
              message: 'JWT decoded without signature verification',
              remediation: 'Use proper JWT verification with JWKS or shared secret'
            });
          }

          // Check for weak password hashing
          if (/md5|sha1|sha256/i.test(line) && /password|hash/i.test(line)) {
            findings.push({
              id: `AUTH-${String(findingId++).padStart(3, '0')}`,
              agent: 'auth',
              severity: 'critical',
              type: 'weak_password_hash',
              file: file,
              line: index + 1,
              message: 'Weak password hashing algorithm detected',
              remediation: 'Use bcrypt, argon2, or scrypt with appropriate work factor'
            });
          }

          // Check for tokens in localStorage
          if (/localStorage\.(setItem|getItem).*('|")(token|jwt|auth|session)/i.test(line)) {
            findings.push({
              id: `AUTH-${String(findingId++).padStart(3, '0')}`,
              agent: 'auth',
              severity: 'high',
              type: 'token_in_localstorage',
              file: file,
              line: index + 1,
              message: 'Authentication token stored in localStorage (XSS vulnerable)',
              remediation: 'Use httpOnly cookies for token storage'
            });
          }

          // Check for custom hash implementations
          if (/function\s+(hash|encrypt|createHash).*password/i.test(line)) {
            findings.push({
              id: `AUTH-${String(findingId++).padStart(3, '0')}`,
              agent: 'auth',
              severity: 'high',
              type: 'custom_hash_function',
              file: file,
              line: index + 1,
              message: 'Custom password hashing implementation detected',
              remediation: 'Use established libraries like bcrypt or argon2'
            });
          }

          // Check for missing httpOnly on cookies
          if (/cookie.*=|set-cookie/i.test(line) && !/httponly/i.test(line) &&
              /token|session|auth/i.test(line)) {
            findings.push({
              id: `AUTH-${String(findingId++).padStart(3, '0')}`,
              agent: 'auth',
              severity: 'high',
              type: 'cookie_no_httponly',
              file: file,
              line: index + 1,
              message: 'Auth cookie may be missing httpOnly flag',
              remediation: 'Add httpOnly: true to cookie options'
            });
          }

          // Check for JWT algorithm none
          if (/algorithm.*['"]none['"]/i.test(line)) {
            findings.push({
              id: `AUTH-${String(findingId++).padStart(3, '0')}`,
              agent: 'auth',
              severity: 'critical',
              type: 'jwt_none_algorithm',
              file: file,
              line: index + 1,
              message: 'JWT "none" algorithm vulnerability',
              remediation: 'Always specify a secure algorithm (RS256, ES256)'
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
