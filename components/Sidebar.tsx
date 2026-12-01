import React from 'react';
import { LayoutDashboard, Activity, GitMerge, Bot, FileCode, Server, Settings, LogOut, ChevronLeft } from 'lucide-react';
import { AppView, Project } from '../types';

interface SidebarProps {
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  project: Project;
  onSwitchProject: () => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, setCurrentView, project, onSwitchProject, onLogout }) => {
  const navItems = [
    { view: AppView.DASHBOARD, icon: LayoutDashboard, label: 'Overview' },
    { view: AppView.MONITORING, icon: Activity, label: 'Monitoring' },
    { view: AppView.PIPELINE, icon: GitMerge, label: 'CI/CD Pipeline' },
    { view: AppView.ADVISOR, icon: Bot, label: 'AI Advisor' },
    { view: AppView.GENERATOR, icon: FileCode, label: 'Script Gen' },
    { view: AppView.SETTINGS, icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="sticky top-0 flex h-dvh w-64 flex-col border-r border-[#2b302a] bg-[#0b0d0b]">
      <div className="flex items-center gap-3 p-6">
        <span className="os-brand-mark" aria-hidden="true">OS</span>
        <span>
          <span className="os-brand-name">OpsScale AI</span>
          <span className="os-brand-sub">Control plane</span>
        </span>
      </div>

      <div className="px-4 pb-2">
        <div className="os-panel-flat p-3">
          <div className="flex items-start justify-between">
            <div className="min-w-0">
              <p className="os-stat-label">Current project</p>
              <h3 className="mt-1 truncate text-sm font-semibold text-[#f2f0e7]">{project.name}</h3>
              <div className="mt-2 flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    project.status === 'healthy'
                      ? 'bg-[#c2d98a]'
                      : project.status === 'warning'
                        ? 'bg-[#d8b46a]'
                        : 'bg-[#d2796c]'
                  }`}
                />
                <span className="os-mono text-[#a3a79c]">{project.region}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onSwitchProject}
              className="rounded p-1 text-[#a3a79c] hover:bg-[#1a1e19] hover:text-[#f2f0e7]"
              title="Switch project"
              aria-label="Switch project"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-4 py-4">
        {navItems.map((item) => {
          const active = currentView === item.view;
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => setCurrentView(item.view)}
              className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                active
                  ? 'bg-[rgba(194,217,138,0.12)] text-[#c2d98a]'
                  : 'text-[#a3a79c] hover:bg-[#141714] hover:text-[#f2f0e7]'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              <item.icon className={`h-4 w-4 ${active ? 'text-[#c2d98a]' : 'text-[#737a70]'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="space-y-4 border-t border-[#2b302a] p-4">
        <div className="os-panel-flat p-3">
          <p className="os-stat-label">Cloud status</p>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-sm font-medium text-[#d7dccf]">{project.cloudProvider}</span>
            <span className="os-status os-status-muted">
              <span className="os-status-dot" aria-hidden="true" />
              not connected
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-lg p-2 text-sm text-[#a3a79c] hover:bg-[rgba(210,121,108,0.08)] hover:text-[#d2796c]"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );
};
