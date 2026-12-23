import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { HomePage } from './pages/Home/HomePage';
import { LecturesIndexPage } from './pages/Lectures/LecturesIndexPage';
import { LectureDetailPage } from './pages/Lectures/LectureDetailPage';
import { LabsIndexPage } from './pages/Labs/LabsIndexPage';
import { HardwareExplorerPage } from './pages/Hardware/HardwareExplorerPage';
import { CodeLabPage } from './pages/CodeLab/CodeLabPage';
import { PracticeZonePage } from './pages/Practice/PracticeZonePage';
import { ProjectsPage } from './pages/Projects/ProjectsPage';
import { PresentationPage } from './pages/Presentation/PresentationPage';

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/lectures" element={<LecturesIndexPage />} />
        <Route path="/lectures/:lectureId" element={<LectureDetailPage />} />
        <Route path="/labs" element={<LabsIndexPage />} />
        <Route path="/hardware" element={<HardwareExplorerPage />} />
        <Route path="/codelab" element={<CodeLabPage />} />
        <Route path="/practice" element={<PracticeZonePage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/presentation" element={<PresentationPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}
