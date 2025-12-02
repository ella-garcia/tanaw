import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, DollarSign, Clock, ChevronRight, CheckCircle, ArrowLeft, User } from 'lucide-react';
import { MOCK_JOBS } from '../../constants';
import { Button } from '../../components/Button';
import { LiveInterview } from '../../components/LiveInterview';
import { useAppStore } from '../../services/store';
import { JobPosting, JobRole } from '../../types';

export const CandidateHome: React.FC = () => {
  const navigate = useNavigate();
  const { addCandidate, userProfile } = useAppStore();
  const [selectedJob, setSelectedJob] = useState<JobPosting | null>(null);
  const [step, setStep] = useState<'list' | 'interview' | 'success'>('list');
  const [userName, setUserName] = useState(userProfile?.name || '');

  const handleApply = (job: JobPosting) => {
    setSelectedJob(job);
    setStep('interview');
  };

  const handleInterviewComplete = async (transcript: string) => {
    if (!selectedJob) return;
    
    // In a real app, we'd have the user login or ask name first.
    // Here we assume name is extracted from interview or input before.
    // If profile exists, use that name
    const name = userProfile?.name || userName || "New Applicant";
    
    await addCandidate(name, selectedJob.role, transcript);
    setStep('success');
  };

  if (step === 'success') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Application Sent!</h2>
          <p className="text-gray-600 mb-8">
            Maraming salamat! "Ate Anna" has recorded your interview. Our agency team will review your profile for the <strong>{selectedJob?.title}</strong> position.
          </p>
          <Button onClick={() => setStep('list')} fullWidth>
            Find Another Job
          </Button>
        </div>
      </div>
    );
  }

  if (step === 'interview') {
    return (
      <div className="min-h-screen bg-gray-100 p-4 md:p-8">
        <div className="max-w-3xl mx-auto">
          <Button variant="outline" onClick={() => setStep('list')} className="mb-6 gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Jobs
          </Button>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-6">
                <div className="bg-white p-6 rounded-xl shadow-sm">
                    <h2 className="text-xl font-bold mb-4">Application Details</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">Your Name</label>
                            <input 
                                type="text" 
                                placeholder="Enter your full name"
                                className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                value={userName}
                                onChange={(e) => setUserName(e.target.value)}
                            />
                        </div>
                        <div className="p-4 bg-blue-50 rounded-lg">
                            <h3 className="font-semibold text-blue-900">{selectedJob?.title}</h3>
                            <p className="text-sm text-blue-700 mt-1">{selectedJob?.country} • {selectedJob?.salary}</p>
                        </div>
                        <div className="text-sm text-gray-600">
                            <p className="mb-2"><strong>Instructions:</strong></p>
                            <ul className="list-disc pl-5 space-y-1">
                                <li>Make sure you are in a quiet place.</li>
                                <li>Click "Start Voice Interview".</li>
                                <li>Answer Ate Anna's questions about your experience.</li>
                                <li>Speak clearly in English or Taglish.</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
            
            <div>
                 {/* Provide role to AI for context */}
                 <LiveInterview role={selectedJob?.role || JobRole.WELDER} onComplete={handleInterviewComplete} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-blue-900">Tanaw</h1>
          <div className="flex items-center gap-2">
             <div 
               onClick={() => navigate('/candidate/profile')}
               className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center cursor-pointer hover:bg-gray-300 transition-colors"
               title="My Profile"
             >
               <User className="w-5 h-5 text-gray-500" />
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800">Available Jobs in Europe</h2>
          <p className="text-gray-500">Verified agencies looking for skilled Pinoys.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {MOCK_JOBS.map((job) => (
            <div key={job.id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-100 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold">
                  {job.role}
                </div>
                <span className="text-2xl" role="img" aria-label={job.country}>{job.flag}</span>
              </div>
              
              <h3 className="text-lg font-bold text-gray-900 mb-2">{job.title}</h3>
              
              <div className="space-y-2 mb-6 flex-1">
                <div className="flex items-center text-gray-500 text-sm">
                  <MapPin className="w-4 h-4 mr-2" />
                  {job.country}
                </div>
                <div className="flex items-center text-gray-500 text-sm">
                  <DollarSign className="w-4 h-4 mr-2" />
                  {job.salary}
                </div>
                <div className="flex items-center text-gray-500 text-sm">
                  <Clock className="w-4 h-4 mr-2" />
                  Full-time Contract
                </div>
              </div>

              <Button onClick={() => handleApply(job)} fullWidth className="group">
                Apply Now <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};
