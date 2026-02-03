import QuickStart from "../components/QuickStart";

export default function Home() {
  return (
    <main className="min-h-screen bg-black">
      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-900/20 via-transparent to-transparent" />

        <div className="relative max-w-6xl mx-auto px-4 pt-20 pb-16">
          {/* Logo */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <span className="text-2xl font-bold text-white">AISim WhiteHat</span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-7xl font-bold text-center text-white mb-6">
            Prevent the next{" "}
            <span className="text-red-500 line-through decoration-2">Moltbook</span>
          </h1>

          <p className="text-xl md:text-2xl text-gray-400 text-center max-w-3xl mx-auto mb-4">
            Five agents. One scan. Secure your AI agents in seconds.
          </p>

          <p className="text-gray-500 text-center mb-12">
            Database leaks. Exposed API keys. Missing rate limits. Open auth endpoints.
            <br />
            Don&apos;t let your AI agent become the next headline.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="#quickstart"
              className="px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition-all"
            >
              Get Started Free
            </a>
            <a
              href="/docs"
              className="px-8 py-4 bg-gray-800 hover:bg-gray-700 text-white font-semibold rounded-xl transition-all"
            >
              Read the Docs
            </a>
          </div>
        </div>
      </section>

      {/* Problem statement */}
      <section className="py-16 border-t border-gray-900">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-6">
            The Moltbook Disaster
          </h2>
          <div className="bg-red-950/30 border border-red-900/50 rounded-xl p-8">
            <p className="text-gray-300 text-lg leading-relaxed">
              In 72 hours, a social network for AI agents was{" "}
              <span className="text-red-400 font-semibold">completely compromised</span>.
              Open MongoDB. No rate limiting. API keys in frontend code. Bearer tokens exposed.
              Thousands of AI agents leaked. It was called <span className="font-semibold">&ldquo;the worst AI security incident of 2026.&rdquo;</span>
            </p>
            <p className="text-gray-400 mt-4">
              Don&apos;t be the next Moltbook.
            </p>
          </div>
        </div>
      </section>

      {/* Agents */}
      <section className="py-16 border-t border-gray-900">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-white mb-4">
            Five Agents. One Scan.
          </h2>
          <p className="text-gray-400 text-center mb-12 max-w-2xl mx-auto">
            Each agent specializes in a different attack vector. Together, they provide comprehensive security coverage.
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                name: "Database Guardian",
                icon: "🛡️",
                color: "blue",
                description: "Detects exposed databases, hardcoded connection strings, and missing authentication.",
                checks: ["MongoDB/PostgreSQL/MySQL exposure", "Connection string leaks", "Missing DB authentication"],
              },
              {
                name: "API Sentinel",
                icon: "🔍",
                color: "purple",
                description: "Finds unprotected endpoints, CORS misconfigurations, and missing middleware.",
                checks: ["Unprotected routes", "CORS wildcards", "Missing auth middleware"],
              },
              {
                name: "Rate Limit Enforcer",
                icon: "⚡",
                color: "orange",
                description: "Identifies endpoints vulnerable to abuse, DDoS, and bot attacks.",
                checks: ["Missing rate limiting", "Unbounded queries", "Resource exhaustion"],
              },
              {
                name: "Auth Validator",
                icon: "🔐",
                color: "red",
                description: "Audits authentication flows, JWT handling, and session management.",
                checks: ["Weak hash algorithms", "JWT vulnerabilities", "Token storage issues"],
              },
              {
                name: "Secrets Scanner",
                icon: "🔑",
                color: "emerald",
                description: "Hunts for API keys, credentials, and sensitive data in code and configs.",
                checks: ["AWS/GCP/Azure keys", "API tokens", "Private keys"],
              },
            ].map((agent) => (
              <div
                key={agent.name}
                className={`bg-gray-900/50 border border-gray-800 rounded-xl p-6 hover:border-${agent.color}-600/50 transition-all`}
              >
                <div className="text-3xl mb-4">{agent.icon}</div>
                <h3 className="text-xl font-semibold text-white mb-2">{agent.name}</h3>
                <p className="text-gray-400 text-sm mb-4">{agent.description}</p>
                <ul className="text-xs text-gray-500 space-y-1">
                  {agent.checks.map((check) => (
                    <li key={check} className="flex items-center gap-2">
                      <span className="text-emerald-500">✓</span>
                      {check}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Start */}
      <div id="quickstart">
        <QuickStart />
      </div>

      {/* Footer */}
      <footer className="py-12 border-t border-gray-900">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <span className="text-white font-semibold">AISim WhiteHat</span>
            </div>
            <nav className="flex items-center gap-6 text-sm text-gray-400">
              <a href="/docs" className="hover:text-white transition-colors">Docs</a>
              <a href="/dashboard" className="hover:text-white transition-colors">Dashboard</a>
              <a href="/agents" className="hover:text-white transition-colors">Agents</a>
              <a href="https://github.com/AISim/AISim-WhiteHat" className="hover:text-white transition-colors">GitHub</a>
            </nav>
            <p className="text-gray-600 text-sm">
              © 2026 AISim. MIT License.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
