'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function Home() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <main className="min-h-screen">
      {/* Header */}
      <nav className="border-b border-zinc-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🛡️</span>
            <span className="text-xl font-bold text-whitehat-400">AISim Whitehat</span>
          </div>
          <div className="flex gap-6 items-center">
            <Link href="/dashboard" className="text-zinc-400 hover:text-white">Dashboard</Link>
            <Link href="/docs" className="text-zinc-400 hover:text-white">Docs</Link>
            <Link href="/pricing" className="text-zinc-400 hover:text-white">Pricing</Link>
            <button className="bg-whitehat-600 hover:bg-whitehat-700 px-4 py-2 rounded-lg font-medium">
              Sign In
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 bg-zinc-800/50 px-4 py-2 rounded-full mb-8">
          <span className="text-whitehat-400">●</span>
          <span className="text-sm text-zinc-400">Inspired by the Moltbook disaster</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-bold mb-6">
          <span className="text-white">Secure Your</span>{' '}
          <span className="text-whitehat-400">AI Systems</span>
        </h1>

        <p className="text-xl text-zinc-400 max-w-2xl mx-auto mb-12">
          5 AI agents working together to find vulnerabilities before attackers do.
          From exposed database ports to JWT bypasses.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button className="bg-whitehat-600 hover:bg-whitehat-700 px-8 py-4 rounded-lg font-bold text-lg">
            Start Free Scan
          </button>
          <button className="border border-zinc-700 hover:border-zinc-600 px-8 py-4 rounded-lg font-bold text-lg">
            View Demo
          </button>
        </div>

        {/* Terminal Demo */}
        <div className="mt-16 max-w-4xl mx-auto">
          <div className="gradient-border">
            <div className="gradient-border-inner text-left">
              <div className="flex gap-2 mb-4">
                <span className="w-3 h-3 rounded-full bg-red-500"></span>
                <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
                <span className="w-3 h-3 rounded-full bg-green-500"></span>
              </div>
              <pre className="text-sm text-zinc-300 overflow-x-auto">
{`$ whitehat scan /opt/myproject

🔍 SCANNER: Scanning for secrets...
   Found: 2 critical (API keys in code)

🏗️  INFRA: Checking infrastructure...
   Found: 1 critical (Database port exposed)

🔐 AUTH: Analyzing authentication...
   Found: 1 critical (JWT not verified)

🌐 API: Testing endpoints...
   Found: 3 high (Missing rate limiting)

📋 COMPLIANCE: Generating report...

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SCAN RESULTS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Risk Score: 65/100

 CRITICAL  4
   HIGH    3
  MEDIUM   2
   LOW     1

Report saved: ./whitehat-report.json`}
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Agents Section */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <h2 className="text-3xl font-bold text-center mb-4">5 Specialized AI Agents</h2>
        <p className="text-zinc-400 text-center mb-16 max-w-2xl mx-auto">
          Each agent is trained on specific security domains, working together for comprehensive coverage.
        </p>

        <div className="grid md:grid-cols-5 gap-6">
          {[
            { emoji: '🔍', name: 'SCANNER', desc: 'Code secrets, API keys, .env files' },
            { emoji: '🏗️', name: 'INFRA', desc: 'Docker, nginx, ports, firewall' },
            { emoji: '🔐', name: 'AUTH', desc: 'JWT, OAuth, sessions, passwords' },
            { emoji: '🌐', name: 'API', desc: 'Endpoints, CORS, rate limits' },
            { emoji: '📋', name: 'COMPLIANCE', desc: 'Reports, OWASP, remediation' },
          ].map((agent) => (
            <div key={agent.name} className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 text-center hover:border-whitehat-600/50 transition-colors">
              <div className="text-4xl mb-4">{agent.emoji}</div>
              <h3 className="text-whitehat-400 font-bold mb-2">{agent.name}</h3>
              <p className="text-sm text-zinc-500">{agent.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-zinc-800 py-16">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-4xl font-bold text-whitehat-400">15+</div>
            <div className="text-zinc-500">Vulnerability Types</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-whitehat-400">&lt;1min</div>
            <div className="text-zinc-500">Average Scan Time</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-whitehat-400">OWASP</div>
            <div className="text-zinc-500">Top 10 Coverage</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-whitehat-400">100%</div>
            <div className="text-zinc-500">Remediation Advice</div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-6 py-24 text-center">
        <h2 className="text-3xl font-bold mb-4">Don't Be the Next Moltbook</h2>
        <p className="text-zinc-400 mb-8 max-w-xl mx-auto">
          72 hours from launch to complete database exposure.
          Let our AI agents find your vulnerabilities first.
        </p>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="flex gap-4 max-w-md mx-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 focus:outline-none focus:border-whitehat-500"
              required
            />
            <button type="submit" className="bg-whitehat-600 hover:bg-whitehat-700 px-6 py-3 rounded-lg font-bold">
              Get Early Access
            </button>
          </form>
        ) : (
          <div className="bg-whitehat-600/20 border border-whitehat-600/50 rounded-lg px-6 py-4 inline-block">
            ✓ You're on the list! We'll be in touch soon.
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800 py-8">
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <div className="text-zinc-500 text-sm">
            © 2025 AISim. All rights reserved.
          </div>
          <div className="flex gap-6 text-zinc-500 text-sm">
            <a href="#" className="hover:text-white">GitHub</a>
            <a href="#" className="hover:text-white">Twitter</a>
            <a href="#" className="hover:text-white">Discord</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
