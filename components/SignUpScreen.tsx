import React, { useState } from 'react';
import { ArrowRight, LockKeyhole, Mail, UserRound } from 'lucide-react';
import type { User } from '../types';
import { Page } from '../types';
import { Brand, PublicFrame } from './PublicLayout';
import { authService } from '../services/api';

interface SignUpScreenProps {
  onLogin: (user: User) => void;
  onNavigate: (page: Page) => void;
}

export const SignUpScreen: React.FC<SignUpScreenProps> = ({ onLogin, onNavigate }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('Add your name, work email, and a password to continue.');
      return;
    }
    if (password.length < 12) {
      setError('Use at least 12 characters for the password.');
      return;
    }
    setIsSubmitting(true);
    try {
      const result = await authService.signup(name.trim(), email.trim(), password);
      onLogin(result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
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
            <div className="os-eyebrow">New workspace</div>
            <h1 className="os-section-title mt-5 text-3xl">Create your account</h1>
            <p className="mt-3 text-sm leading-relaxed text-[#a3a79c]">
              Set up a project after signup. No credit card is needed for the demo workspace.
            </p>

            {error && (
              <div className="os-alert mt-6" role="alert">
                <span aria-hidden="true">!</span>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-8 grid gap-5">
              <div className="os-field">
                <label htmlFor="signup-name">Full name</label>
                <div className="relative">
                  <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737a70]" />
                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="name"
                    className="os-input pl-9"
                    placeholder="Sam Rivera"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      setError('');
                    }}
                  />
                </div>
              </div>
              <div className="os-field">
                <label htmlFor="signup-email">Work email</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737a70]" />
                  <input
                    id="signup-email"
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
                <label htmlFor="signup-password">Password</label>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737a70]" />
                  <input
                    id="signup-password"
                    type="password"
                    autoComplete="new-password"
                    className="os-input pl-9"
                    placeholder="At least 12 characters"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setError('');
                    }}
                  />
                </div>
              </div>
              <label className="flex items-start gap-3 text-sm leading-relaxed text-[#a3a79c]">
                <input type="checkbox" className="os-checkbox mt-1" required />
                <span>
                  I agree to the{' '}
                  <button
                    type="button"
                    className="text-[#c2d98a] hover:underline"
                    onClick={() => onNavigate(Page.DOCS)}
                  >
                    platform documentation
                  </button>{' '}
                  and access terms.
                </span>
              </label>
              <button type="submit" disabled={isSubmitting} className="os-btn os-btn-primary mt-1 w-full">
                {isSubmitting ? 'Creating account…' : 'Create account'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-[#a3a79c]">
              Already have an account?{' '}
              <button
                type="button"
                className="text-[#c2d98a] hover:underline"
                onClick={() => onNavigate(Page.LOGIN)}
              >
                Log in
              </button>
            </p>
          </div>
        </div>
      </main>
    </PublicFrame>
  );
};
