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

interface Report {
  scan_id: string;
  target: string;
  scan_date: string;
  duration_seconds: number;
  risk_score: number;
  findings_total: number;
  findings_by_severity: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  owasp_mapping: { [key: string]: string[] };
  findings: Finding[];
  remediation_timeline: {
    immediate: string[];
    short_term: string[];
    medium_term: string[];
  };
}

export class ComplianceAgent {
  private owaspMapping: { [key: string]: string[] } = {
    'A01_Broken_Access_Control': [
      'missing_auth_middleware',
      'cors_wildcard'
    ],
    'A02_Cryptographic_Failures': [
      'aws_access_key',
      'google_api_key',
      'stripe_key',
      'github_token',
      'private_key',
      'database_url_password',
      'jwt_secret_hardcoded',
      'generic_api_key',
      'env_world_readable',
      'weak_password_hash'
    ],
    'A03_Injection': [
      'sql_injection',
      'command_injection'
    ],
    'A05_Security_Misconfiguration': [
      'exposed_database_port',
      'docker_root_user',
      'secrets_in_build_args',
      'missing_hsts',
      'missing_csp',
      'missing_x_frame_options'
    ],
    'A07_Identification_and_Auth_Failures': [
      'jwt_no_verification',
      'jwt_none_algorithm',
      'token_in_localstorage',
      'custom_hash_function',
      'cookie_no_httponly',
      'no_rate_limit'
    ]
  };

  generateReport(findings: Finding[], target: string, durationMs: number): Report {
    const critical = findings.filter(f => f.severity === 'critical');
    const high = findings.filter(f => f.severity === 'high');
    const medium = findings.filter(f => f.severity === 'medium');
    const low = findings.filter(f => f.severity === 'low');

    // Calculate risk score (0-100, lower is better)
    const riskScore = Math.min(100, Math.round(
      (critical.length * 25) +
      (high.length * 10) +
      (medium.length * 3) +
      (low.length * 1)
    ));

    // Map findings to OWASP categories
    const owaspFindings: { [key: string]: string[] } = {};
    for (const [category, types] of Object.entries(this.owaspMapping)) {
      owaspFindings[category] = findings
        .filter(f => types.includes(f.type))
        .map(f => f.id);
    }

    // Generate remediation timeline
    const immediate = critical.map(f => `[${f.id}] ${f.message}`);
    const short_term = high.map(f => `[${f.id}] ${f.message}`);
    const medium_term = medium.map(f => `[${f.id}] ${f.message}`);

    return {
      scan_id: `WH-${Date.now()}`,
      target,
      scan_date: new Date().toISOString(),
      duration_seconds: Math.round(durationMs / 1000),
      risk_score: riskScore,
      findings_total: findings.length,
      findings_by_severity: {
        critical: critical.length,
        high: high.length,
        medium: medium.length,
        low: low.length
      },
      owasp_mapping: owaspFindings,
      findings,
      remediation_timeline: {
        immediate,
        short_term,
        medium_term
      }
    };
  }
}
