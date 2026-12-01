import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import type { User } from '../types';
import { Page } from '../types';
import { Brand, PublicFrame } from './PublicLayout';
import { authService } from '../services/api';

interface LoginScreenProps {
  onLogin: (user: User) => void;
  onNavigate: (page: Page) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, onNavigate }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Enter your email and password to continue.');
      return;
    }
    setIsSubmitting(true);
    try {
      const result = await authService.login(email.trim(), password);
      onLogin(result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally { setIsSubmitting(false); }
  };

  const handleDemoLogin = async () => {
    setIsSubmitting(true);
    setError('');
    try {
      const { user } = await authService.loginAsDemo();
      onLogin(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo access is unavailable.');
    } finally { setIsSubmitting(false); }
  };

  return (
    <PublicFrame>
      <main id="main" className="os-auth-shell">
        <div className="w-full max-w-[440px]">
          <div className="mb-8 flex justify-center">
            <Brand onNavigate={onNavigate} />
          </div>
          <div className="os-panel os-auth-card">
            <div className="os-eyebrow">Dashboard access</div>
            <h1 className="os-section-title mt-5 text-3xl">Log in to OpsScale</h1>
            <p className="mt-3 text-sm leading-relaxed text-[#a3a79c]">
              Manage releases, service signals, and scaling advisories from here.
            </p>

            {error && (
              <div className="os-alert mt-6" role="alert">
                <span aria-hidden="true">!</span>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-8 grid gap-5">
              <div className="os-field">
                <label htmlFor="login-email">Work email</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737a70]" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    className="os-input pl-9"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setError('');
                    }}
                  />
                </div>
              </div>
              <div className="os-field">
                <div className="flex items-center justify-between">
                  <label htmlFor="login-password">Password</label>
                  <button
                    type="button"
                    className="text-xs text-[#c2d98a] hover:underline"
                    onClick={() => onNavigate(Page.FORGOT_PASSWORD)}
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737a70]" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="os-input px-9"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setError('');
                    }}
                  />
                  <button
                    type="button"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-[#737a70] hover:text-[#f2f0e7]"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={isSubmitting} className="os-btn os-btn-primary mt-1 w-full">
                Log in
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="os-divider mt-7">or</div>
            <button
              type="button"
              className="os-btn os-btn-secondary mt-5 w-full"
              onClick={handleDemoLogin}
              disabled={isSubmitting}
            >
              Enter demo workspace
            </button>
            <p className="mt-7 text-center text-sm text-[#a3a79c]">
              New here?{' '}
              <button
                type="button"
                className="text-[#c2d98a] hover:underline"
                onClick={() => onNavigate(Page.SIGNUP)}
              >
                Create an account
              </button>
            </p>
          </div>
        </div>
      </main>
    </PublicFrame>
  );
};
