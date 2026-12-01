import React from 'react';
import {
  Activity,
  ArrowRight,
  Bot,
  Cloud,
  GitBranch,
  GitPullRequest,
  Lock,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { Page } from '../types';
import { PublicFooter, PublicFrame, PublicNav } from './PublicLayout';

interface FeaturesPageProps {
  onNavigate: (page: Page) => void;
}

const AdvisorPanel: React.FC = () => (
  <div className="os-panel os-terminal" aria-label="Scaling Advisor recommendation log">
    <div className="os-terminal-head">
      <span className="os-mono text-[#a3a79c]">advisor / checkout-api</span>
      <span className="os-status">
        <span className="os-status-dot" aria-hidden="true" />
        reviewed
      </span>
    </div>
    <div className="os-terminal-body">
      <div className="os-log">
        <div className="os-log-line">
          <span>00.00</span>
          <span>Loading 7d metrics from us-east-1</span>
        </div>
        <div className="os-log-line">
          <span>00.04</span>
          <span>p95 latency crosses 180 ms at 14:00 UTC</span>
        </div>
        <div className="os-log-line">
          <span>00.07</span>
          <span>CPU stays at 41% during the same window</span>
        </div>
      </div>
      <div className="os-recommendation">
        <span className="os-recommendation-mark" aria-hidden="true">AI</span>
        <div>
          <div className="os-stat-label">Recommendation</div>
          <p className="mt-1 text-sm leading-relaxed text-[#d7dccf]">
            Add one replica between 13:45 and 14:30 UTC. Keep the current instance type.
            Projected change: <span className="text-[#c2d98a]">+$9 / month</span>.
          </p>
        </div>
      </div>
    </div>
  </div>
);

const PipelinePanel: React.FC = () => (
  <div className="os-panel p-6" aria-label="Deployment pipeline stages">
    <div className="flex items-center justify-between border-b border-[#2b302a] pb-4">
      <span className="os-mono text-[#a3a79c]">pipeline #1842</span>
      <span className="os-status">
        <span className="os-status-dot" aria-hidden="true" />
        canary
      </span>
    </div>
    <div className="mt-5 grid gap-3">
      {[
        { label: 'Build', detail: '2m 14s', state: 'passed' },
        { label: 'Test', detail: '45s', state: 'passed' },
        { label: 'Canary', detail: '10% traffic', state: 'running' },
      ].map((stage) => (
        <div className="os-panel-flat flex items-center justify-between px-4 py-3" key={stage.label}>
          <span className="flex items-center gap-3 text-sm font-medium">
            <span
              className={`h-2 w-2 rounded-full ${stage.state === 'running' ? 'bg-[#c2d98a]' : 'bg-[#737a70]'}`}
              aria-hidden="true"
            />
            {stage.label}
          </span>
          <span className="os-mono text-[#a3a79c]">{stage.detail}</span>
        </div>
      ))}
    </div>
  </div>
);

export const FeaturesPage: React.FC<FeaturesPageProps> = ({ onNavigate }) => (
  <PublicFrame>
    <PublicNav currentPage={Page.FEATURES} onNavigate={onNavigate} />
    <main id="main" className="flex-1">
      <section className="os-container pb-20 pt-16 lg:pt-24">
        <div className="os-eyebrow">Platform capabilities</div>
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <h1 className="os-display">Infrastructure automation that shows its work.</h1>
          <p className="os-body-copy pb-2">
            Every recommendation comes with the metrics behind it. Pipelines, alerts, and rollbacks
            stay in one place, so you can act without switching tools.
          </p>
        </div>
      </section>

      <section className="border-y border-[#2b302a] py-20">
        <div className="os-container grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <div className="os-feature-icon" aria-hidden="true">
              <Bot className="h-4 w-4" />
            </div>
            <h2 className="os-section-title mt-6">Scaling Advisor</h2>
            <p className="os-body-copy mt-5">
              The Advisor reviews CPU, memory, and request latency trends, then suggests instance
              sizes and threshold changes. You see the numbers and approve the change.
            </p>
            <ul className="os-list mt-7">
              <li>Seven-day baseline with peak-window breakdowns</li>
              <li>Cost and performance impact on every suggestion</li>
              <li>One-click apply, or keep your current configuration</li>
            </ul>
          </div>
          <AdvisorPanel />
        </div>
      </section>

      <section className="py-20">
        <div className="os-container grid gap-12 lg:grid-cols-2 lg:items-center">
          <div className="order-2 lg:order-1">
            <PipelinePanel />
          </div>
          <div className="order-1 lg:order-2">
            <div className="os-feature-icon" aria-hidden="true">
              <GitBranch className="h-4 w-4" />
            </div>
            <h2 className="os-section-title mt-6">Generated pipelines</h2>
            <p className="os-body-copy mt-5">
              Connect a repo and OpsScale drafts the build, test, and deploy stages. Edit the
              generated file when your service needs something specific.
            </p>
            <ul className="os-list mt-7">
              <li>Runtime detection for Node, Python, Go, and containers</li>
              <li>Blue/green releases with traffic limits and health checks</li>
              <li>Previous image retained for fast rollback</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="border-t border-[#2b302a] py-20">
        <div className="os-container">
          <div className="os-eyebrow">Built into every project</div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Cloud,
                title: 'Multi-cloud targets',
                body: 'Deploy to AWS, GCP, or Azure from the same project view. Each target keeps its own credentials and regions.',
              },
              {
                icon: ShieldCheck,
                title: 'Pre-deploy checks',
                body: 'Dependency and image scans run before release, with findings attached to the pipeline run.',
              },
              {
                icon: Lock,
                title: 'Scoped access',
                body: 'Keep production credentials separate from preview environments and rotate them from one place.',
              },
              {
                icon: Activity,
                title: 'Service signals',
                body: 'Track p95 latency, error rate, restarts, and cost per environment without another dashboard.',
              },
              {
                icon: GitPullRequest,
                title: 'Release history',
                body: 'Every deploy records the commit, image, and advisor decisions that led to it.',
              },
              {
                icon: RotateCcw,
                title: 'Fast rollback',
                body: 'Stop traffic on failed health checks and return to the last stable release in seconds.',
              },
            ].map((item) => (
              <article className="os-feature-card" key={item.title}>
                <div className="os-feature-icon" aria-hidden="true">
                  <item.icon className="h-4 w-4" />
                </div>
                <h3 className="os-card-title">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#a3a79c]">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="os-container pb-24">
        <div className="os-callout flex flex-col gap-7 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="os-eyebrow">Next step</div>
            <h2 className="os-section-title mt-5">See the whole release path.</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="os-btn os-btn-primary"
              onClick={() => onNavigate(Page.HOW_IT_WORKS)}
            >
              How it works
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="os-btn os-btn-secondary"
              onClick={() => onNavigate(Page.SIGNUP)}
            >
              Create project
            </button>
          </div>
        </div>
      </section>
    </main>
    <PublicFooter onNavigate={onNavigate} />
  </PublicFrame>
);
