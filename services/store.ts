import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Candidate, ApplicationStatus, JobRole, UserProfile, JobOrder } from '../types';
import { MOCK_CANDIDATES, MOCK_JOB_ORDERS } from '../constants';
import { generateCandidateSummary } from './gemini';

interface AppState {
  candidates: Candidate[];
  jobOrders: JobOrder[];
  userProfile: UserProfile | null;
  addCandidate: (name: string, role: JobRole, transcript: string) => Promise<void>;
  updateCandidateStatus: (id: string, status: ApplicationStatus) => void;
  updateUserProfile: (profile: UserProfile) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [candidates, setCandidates] = useState<Candidate[]>(MOCK_CANDIDATES);
  const [jobOrders, setJobOrders] = useState<JobOrder[]>(MOCK_JOB_ORDERS);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  const addCandidate = async (name: string, role: JobRole, transcript: string) => {
    const summary = await generateCandidateSummary(transcript);
    
    const newCandidate: Candidate = {
      id: Math.random().toString(36).substr(2, 9),
      name: name || "Unknown Candidate",
      role: role,
      yearsExperience: 0, // Placeholder, usually extracted from transcript
      location: "Philippines",
      status: ApplicationStatus.NEW,
      appliedDate: new Date().toISOString().split('T')[0],
      matchScore: 80, // Mock score
      aiSummary: summary,
      interviewTranscript: transcript
    };

    setCandidates(prev => [newCandidate, ...prev]);
  };

  const updateCandidateStatus = (id: string, status: ApplicationStatus) => {
    setCandidates(prev => prev.map(c => c.id === id ? { ...c, status } : c));
  };

  const updateUserProfile = (profile: UserProfile) => {
    setUserProfile(profile);
  };

  return React.createElement(
    AppContext.Provider,
    { value: { candidates, jobOrders, userProfile, addCandidate, updateCandidateStatus, updateUserProfile } },
    children
  );
};

export const useAppStore = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppStore must be used within AppProvider');
  }
  return context;
};