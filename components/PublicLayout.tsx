import React from 'react';
import { Page } from '../types';

type Navigate = (page: Page) => void;

export const Brand: React.FC<{ onNavigate: Navigate }> = ({ onNavigate }) => (
  <button
    type="button"
    onClick={() => onNavigate(Page.LANDING)}
    className="os-brand"
    aria-label="OpsScale AI home"
  >
    <span className="os-brand-mark" aria-hidden="true">OS</span>
    <span>
      <span className="os-brand-name">OpsScale AI</span>
      <span className="os-brand-sub">Deployment control plane</span>
    </span>
  </button>
);

export const PublicNav: React.FC<{
  currentPage: Page;
  onNavigate: Navigate;
}> = ({ currentPage, onNavigate }) => {
  const links: Array<{ label: string; page: Page }> = [
    { label: 'Features', page: Page.FEATURES },
    { label: 'How it works', page: Page.HOW_IT_WORKS },
    { label: 'Docs', page: Page.DOCS },
  ];

  return (
    <header className="os-nav">
      <div className="os-container os-nav-inner">
        <Brand onNavigate={onNavigate} />
        <nav className="os-nav-links" aria-label="Primary navigation">
          {links.map((link) => (
            <button
              key={link.page}
              type="button"
              onClick={() => onNavigate(link.page)}
              className="os-nav-link"
              aria-current={currentPage === link.page ? 'page' : undefined}
            >
              {link.label}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate(Page.LOGIN)}
            className="os-btn os-btn-quiet os-btn-sm hidden sm:inline-flex"
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => onNavigate(Page.SIGNUP)}
            className="os-btn os-btn-primary os-btn-sm"
          >
            Start project
          </button>
        </div>
      </div>
    </header>
  );
};

export const PublicFooter: React.FC<{ onNavigate: Navigate }> = ({ onNavigate }) => (
  <footer className="os-footer">
    <div className="os-container os-footer-inner">
      <div className="flex items-center gap-3">
        <Brand onNavigate={onNavigate} />
      </div>
      <nav className="os-footer-links" aria-label="Footer navigation">
        <button type="button" className="os-nav-link" onClick={() => onNavigate(Page.FEATURES)}>
          Features
        </button>
        <button type="button" className="os-nav-link" onClick={() => onNavigate(Page.HOW_IT_WORKS)}>
          How it works
        </button>
        <button type="button" className="os-nav-link" onClick={() => onNavigate(Page.DOCS)}>
          Docs
        </button>
        <a
          className="os-nav-link"
          href="https://github.com/aaronjames18005/OpsScale-AI"
          target="_blank"
          rel="noreferrer noopener"
        >
          Source
        </a>
      </nav>
      <span className="os-footer-note">© 2026 OpsScale AI</span>
    </div>
  </footer>
);

export const PublicFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="os-shell flex min-h-dvh flex-col">
    <a href="#main" className="os-skip-link">
      Skip to content
    </a>
    <div role="note" className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-center text-xs leading-relaxed text-amber-100">
      Prototype preview: dashboard figures are illustrative. AWS discovery, live telemetry, CI/CD execution and infrastructure actions are not connected.
    </div>
    {children}
  </div>
);
