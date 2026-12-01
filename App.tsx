
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Monitoring } from './components/Monitoring';
import { PipelineView } from './components/PipelineView';
import { AIAdvisor } from './components/AIAdvisor';
import { ScriptGenerator } from './components/ScriptGenerator';
import { LoginScreen } from './components/LoginScreen';
import { SignUpScreen } from './components/SignUpScreen';
import { ForgotPasswordScreen } from './components/ForgotPasswordScreen';
import { LandingPage } from './components/LandingPage';
import { ProjectSelection } from './components/ProjectSelection';
import { Settings } from './components/Settings';
import { FeaturesPage } from './components/FeaturesPage';
import { HowItWorksPage } from './components/HowItWorksPage';
import { DocsPage } from './components/DocsPage';
import { AppView, User, Project, Page } from './types';
import { projectService, authService } from './services/api';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.LANDING);
  const [user, setUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [isLoadingProjects, setIsLoadingProjects] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [isRestoringSession, setIsRestoringSession] = useState(true);

  useEffect(() => {
    authService.me().then(({ user: restored }) => {
      setUser(restored);
      setCurrentPage(Page.APP);
    }).catch(() => {}).finally(() => setIsRestoringSession(false));
  }, []);

  // Fetch projects whenever user changes (logs in)
  useEffect(() => {
    if (user) {
      loadProjects();
    } else {
      setProjects([]);
    }
  }, [user]);

  const loadProjects = async () => {
    if (!user) return;
    setIsLoadingProjects(true);
    try {
      const userProjects = await projectService.getByUser(user.id);
      setProjects(userProjects);
    } catch (e) {
      console.error("Failed to load projects", e);
    } finally {
      setIsLoadingProjects(false);
    }
  };

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    setCurrentPage(Page.APP);
  };

  const handleLogout = () => {
    void authService.logout().catch(() => {});
    setUser(null);
    setSelectedProject(null);
    setDeleteTargetId(null);
    setCurrentPage(Page.LANDING);
  };
  
  const handleViewDemo = async () => {
    try {
       const { user } = await authService.loginAsDemo();
       handleLogin(user);
    } catch (e) {
       console.error("Demo login failed", e);
    }
  };

  const handleUpdateProject = async (updatedProject: Project) => {
    const saved = await projectService.update(updatedProject);
    setProjects(current => current.map(p => p.id === saved.id ? saved : p));
    setSelectedProject(saved);
  };
  
  const handleDeleteProject = (projectId: string) => {
    setDeleteTargetId(projectId);
  };

  const confirmDeleteProject = async () => {
    if (!deleteTargetId) return;
    try {
      await projectService.delete(deleteTargetId);
      setProjects(current => current.filter(p => p.id !== deleteTargetId));
      setSelectedProject(null);
      setDeleteTargetId(null);
    } catch (error) { console.error('Project deletion failed', error); }
  };

  const renderAppView = () => {
    if (!selectedProject) return null;

    switch (currentView) {
      case AppView.DASHBOARD:
        return <Dashboard project={selectedProject} onUpdateProject={handleUpdateProject} />;
      case AppView.MONITORING:
        return <Monitoring />;
      case AppView.PIPELINE:
        return <PipelineView 
          project={selectedProject} 
          onUpdateProject={handleUpdateProject} 
          onDeleteProject={handleDeleteProject} 
        />;
      case AppView.ADVISOR:
        return <AIAdvisor project={selectedProject} />;
      case AppView.GENERATOR:
        return <ScriptGenerator />;
      case AppView.SETTINGS:
        return <Settings project={selectedProject} onUpdateProject={handleUpdateProject} onDeleteProject={handleDeleteProject} />;
      default:
        return <Dashboard project={selectedProject} onUpdateProject={handleUpdateProject} />;
    }
  };

  if (isRestoringSession) return <div className="os-auth-shell">Checking session…</div>;

  // Router Logic
  switch (currentPage) {
    case Page.LANDING:
      return <LandingPage onNavigate={setCurrentPage} onGetStarted={() => setCurrentPage(Page.SIGNUP)} onViewDemo={handleViewDemo} />;
    case Page.FEATURES:
      return <FeaturesPage onNavigate={setCurrentPage} />;
    case Page.HOW_IT_WORKS:
      return <HowItWorksPage onNavigate={setCurrentPage} />;
    case Page.DOCS:
      return <DocsPage onNavigate={setCurrentPage} />;
    case Page.LOGIN:
      return <LoginScreen onLogin={handleLogin} onNavigate={setCurrentPage} />;
    case Page.SIGNUP:
      return <SignUpScreen onLogin={handleLogin} onNavigate={setCurrentPage} />;
    case Page.FORGOT_PASSWORD:
      return <ForgotPasswordScreen onNavigate={setCurrentPage} />;
    case Page.APP:
      if (user) {
        if (!selectedProject) {
          return (
            <ProjectSelection 
              user={user} 
              projects={projects} 
              onSelectProject={setSelectedProject} 
              onLogout={handleLogout}
              refreshProjects={loadProjects}
            />
          );
        }

        return (
          <div className="os-shell flex h-dvh font-sans text-[#f2f0e7] selection:bg-[#c2d98a]/20">
            <Sidebar 
              currentView={currentView} 
              setCurrentView={setCurrentView} 
              project={selectedProject}
              onSwitchProject={() => setSelectedProject(null)}
              onLogout={handleLogout}
            />
            <main className="relative flex flex-1 flex-col overflow-hidden">
              <div className="flex-1 overflow-hidden">
                {renderAppView()}
              </div>
            </main>
            {deleteTargetId && (
              <div
                className="os-modal-backdrop"
                onMouseDown={event => {
                  if (event.target === event.currentTarget) setDeleteTargetId(null);
                }}
              >
                <div className="os-modal" role="dialog" aria-modal="true" aria-labelledby="delete-project-title">
                  <div className="os-modal-header">
                    <h2 id="delete-project-title" className="os-modal-title">Delete project</h2>
                    <button
                      type="button"
                      className="os-btn os-btn-sm os-btn-quiet"
                      onClick={() => setDeleteTargetId(null)}
                      aria-label="Close dialog"
                    >
                      Close
                    </button>
                  </div>
                  <div className="os-modal-body">
                    Delete <strong>{projects.find(p => p.id === deleteTargetId)?.name ?? 'this project'}</strong> and its stored configuration? This cannot be undone.
                  </div>
                  <div className="os-modal-actions">
                    <button
                      type="button"
                      className="os-btn os-btn-sm os-btn-secondary"
                      onClick={() => setDeleteTargetId(null)}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="os-btn os-btn-sm os-modal-danger"
                      onClick={confirmDeleteProject}
                    >
                      Delete project
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      }
      // Fallthrough if no user but page is APP
      return <LandingPage onNavigate={setCurrentPage} onGetStarted={() => setCurrentPage(Page.SIGNUP)} onViewDemo={handleViewDemo} />;
    default:
      return <LandingPage onNavigate={setCurrentPage} onGetStarted={() => setCurrentPage(Page.SIGNUP)} onViewDemo={handleViewDemo} />;
  }
};

export default App;
