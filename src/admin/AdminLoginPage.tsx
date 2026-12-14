import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAdminAuth } from './AdminAuthContext';

export function AdminLoginPage() {
  const { navigate, siteCms } = useStore();
  const { login } = useAdminAuth();

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!password.trim()) {
      setError('Please enter your administrator password.');
      return;
    }
    setSubmitting(true);
    const result = await login(password, rememberMe);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error || 'Incorrect administrator password.');
      setPassword('');
    } else {
      navigate('/admin/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#03174E] via-[#062575] to-[#0B38A4] flex flex-col justify-center px-4 py-10">
      <div className="w-full max-w-md mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-white/85 hover:text-[#F6C300] transition-colors py-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Storefront</span>
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F6C300]">
            <ShieldCheck className="w-4 h-4" />
            <span>Protected Portal</span>
          </span>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl border border-[#E3E9F4] overflow-hidden">
          <div className="bg-[#041B58] px-6 py-7 text-center border-b-4 border-[#F6C300]">
            <div className="w-20 h-20 mx-auto rounded-2xl bg-white p-1.5 shadow-lg border border-[#F6C300]/40 flex items-center justify-center">
              <img
                src={siteCms.header.logoUrl || '/src/assets/images/abtak-logo.png'}
                alt="ABTAK MULTI GLOBAL SERVICES Logo"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.includes('/src/assets/images/abtak-logo.png')) {
                    target.src = '/src/assets/images/abtak-logo.png';
                  }
                }}
                className="w-full h-full object-contain"
              />
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-white mt-4">
              Welcome Back, Administrator
            </h1>
            <p className="text-xs sm:text-sm text-white/80 mt-1">
              ABTAK MULTI GLOBAL SERVICES Control Center
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="admin-password-input"
                className="block text-xs font-bold uppercase tracking-wider text-[#233256] mb-2"
              >
                Administrator Password
              </label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-[#51607F] absolute left-3.5 pointer-events-none" />
                <input
                  id="admin-password-input"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter administrator password"
                  className="w-full h-12 pl-10 pr-12 rounded-xl border border-[#D4DEEF] bg-[#F7F9FC] text-sm text-[#0B1736] focus:outline-none focus:bg-white focus:border-[#062575] focus:ring-2 focus:ring-[#062575]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 w-9 h-9 rounded-lg flex items-center justify-center text-[#51607F] hover:text-[#062575] hover:bg-[#EEF3FF] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-sm text-[#233256] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-[#D4DEEF] text-[#062575] focus:ring-[#062575]"
              />
              <span>Remember this session on this device</span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-xl bg-[#F6C300] hover:bg-[#FFD21F] disabled:opacity-70 text-[#041B58] font-extrabold text-sm shadow-md transition-colors flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Sign In to Dashboard</span>
                </>
              )}
            </button>

            <p className="text-[11px] text-center text-[#51607F] leading-relaxed">
              Protected by server-side session verification, rate limiting, and inactivity timeout.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
