import React from 'react';
import {
  Activity,
  ArrowRight,
  GitBranch,
  Rocket,
  Server,
  SlidersHorizontal,
  type LucideIcon,
} from 'lucide-react';
import { Page } from '../types';
import { PublicFooter, PublicFrame, PublicNav } from './PublicLayout';

interface HowItWorksPageProps {
  onNavigate: (page: Page) => void;
}

type WorkflowStep = {
  icon: LucideIcon;
  title: string;
  body: string;
  detail: string;
};

const steps: WorkflowStep[] = [
  {
    icon: GitBranch,
    title: 'Connect a repository',
    body: 'Authorize the repo, choose a branch, and let OpsScale detect the runtime and propose a container build.',
    detail: 'github.com/acme/checkout-api · branch main',
  },
  {
    icon: SlidersHorizontal,
    title: 'Set the guardrails',
    body: 'Pick a health check, traffic split, and the error-rate or latency threshold that should stop a rollout.',
    detail: 'health: /healthz · canary: 10% · stop at 1% errors',
  },
  {
    icon: Rocket,
    title: 'Deploy with a stop switch',
    body: 'The build runs, the canary receives a small slice of traffic, and a failed check restores the previous image.',
    detail: 'pipeline #1842 · previous release retained',
  },
  {
    icon: Activity,
    title: 'Watch and adjust',
    body: 'Review latency, error rate, and cost signals. Apply Advisor changes when the numbers support them.',
    detail: 'p95 142 ms · errors 0.02% · headroom 31%',
  },
];

export const HowItWorksPage: React.FC<HowItWorksPageProps> = ({ onNavigate }) => (
  <PublicFrame>
    <PublicNav currentPage={Page.HOW_IT_WORKS} onNavigate={onNavigate} />
    <main id="main" className="flex-1">
      <section className="os-container pb-20 pt-16 lg:pt-24">
        <div className="os-eyebrow">Workflow</div>
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <h1 className="os-display">From repo to production in minutes.</h1>
          <p className="os-body-copy pb-2">
            Four steps, with guardrails you can inspect before each release goes live. Nothing changes
            until you approve it.
          </p>
        </div>
      </section>

      <section className="border-y border-[#2b302a]">
        <div className="os-container grid gap-12 py-20 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="os-feature-icon" aria-hidden="true">
              <Server className="h-4 w-4" />
            </div>
            <h2 className="os-section-title mt-6">A release you can inspect.</h2>
            <p className="os-body-copy mt-5">
              Each step produces an artifact you can read: a proposed Dockerfile, a pipeline file,
              a health check, and a metric-backed recommendation.
            </p>
            <button
              type="button"
              className="os-btn os-btn-quiet mt-6"
              onClick={() => onNavigate(Page.DOCS)}
            >
              Open the docs
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div>
            {steps.map((step, index) => (
              <article className="grid gap-5 border-t border-[#2b302a] py-9 sm:grid-cols-[auto_1fr]" key={step.title}>
                <div className="flex items-start gap-4">
                  <span className="os-step-number">0{index + 1}</span>
                  <span className="os-feature-icon mb-0 sm:hidden" aria-hidden="true">
                    <step.icon className="h-4 w-4" />
                  </span>
                </div>
                <div>
                  <div className="hidden sm:block">
                    <div className="os-feature-icon mb-4" aria-hidden="true">
                      <step.icon className="h-4 w-4" />
                    </div>
                  </div>
                  <h3 className="os-card-title">{step.title}</h3>
                  <p className="os-body-copy mt-3">{step.body}</p>
                  <div className="os-panel-flat mt-5 px-4 py-3">
                    <span className="os-mono text-[#a3a79c]">{step.detail}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="os-container py-20">
        <div className="os-callout flex flex-col gap-7 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="os-eyebrow">Start small</div>
            <h2 className="os-section-title mt-5 max-w-xl">
              Connect one service and watch the first release.
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="os-btn os-btn-primary"
              onClick={() => onNavigate(Page.SIGNUP)}
            >
              Create project
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="os-btn os-btn-secondary"
              onClick={() => onNavigate(Page.FEATURES)}
            >
              Review features
            </button>
          </div>
        </div>
      </section>
    </main>
    <PublicFooter onNavigate={onNavigate} />
  </PublicFrame>
);
