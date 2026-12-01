import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Page } from '../types';
import { Brand, PublicFrame } from './PublicLayout';

interface ForgotPasswordScreenProps {
  onNavigate: (page: Page) => void;
}

export const ForgotPasswordScreen: React.FC<ForgotPasswordScreenProps> = ({ onNavigate }) => {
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
              Password reset delivery is not configured yet. No reset email will be sent from this prototype.
            </p>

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
