"use client";

import { useState } from "react";

type InstallMethod = "npm" | "pnpm" | "git";

const installCommands: Record<InstallMethod, { label: string; command: string }> = {
  npm: {
    label: "npm",
    command: "npm install -g aisim-whitehat",
  },
  pnpm: {
    label: "pnpm",
    command: "pnpm add -g aisim-whitehat",
  },
  git: {
    label: "git (hackable)",
    command: "curl -fsSL https://whitehat.aisim.app/install.sh | bash -s -- --install-method git",
  },
};

export function QuickStart() {
  const [method, setMethod] = useState<InstallMethod>("npm");
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(installCommands[method].command);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="py-16 bg-gradient-to-b from-gray-900 to-black">
      <div className="max-w-4xl mx-auto px-4">
        <h2 className="text-3xl font-bold text-center text-white mb-2">
          Get Started in Seconds
        </h2>
        <p className="text-gray-400 text-center mb-8">
          One command. Five agents. Instant security.
        </p>

        {/* Install method tabs */}
        <div className="flex justify-center gap-2 mb-6">
          {(Object.keys(installCommands) as InstallMethod[]).map((m) => (
            <button
              key={m}
              onClick={() => setMethod(m)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                method === m
                  ? "bg-emerald-600 text-white"
                  : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white"
              }`}
            >
              {installCommands[m].label}
            </button>
          ))}
        </div>

        {/* Command box */}
        <div className="relative group">
          <div className="bg-gray-950 border border-gray-800 rounded-xl p-6 font-mono text-sm overflow-x-auto">
            <div className="flex items-center gap-3">
              <span className="text-emerald-500">$</span>
              <code className="text-gray-100 flex-1">
                {installCommands[method].command}
              </code>
              <button
                onClick={copyToClipboard}
                className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white transition-all"
                title="Copy to clipboard"
              >
                {copied ? (
                  <span className="text-emerald-500">Copied!</span>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* One-liner alternative */}
        <div className="mt-6 text-center">
          <p className="text-gray-500 text-sm mb-3">Or use our one-line installer:</p>
          <code className="bg-gray-900 px-4 py-2 rounded-lg text-emerald-400 text-sm">
            curl -fsSL https://whitehat.aisim.app/install.sh | bash
          </code>
        </div>

        {/* Quick usage */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
            <div className="text-emerald-500 text-2xl mb-3">1</div>
            <h3 className="text-white font-semibold mb-2">Install</h3>
            <code className="text-gray-400 text-sm">npm i -g aisim-whitehat</code>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
            <div className="text-emerald-500 text-2xl mb-3">2</div>
            <h3 className="text-white font-semibold mb-2">Scan</h3>
            <code className="text-gray-400 text-sm">whitehat scan ./my-project</code>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6">
            <div className="text-emerald-500 text-2xl mb-3">3</div>
            <h3 className="text-white font-semibold mb-2">Fix</h3>
            <code className="text-gray-400 text-sm">Review findings & secure</code>
          </div>
        </div>

        {/* Agent badges */}
        <div className="mt-12 flex flex-wrap justify-center gap-3">
          {[
            { name: "Database Guardian", color: "bg-blue-600" },
            { name: "API Sentinel", color: "bg-purple-600" },
            { name: "Rate Limit Enforcer", color: "bg-orange-600" },
            { name: "Auth Validator", color: "bg-red-600" },
            { name: "Secrets Scanner", color: "bg-emerald-600" },
          ].map((agent) => (
            <span
              key={agent.name}
              className={`${agent.color} px-3 py-1 rounded-full text-white text-sm font-medium`}
            >
              {agent.name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export default QuickStart;
