import React, { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowRight, Check, Copy, Search } from 'lucide-react';
import { Page } from '../types';
import { PublicFooter, PublicFrame, PublicNav } from './PublicLayout';

type SectionId = 'quickstart' | 'repository' | 'pipeline' | 'scaling' | 'monitoring' | 'security' | 'cli';

const docsContent: Record<SectionId, { title: string; content: string }> = {
  quickstart: {
    title: 'Quickstart',
    content: `# Quickstart

Create a project, connect a repository, and review the generated pipeline before it runs.

## 1. Create a project

Create a project from the dashboard. Give it a name that matches the service, then choose the cloud and region where it should run.

\`\`\`bash
opsscale projects create checkout-api --region us-east-1
\`\`\`

## 2. Connect a repository

Authorize your Git provider and select a repository. OpsScale reads the branch, detects the runtime, and drafts a container build.

## 3. Review the pipeline

The generated pipeline has three stages: build, test, and deploy. Open the file and adjust it before the first release.

\`\`\`yaml
stages:
  - build
  - test
  - deploy:
      strategy: blue-green
      canary: 10%
\`\`\`

## 4. Deploy

Push to the connected branch or use the deploy button. A failed health check stops the rollout and keeps the previous release in place.`,
  },
  repository: {
    title: 'Repository setup',
    content: `# Repository setup

OpsScale reads your repository to propose a build. It does not push commits back to your repository.

## Supported providers

- GitHub
- GitLab
- Bitbucket

## Branch rules

A production project listens to one protected branch. Preview projects can listen to feature branches.

## Runtime detection

OpsScale checks for \`package.json\`, \`requirements.txt\`, \`go.mod\`, \`Cargo.toml\`, or an existing \`Dockerfile\`. Edit the detected settings when your service needs a custom command.`,
  },
  pipeline: {
    title: 'Pipelines',
    content: `# Pipelines

A pipeline is the sequence of steps that turns a commit into a running service. OpsScale drafts it from the repository and stores the result with the project.

## Stages

| Stage | What it does | Failure behavior |
| --- | --- | --- |
| Build | Creates the container image | Stops the pipeline |
| Test | Runs the configured test command | Stops the pipeline |
| Deploy | Moves traffic to the new image | Restores the previous image |

## Environment variables

Add variables in project settings. Production values are encrypted at rest and never printed in build logs.

## Manual approval

Turn on manual approval for protected environments. The pipeline pauses after tests until someone approves the release.`,
  },
  scaling: {
    title: 'Scaling Advisor',
    content: `# Scaling Advisor

The Advisor compares recent traffic with current instance limits. It suggests changes only when the data supports them.

## Inputs

- CPU and memory utilization over the last seven days
- p95 latency by hour
- Request volume by hour
- Current instance type and count

## Reviewing a suggestion

Each suggestion shows the signal, the proposed change, and the expected cost difference. Apply it immediately or schedule it for the next deployment.

\`\`\`text
signal: p95 above 180ms between 14:00 and 14:30 UTC
change: 2 replicas -> 3 replicas
cost: +$9 / month
\`\`\`

## Guardrails

Set a maximum monthly cost so the Advisor never suggests a change above your budget.`,
  },
  monitoring: {
    title: 'Monitoring',
    content: `# Monitoring

Every project has a service view with latency, errors, restarts, and cost.

## Key metrics

- p95 latency
- Error rate
- Container restarts
- CPU and memory utilization
- Estimated monthly cost

## Alerts

Create an alert when a metric crosses a threshold for a chosen window. Alerts can be sent to email or Slack.

\`\`\`yaml
alert: high-error-rate
condition: error_rate > 0.01 for 5m
channel: #ops-alerts
\`\`\`

## Logs

Recent build and runtime logs stay with the pipeline run. Use the commit SHA to match a log to a release.`,
  },
  security: {
    title: 'Security',
    content: `# Security

OpsScale separates deployment credentials from application settings and limits who can view them.

## Access roles

- Owner: manages billing and credentials
- Deployer: starts and rolls back releases
- Viewer: reads logs and metrics

## Image scanning

Dependencies and container images are scanned before release. High-severity findings block the deploy until they are reviewed.

## Secret handling

Secrets are encrypted at rest and exposed only to the build or runtime that needs them. Rotating a secret keeps the old value available until the next successful deploy.`,
  },
  cli: {
    title: 'CLI reference',
    content: `# CLI reference

The CLI covers the same actions as the dashboard. Use it for local scripts and CI jobs.

## Projects

\`\`\`bash
opsscale projects list
opsscale projects create checkout-api --region us-east-1
opsscale projects view checkout-api
\`\`\`

## Deployments

\`\`\`bash
opsscale deploy checkout-api --branch main
opsscale deployments list checkout-api
opsscale rollback checkout-api
\`\`\`

## Advisories

\`\`\`bash
opsscale advise checkout-api
opsscale advise apply checkout-api --max-cost 250
\`\`\`

## Output

Add \`--json\` to any command to get machine-readable output.`,
  },
};

