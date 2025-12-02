import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { Landing } from './pages/Landing';
import { CandidateHome } from './pages/Candidate/CandidateHome';
import { Profile } from './pages/Candidate/Profile';
import { Dashboard } from './pages/Recruiter/Dashboard';
import { AppProvider } from './services/store';

function App() {
  return (
    <AppProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/candidate" element={<CandidateHome />} />
          <Route path="/candidate/profile" element={<Profile />} />
          <Route path="/recruiter" element={<Dashboard />} />
        </Routes>
      </HashRouter>
    </AppProvider>
  );
}

export default App;
