import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import DevBanner from './components/DevBanner';
import DashboardPage from './pages/DashboardPage';
import MockSurveyPage from './pages/MockSurveyPage';
import IntegrationGuidePage from './pages/IntegrationGuidePage';
import { getAppSettings } from './services/mockSurveyStorage';
import { DEFAULT_DEV_API_URL } from './utils/constants';

export default function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [settings, setSettings] = useState(getAppSettings());

  // Listen to browser popstate (back/forward)
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Keep settings in sync when they are saved from the dashboard
  useEffect(() => {
    const handleSettingsChanged = (event) => {
      setSettings(event?.detail || getAppSettings());
    };
    window.addEventListener('cawi:settings-changed', handleSettingsChanged);
    return () => window.removeEventListener('cawi:settings-changed', handleSettingsChanged);
  }, []);

  const navigateTo = (path) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'dashboard' && currentPath !== '/') {
      navigateTo('/');
    }
  };

  const handleNavigateToSurvey = (surveyId) => {
    navigateTo(`/survey/${surveyId}`);
  };

  // Route matching:
  // 1. /survey/:surveyId -> MockSurveyPage
  const surveyMatch = currentPath.match(/^\/survey\/([^/?#]+)/i);
  const activeSurveyId = surveyMatch ? surveyMatch[1] : null;

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: '#f8fafc',
      color: '#0f172a',
      fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
    }}>
      {/* Dev Only Safety Banner */}
      <DevBanner devApiUrl={settings?.devApiUrl || DEFAULT_DEV_API_URL} />

      {/* Primary Navigation Header */}
      <Header
        activeTab={activeTab}
        onTabChange={handleTabChange}
        devApiUrl={settings?.devApiUrl || DEFAULT_DEV_API_URL}
      />

      {/* Main Content Router */}
      <main style={{ flex: 1 }}>
        {activeSurveyId ? (
          <MockSurveyPage
            surveyId={activeSurveyId}
            onBack={() => navigateTo('/')}
          />
        ) : activeTab === 'guide' ? (
          <IntegrationGuidePage />
        ) : (
          <DashboardPage
            onNavigateToSurvey={handleNavigateToSurvey}
          />
        )}
      </main>

      {/* Lightweight Footer */}
      <footer style={{
        borderTop: '1px solid #e2e8f0',
        padding: '16px 24px',
        background: '#ffffff',
        fontSize: 12,
        color: '#94a3b8',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 8,
      }}>
        <div>
          Mock CAWI Survey Provider &bull; Standalone End-to-End Testing Utility for LynkSample Dev
        </div>
        <div>
          Target Environment: <code style={{ color: '#0d9488' }}>{settings?.devApiUrl || DEFAULT_DEV_API_URL}</code>
        </div>
      </footer>
    </div>
  );
}
