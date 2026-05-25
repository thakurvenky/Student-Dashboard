'use client';

import React, { useEffect } from 'react';
import { Database, AlertTriangle, RefreshCw, CheckCircle, Info } from 'lucide-react';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log the error details to console
    console.error('Application level error trapped:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#030712] flex items-center justify-center p-4">
      {/* Background glowing red mesh */}
      <div className="absolute w-96 h-96 bg-red-500/5 rounded-full blur-[120px] pointer-events-none" />

      <main className="w-full max-w-lg rounded-3xl border border-red-500/20 bg-gray-950/80 p-8 shadow-2xl relative overflow-hidden backdrop-blur-xl">
        {/* Glow border line on top */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent" />

        <div className="flex flex-col items-center text-center">
          {/* Crimson Icon Frame */}
          <div className="p-4 bg-red-500/10 text-red-400 rounded-2xl border border-red-500/20 mb-6">
            <Database size={32} />
          </div>

          <h1 className="text-2xl font-black text-white mb-3">
            Database Connection Error
          </h1>

          <p className="text-gray-400 text-sm leading-relaxed mb-6">
            We were unable to secure a connection to the Supabase database. This can happen due to invalid environment variables, network constraints, or because your database schema has not been initialized.
          </p>

          {/* Diagnostic Console Box */}
          <div className="w-full text-left bg-black/60 border border-white/5 rounded-2xl p-4 font-mono text-[11px] text-red-300 overflow-x-auto max-h-32 mb-8">
            <div className="text-gray-500 font-bold mb-1">// ERROR DIAGNOSTICS:</div>
            <div>{error.message || 'Unknown network error. Check your connection.'}</div>
            {error.digest && <div className="text-gray-600 mt-1">Digest: {error.digest}</div>}
          </div>

          {/* Action Area */}
          <div className="flex flex-col sm:flex-row gap-3 w-full justify-center">
            <button
              onClick={() => reset()}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white font-bold text-sm rounded-xl shadow-lg shadow-red-500/10 transition-all cursor-pointer w-full sm:w-auto"
            >
              <RefreshCw size={16} />
              <span>Retry Connection</span>
            </button>
            <a
              href="https://supabase.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-6 py-3 border border-brand-border bg-gray-900/40 hover:bg-gray-800 text-gray-300 hover:text-white font-semibold text-sm rounded-xl transition-all w-full sm:w-auto"
            >
              <span>Visit Supabase Console</span>
            </a>
          </div>
        </div>

        {/* Informative setup instructions in footer */}
        <div className="mt-8 pt-6 border-t border-white/5 text-left space-y-3">
          <h4 className="text-xs font-bold text-gray-400 flex items-center gap-1.5">
            <Info size={14} className="text-brand-blue" />
            Database Setup Checklist
          </h4>
          <ul className="text-[11px] text-gray-500 space-y-1.5 list-disc list-inside">
            <li>Verify <code className="text-gray-400 bg-gray-900 px-1 py-0.5 rounded font-mono">.env.local</code> exists in the root directory.</li>
            <li>Confirm <code className="text-gray-400 bg-gray-900 px-1 py-0.5 rounded font-mono">NEXT_PUBLIC_SUPABASE_URL</code> starts with <code className="text-gray-500 font-mono">https://</code></li>
            <li>Confirm the <code className="text-gray-400 bg-gray-900 px-1 py-0.5 rounded font-mono">courses</code> table has been created using the seed script.</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
