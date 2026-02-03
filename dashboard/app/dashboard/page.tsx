'use client';

import { useState } from 'react';
import Link from 'next/link';

interface Scan {
  id: string;
  target: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  riskScore?: number;
  findings?: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  startedAt: string;
}

export default function Dashboard() {
  const [scans] = useState<Scan[]>([
    {
      id: 'scan-001',
      target: '/opt/recipelabs',
      status: 'completed',
      riskScore: 65,
      findings: { critical: 7, high: 5, medium: 3, low: 0 },
      startedAt: '2025-02-03T10:00:00Z',
    },
    {
      id: 'scan-002',
      target: '/opt/elevenviews',
      status: 'running',
      startedAt: '2025-02-03T14:30:00Z',
    },
  ]);

  const [newScanPath, setNewScanPath] = useState('');

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 border-r border-zinc-800 bg-zinc-900/50 p-6">
        <div className="flex items-center gap-2 mb-8">
          <span className="text-2xl">🛡️</span>
          <span className="text-xl font-bold text-whitehat-400">Whitehat</span>
        </div>

        <nav className="space-y-2">
          <Link href="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-zinc-800 text-white">
            <span>📊</span> Dashboard
          </Link>
          <Link href="/dashboard/scans" className="flex items-center gap-3 px-4 py-3 rounded-lg text-zinc-400 hover:bg-zinc-800/50">
            <span>🔍</span> Scans
          </Link>
          <Link href="/dashboard/reports" className="flex items-center gap-3 px-4 py-3 rounded-lg text-zinc-400 hover:bg-zinc-800/50">
            <span>📋</span> Reports
          </Link>
          <Link href="/dashboard/settings" className="flex items-center gap-3 px-4 py-3 rounded-lg text-zinc-400 hover:bg-zinc-800/50">
            <span>⚙️</span> Settings
          </Link>
        </nav>

        <div className="absolute bottom-6 left-6 right-6">
          <div className="bg-zinc-800/50 rounded-lg p-4 text-sm">
            <div className="text-zinc-500 mb-1">API Key</div>
            <div className="font-mono text-xs text-zinc-400 truncate">wh_abc123...xyz</div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="ml-64 p-8">
        <div className="max-w-6xl">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-2xl font-bold mb-1">Dashboard</h1>
              <p className="text-zinc-500">Overview of your security scans</p>
            </div>
            <button className="bg-whitehat-600 hover:bg-whitehat-700 px-6 py-3 rounded-lg font-medium flex items-center gap-2">
              <span>+</span> New Scan
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-6 mb-8">
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
              <div className="text-zinc-500 text-sm mb-2">Total Scans</div>
              <div className="text-3xl font-bold">24</div>
            </div>
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
              <div className="text-zinc-500 text-sm mb-2">Critical Issues</div>
              <div className="text-3xl font-bold text-red-400">12</div>
            </div>
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
              <div className="text-zinc-500 text-sm mb-2">Avg Risk Score</div>
              <div className="text-3xl font-bold text-orange-400">58</div>
            </div>
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
              <div className="text-zinc-500 text-sm mb-2">Resolved</div>
              <div className="text-3xl font-bold text-whitehat-400">67%</div>
            </div>
          </div>

          {/* Quick Scan */}
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 mb-8">
            <h2 className="font-bold mb-4">Quick Scan</h2>
            <div className="flex gap-4">
              <input
                type="text"
                value={newScanPath}
                onChange={(e) => setNewScanPath(e.target.value)}
                placeholder="Enter path to scan (e.g., /opt/myproject)"
                className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 focus:outline-none focus:border-whitehat-500"
              />
              <button className="bg-whitehat-600 hover:bg-whitehat-700 px-6 py-3 rounded-lg font-medium">
                Scan
              </button>
            </div>
          </div>

          {/* Recent Scans */}
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-800">
              <h2 className="font-bold">Recent Scans</h2>
            </div>
            <table className="w-full">
              <thead className="bg-zinc-800/50">
                <tr className="text-left text-sm text-zinc-500">
                  <th className="px-6 py-3">Target</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Risk Score</th>
                  <th className="px-6 py-3">Findings</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {scans.map((scan) => (
                  <tr key={scan.id} className="border-t border-zinc-800 hover:bg-zinc-800/30">
                    <td className="px-6 py-4">
                      <div className="font-mono text-sm">{scan.target}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs ${
                        scan.status === 'completed' ? 'bg-whitehat-500/20 text-whitehat-400' :
                        scan.status === 'running' ? 'bg-blue-500/20 text-blue-400' :
                        scan.status === 'failed' ? 'bg-red-500/20 text-red-400' :
                        'bg-zinc-500/20 text-zinc-400'
                      }`}>
                        {scan.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {scan.riskScore !== undefined ? (
                        <span className={`font-bold ${
                          scan.riskScore >= 70 ? 'text-red-400' :
                          scan.riskScore >= 40 ? 'text-orange-400' :
                          'text-whitehat-400'
                        }`}>
                          {scan.riskScore}/100
                        </span>
                      ) : '-'}
                    </td>
                    <td className="px-6 py-4">
                      {scan.findings ? (
                        <div className="flex gap-2 text-xs">
                          {scan.findings.critical > 0 && (
                            <span className="severity-critical px-2 py-1 rounded border">
                              {scan.findings.critical} critical
                            </span>
                          )}
                          {scan.findings.high > 0 && (
                            <span className="severity-high px-2 py-1 rounded border">
                              {scan.findings.high} high
                            </span>
                          )}
                        </div>
                      ) : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-zinc-500">
                      {new Date(scan.startedAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <button className="text-zinc-500 hover:text-white">
                        View →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
