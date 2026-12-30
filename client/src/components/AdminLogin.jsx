import { useState } from 'react';
import { AlertCircle, Lock, ShieldCheck } from 'lucide-react';

export default function AdminLogin({ apiBaseUrl, onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Please enter both Admin ID and Password.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${apiBaseUrl}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Login failed.');
      }

      onLoginSuccess(data.user);
    } catch (err) {
      setError(err.message || 'Could not connect to server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto my-8 bg-white border border-[#E8DFD3] rounded-xl p-6">
      <div className="flex items-center gap-3 mb-4 pb-3 border-b border-[#E8DFD3]">
        <div className="bg-[#C83E2B] p-2.5 rounded-lg text-white">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1C1917]">
            Admin Login
          </h1>
          <p className="text-xs text-[#57534E]">
            Sign in with your admin role credentials
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-[#FEF2F2] border border-[#FCA5A5] text-[#991B1B] text-sm font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="admin-id"
            className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1"
          >
            Admin ID
          </label>
          <input
            id="admin-id"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter admin ID"
            className="w-full px-3 py-2 rounded-lg border border-[#D6CFC7] bg-[#FAF6F0] text-sm text-[#1C1917] focus:outline-none focus:border-[#C83E2B]"
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1"
          >
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            className="w-full px-3 py-2 rounded-lg border border-[#D6CFC7] bg-[#FAF6F0] text-sm text-[#1C1917] focus:outline-none focus:border-[#C83E2B]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-lg text-sm font-bold bg-[#C83E2B] text-white hover:bg-[#A83222] inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Lock className="w-4 h-4" />
          {loading ? 'Checking...' : 'Login to Dashboard'}
        </button>
      </form>
    </div>
  );
}
