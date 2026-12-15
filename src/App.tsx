import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { Qwen2VLOverviewPage } from './pages/Qwen2VLOverviewPage';
import { Qwen2VLModulePage } from './pages/Qwen2VLModulePage';
import { Qwen3VLOverviewPage } from './pages/Qwen3VLOverviewPage';
import { Qwen3VLModulePage } from './pages/Qwen3VLModulePage';
import { Qwen35VLOverviewPage } from './pages/Qwen35VLOverviewPage';
import { Qwen35VLModulePage } from './pages/Qwen35VLModulePage';

export const App: React.FC = () => {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/qwen2-vl" element={<Qwen2VLOverviewPage />} />
          <Route path="/qwen2-vl/:moduleId" element={<Qwen2VLModulePage />} />
          <Route path="/qwen3-vl" element={<Qwen3VLOverviewPage />} />
          <Route path="/qwen3-vl/:moduleId" element={<Qwen3VLModulePage />} />
          <Route path="/qwen3.5-vl" element={<Qwen35VLOverviewPage />} />
          <Route path="/qwen3.5-vl/:moduleId" element={<Qwen35VLModulePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
};

export default App;
