-- AISim Whitehat Database Schema
-- PostgreSQL 16+

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    api_key VARCHAR(64) UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Scans table
CREATE TABLE IF NOT EXISTS scans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target VARCHAR(1024) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    agents TEXT[] NOT NULL DEFAULT ARRAY['scanner', 'infra', 'auth', 'api', 'compliance'],
    risk_score INTEGER,
    findings_count INTEGER DEFAULT 0,
    started_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Findings table
CREATE TABLE IF NOT EXISTS findings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    scan_id UUID NOT NULL REFERENCES scans(id) ON DELETE CASCADE,
    finding_id VARCHAR(20) NOT NULL, -- e.g., SCN-001
    agent VARCHAR(20) NOT NULL,
    severity VARCHAR(10) NOT NULL, -- critical, high, medium, low
    type VARCHAR(100) NOT NULL,
    file_path VARCHAR(1024),
    line_number INTEGER,
    message TEXT NOT NULL,
    remediation TEXT NOT NULL,
    owasp_category VARCHAR(50),
    cwe_id VARCHAR(20),
    is_resolved BOOLEAN DEFAULT FALSE,
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reports table
CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    scan_id UUID NOT NULL REFERENCES scans(id) ON DELETE CASCADE,
    format VARCHAR(20) NOT NULL, -- json, markdown, pdf
    content JSONB NOT NULL,
    file_path VARCHAR(1024),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Scheduled scans
CREATE TABLE IF NOT EXISTS scheduled_scans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target VARCHAR(1024) NOT NULL,
    agents TEXT[] NOT NULL DEFAULT ARRAY['scanner', 'infra', 'auth', 'api', 'compliance'],
    cron_expression VARCHAR(100) NOT NULL, -- e.g., "0 0 * * *" for daily
    is_active BOOLEAN DEFAULT TRUE,
    last_run_at TIMESTAMPTZ,
    next_run_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_scans_user_id ON scans(user_id);
CREATE INDEX IF NOT EXISTS idx_scans_status ON scans(status);
CREATE INDEX IF NOT EXISTS idx_scans_started_at ON scans(started_at DESC);
CREATE INDEX IF NOT EXISTS idx_findings_scan_id ON findings(scan_id);
CREATE INDEX IF NOT EXISTS idx_findings_severity ON findings(severity);
CREATE INDEX IF NOT EXISTS idx_findings_agent ON findings(agent);
CREATE INDEX IF NOT EXISTS idx_reports_scan_id ON reports(scan_id);

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- Trigger to update findings count on scan
CREATE OR REPLACE FUNCTION update_findings_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE scans SET findings_count = findings_count + 1 WHERE id = NEW.scan_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE scans SET findings_count = findings_count - 1 WHERE id = OLD.scan_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER findings_count_trigger
    AFTER INSERT OR DELETE ON findings
    FOR EACH ROW
    EXECUTE FUNCTION update_findings_count();

-- Sample data for development
-- INSERT INTO users (email, password_hash, api_key)
-- VALUES ('demo@aisim.app', '$2a$12$...', 'wh_demo_key_12345');
