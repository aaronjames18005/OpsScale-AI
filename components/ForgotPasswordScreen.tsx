import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Mail } from 'lucide-react';
import { Page } from '../types';
import { Brand, PublicFrame } from './PublicLayout';

interface ForgotPasswordScreenProps {
  onNavigate: (page: Page) => void;
}

export const ForgotPasswordScreen: React.FC<ForgotPasswordScreenProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (email.trim()) setSent(true);
  };

  return (
    <PublicFrame>
      <main id="main" className="os-auth-shell">
        <div className="w-full max-w-[440px]">
          <div className="mb-8 flex justify-center">
            <Brand onNavigate={onNavigate} />
          </div>
          <div className="os-panel os-auth-card">
            <div className="os-eyebrow">Account recovery</div>
            <h1 className="os-section-title mt-5 text-3xl">Reset your password</h1>
            <p className="mt-3 text-sm leading-relaxed text-[#a3a79c]">
              Enter the email on your workspace. We&apos;ll send a reset link if an account matches it.
            </p>

            {sent ? (
              <div className="mt-8 rounded-lg border border-[#3d4737] bg-[rgba(194,217,138,0.08)] p-4">
                <div className="os-status">
                  <span className="os-status-dot" aria-hidden="true" />
                  request received
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#d7dccf]">
                  Check <span className="text-[#c2d98a]">{email}</span> for the next step.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-8 grid gap-5">
                <div className="os-field">
                  <label htmlFor="reset-email">Work email</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737a70]" />
                    <input
                      id="reset-email"
                      type="email"
                      autoComplete="email"
                      className="os-input pl-9"
                      placeholder="you@company.com"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                    />
                  </div>
                </div>
                <button type="submit" className="os-btn os-btn-primary mt-1 w-full">
                  Request reset link
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}

            <button
              type="button"
              className="os-btn os-btn-quiet mt-6 w-full"
              onClick={() => onNavigate(Page.LOGIN)}
            >
              <ArrowLeft className="h-4 w-4" />
              Back to login
            </button>
          </div>
        </div>
      </main>
    </PublicFrame>
  );
};