const groups: Array<{ title: string; ids: SectionId[] }> = [
  { title: 'Get started', ids: ['quickstart', 'repository'] },
  { title: 'Operations', ids: ['pipeline', 'scaling', 'monitoring'] },
  { title: 'Reference', ids: ['security', 'cli'] },
];

const CodeBlock: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [copied, setCopied] = useState(false);
  const code = String(children ?? '').replace(/\n$/, '');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="os-code-block">
      <button
        type="button"
        className="os-code-copy"
        onClick={copy}
        aria-label={copied ? 'Copied' : 'Copy code'}
      >
        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      </button>
      <div className="os-code-content">{code}</div>
    </div>
  );
};

interface DocsPageProps {
  onNavigate: (page: Page) => void;
}

const DocsPage: React.FC<DocsPageProps> = ({ onNavigate }) => {
  const [activeSection, setActiveSection] = useState<SectionId>('quickstart');
  const [search, setSearch] = useState('');

  const filteredGroups = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return groups;

    return groups
      .map((group) => ({
        ...group,
        ids: group.ids.filter((id) => {
          const section = docsContent[id];
          return (
            section.title.toLowerCase().includes(query) ||
            section.content.toLowerCase().includes(query)
          );
        }),
      }))
      .filter((group) => group.ids.length > 0);
  }, [search]);

  const active = docsContent[activeSection];

  return (
    <PublicFrame>
      <PublicNav currentPage={Page.DOCS} onNavigate={onNavigate} />
      <main id="main" className="flex-1">
        <div className="os-container grid lg:grid-cols-[260px_1fr]">
          <aside className="os-docs-sidebar border-b border-[#2b302a] py-10 pr-0 lg:sticky lg:top-[76px] lg:h-[calc(100dvh-76px)] lg:overflow-y-auto lg:border-b-0 lg:py-12">
            <div className="mb-8">
              <label className="relative block">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737a70]" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search docs"
                  className="os-input pl-9"
                  aria-label="Search documentation"
                />
              </label>
            </div>
            {filteredGroups.length === 0 ? (
              <p className="text-sm text-[#737a70]">No sections match that search.</p>
            ) : (
              <div className="space-y-8">
                {filteredGroups.map((group) => (
                  <div key={group.title}>
                    <div className="os-docs-group-title">{group.title}</div>
                    <div className="grid gap-1">
                      {group.ids.map((id) => (
                        <button
                          key={id}
                          type="button"
                          className="os-docs-link"
                          aria-current={activeSection === id ? 'page' : undefined}
                          onClick={() => setActiveSection(id)}
                        >
                          {docsContent[id].title}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </aside>

          <div className="min-w-0 py-12 lg:border-l-0 lg:px-12 lg:py-16">
            <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-[#2b302a] pb-6">
              <span className="os-stat-label">Documentation / {active.title}</span>
              <span className="os-footer-note">Reviewed November 2026</span>
            </div>
            <article className="os-markdown">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code: ({ className, children: codeChildren }) =>
                    className ? (
                      <CodeBlock>{codeChildren}</CodeBlock>
                    ) : (
                      <code className="os-inline-code">{codeChildren}</code>
                    ),
                  pre: ({ children }) => <>{children}</>,
                  table: ({ children }) => (
                    <div className="my-6 overflow-x-auto rounded-lg border border-[#2b302a]">
                      <table className="w-full min-w-[520px] border-collapse text-sm">{children}</table>
                    </div>
                  ),
                  th: ({ children }) => (
                    <th className="border-b border-[#2b302a] px-4 py-3 text-left text-[#f2f0e7]">
                      {children}
                    </th>
                  ),
                  td: ({ children }) => (
                    <td className="border-b border-[#2b302a] px-4 py-3 align-top">{children}</td>
                  ),
                }}
              >
                {active.content}
              </ReactMarkdown>
            </article>
            <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[#2b302a] pt-8">
              <span className="os-footer-note">Need another topic? Check the repository README.</span>
              <a
                className="os-btn os-btn-secondary os-btn-sm"
                href="https://github.com/aaronjames18005/OpsScale-AI"
                target="_blank"
                rel="noreferrer noopener"
              >
                Open source
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </main>
      <PublicFooter onNavigate={onNavigate} />
    </PublicFrame>
  );
};

export { DocsPage };
export default DocsPage;
