import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Dashboard, Analytics, Segments, Campaigns, ABTests, Channels } from '@/pages';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/segments" element={<Segments />} />
        <Route path="/campaigns" element={<Campaigns />} />
        <Route path="/ab-tests" element={<ABTests />} />
        <Route path="/channels" element={<Channels />} />
      </Routes>
    </BrowserRouter>
  );
}
