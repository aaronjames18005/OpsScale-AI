import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  CloudCog,
  GitBranch,
  GitPullRequest,
  RotateCcw,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { Page } from '../types';
import { PublicFooter, PublicFrame, PublicNav } from './PublicLayout';

type HeroFeature = {
  icon: LucideIcon;
  title: string;
  description: string;
  className?: string;
};

const FeatureCard: React.FC<HeroFeature> = ({ icon: Icon, title, description, className = '' }) => (
  <article className={`os-feature-card ${className}`}>
    <div className="os-feature-icon" aria-hidden="true">
      <Icon className="h-4 w-4" />
    </div>
    <h3 className="os-card-title">{title}</h3>
    <p className="mt-3 text-sm leading-relaxed text-[#a3a79c]">{description}</p>
  </article>
);

interface LandingPageProps {
  onNavigate: (page: Page) => void;
  onGetStarted: () => void;
  onViewDemo: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onNavigate, onGetStarted, onViewDemo }) => {
  const [loading, setLoading] = useState(false);

  const handleDemo = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onViewDemo();
    }, 600);
  };

  const features: HeroFeature[] = [
    {
      icon: GitBranch,
      title: 'Build from the repo',
      description:
        'Connect a repository and OpsScale proposes the container build and deploy steps. You approve them before anything ships.',
      className: 'md:col-span-2',
    },
    {
      icon: Sparkles,
      title: 'Scaling Advisor',
      description:
        'Reads seven days of CPU, memory, and p95 latency data before suggesting instance limits and rightsizing changes.',
    },
    {
      icon: CloudCog,
      title: 'One control plane',
      description:
        'AWS, GCP, and Azure deployments stay in the same project view, with the same pipeline and alert model.',
    },
    {
      icon: Activity,
      title: 'Metrics that matter',
      description:
        'Follow p95 latency, error rate, restarts, and cost per environment without stitching together three dashboards.',
    },
    {
      icon: RotateCcw,
      title: 'Rollback on bad signals',
      description:
        'Failed health checks stop the release and restore the last known-good image automatically.',
    },
  ];

  return (
    <PublicFrame>
      <PublicNav currentPage={Page.LANDING} onNavigate={onNavigate} />
      <main id="main" className="flex-1">
        <section className="os-container grid items-center gap-14 pb-24 pt-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:pt-24">
          <div>
            <div className="os-eyebrow">Deployment infrastructure / built for small teams</div>
            <h1 className="os-display mt-7">
              Push code.
              <br />
              <span className="text-[#a3a79c]">We&apos;ll handle the deploy.</span>
            </h1>
            <p className="os-body-copy mt-7 text-lg">
              A portfolio prototype for secure infrastructure intelligence. It now includes API-backed accounts and
              persistent project settings; AWS discovery, live telemetry, and deployment execution are planned next.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <button type="button" className="os-btn os-btn-primary" onClick={onGetStarted}>
                Create project
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                className="os-btn os-btn-secondary"
                onClick={handleDemo}
                disabled={loading}
              >
                {loading ? 'Loading demo…' : 'Open live demo'}
              </button>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#2b302a] pt-6">
              <span className="os-stat-label">Roadmap</span>
              <span className="os-mono text-[#a3a79c]">AWS read-only discovery</span>
              <span className="os-mono text-[#a3a79c]">GitHub Actions ingestion</span>
            </div>
          </div>

          <div className="os-panel os-terminal" aria-label="OpsScale deployment overview preview">
            <div className="os-terminal-head">
              <span className="os-mono text-[#a3a79c]">checkout-api / production</span>
              <span className="os-status">
                <span className="os-status-dot" aria-hidden="true" />
                sample data
              </span>
            </div>
            <div className="os-terminal-body">
              <div className="os-metric-grid">
                <div className="os-metric">
                  <div className="os-stat-label">p95 latency</div>
                  <div className="os-stat-value mt-2">142 ms</div>
                  <div className="mt-1 text-xs text-[#737a70]">down 18% this week</div>
                </div>
                <div className="os-metric">
                  <div className="os-stat-label">Health checks</div>
                  <div className="os-stat-value mt-2">3 / 3</div>
                  <div className="mt-1 text-xs text-[#737a70]">last run 4m ago</div>
                </div>
                <div className="os-metric">
                  <div className="os-stat-label">Headroom</div>
                  <div className="os-stat-value mt-2">31%</div>
                  <div className="mt-1 text-xs text-[#737a70]">within target range</div>
                </div>
              </div>
              <div className="os-log">
                <div className="os-log-line">
                  <span>14:22:08</span>
                  <span>build checkout-api:8f41c2 finished in 2m 14s</span>
                </div>
                <div className="os-log-line">
                  <span>14:24:31</span>
                  <span>canary received 10% traffic · error rate 0.02%</span>
                </div>
                <div className="os-log-line">
                  <span>14:29:02</span>
                  <span>rollout complete · previous release retained</span>
                </div>
              </div>
              <div className="os-recommendation">
                <span className="os-recommendation-mark" aria-hidden="true">AI</span>
                <div>
                  <div className="os-stat-label">Scaling Advisor</div>
                  <p className="mt-1 text-sm leading-relaxed text-[#d7dccf]">
                    Move <span className="os-inline-code">c6i.large</span> to{' '}
                    <span className="os-inline-code">c6i.xlarge</span> during the 18:00 traffic window.
                    Estimated cost: <span className="text-[#c2d98a]">+$12 / month</span>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-[#2b302a] py-24">
          <div className="os-container">
            <div className="grid gap-8 md:grid-cols-[1.2fr_0.8fr] md:items-end">
              <div>
                <div className="os-eyebrow">Platform</div>
                <h2 className="os-section-title mt-5">
                  The deployment path, without the yak shaving.
                </h2>
              </div>
              <p className="os-body-copy">
                OpsScale handles the repetitive setup, then shows you exactly what changed and why.
                Every recommendation stays editable.
              </p>
            </div>
            <div className="mt-14 grid gap-4 md:grid-cols-3">
              {features.map((feature) => (
                <FeatureCard key={feature.title} {...feature} />
              ))}
            </div>
          </div>
        </section>

        <section className="os-container border-t border-[#2b302a] py-24">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <div className="os-eyebrow">Workflow</div>
              <h2 className="os-section-title mt-5">From repo to production in minutes.</h2>
              <p className="os-body-copy mt-5">
                Three steps, with guardrails you can inspect before each release goes live.
              </p>
              <button
                type="button"
                className="os-btn os-btn-quiet mt-6"
                onClick={() => onNavigate(Page.HOW_IT_WORKS)}
              >
                Read the full walkthrough
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <div>
              {[
                {
                  title: 'Connect the repository',
                  body: 'Authorize the repo, pick a branch, and let OpsScale detect the runtime and build steps.',
                },
                {
                  title: 'Set the guardrails',
                  body: 'Choose health checks, traffic split, and the latency or error thresholds that stop a rollout.',
                },
                {
                  title: 'Deploy and tune',
                  body: 'Watch the release, then apply or ignore the sizing changes suggested by the Advisor.',
                },
              ].map((step, index) => (
                <div className="os-step-row" key={step.title}>
                  <span className="os-step-number">0{index + 1}</span>
                  <div>
                    <h3 className="os-card-title">{step.title}</h3>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#a3a79c]">{step.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="os-container pb-24">
          <div className="os-callout flex flex-col gap-7 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="os-eyebrow">Ready when you are</div>
              <h2 className="os-section-title mt-5 max-w-xl">
                Put your next release on a calmer path.
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" className="os-btn os-btn-primary" onClick={onGetStarted}>
                Create project
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                className="os-btn os-btn-secondary"
                onClick={() => onNavigate(Page.DOCS)}
              >
                Read docs
              </button>
            </div>
          </div>
        </section>
      </main>
      <PublicFooter onNavigate={onNavigate} />
    </PublicFrame>
  );
};

export { LandingPage };
export default LandingPage;
