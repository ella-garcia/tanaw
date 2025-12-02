import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, PhoneOff, User, Loader2 } from 'lucide-react';
import { LiveInterviewClient } from '../services/gemini';
import { Button } from './Button';
import { JobRole } from '../types';
import { SYSTEM_INSTRUCTION_INTERVIEWER, SYSTEM_INSTRUCTION_PROFILE_BUILDER } from '../constants';

interface LiveInterviewProps {
  role?: JobRole;
  mode?: 'interview' | 'profile';
  onComplete: (transcript: string) => void;
}

export const LiveInterview: React.FC<LiveInterviewProps> = ({ role, mode = 'interview', onComplete }) => {
  const [status, setStatus] = useState<'idle' | 'connecting' | 'connected' | 'error' | 'completed'>('idle');
  const [transcripts, setTranscripts] = useState<{ text: string; isUser: boolean }[]>([]);
  const clientRef = useRef<LiveInterviewClient | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of transcripts
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcripts]);

  const handleTranscript = (text: string, isUser: boolean) => {
    setTranscripts(prev => {
      // Logic to append to last message if same sender to reduce noise, or create new
      const last = prev[prev.length - 1];
      if (last && last.isUser === isUser) {
        return [...prev.slice(0, -1), { text: last.text + text, isUser }];
      }
      return [...prev, { text, isUser }];
    });
  };

  const startInterview = async () => {
    setStatus('connecting');
    const client = new LiveInterviewClient(
      handleTranscript,
      (newStatus) => {
        if (newStatus === 'connected') setStatus('connected');
        if (newStatus === 'error') setStatus('error');
        if (newStatus === 'disconnected' && status !== 'completed') setStatus('idle');
      }
    );
    clientRef.current = client;
    
    const instruction = mode === 'profile' 
      ? SYSTEM_INSTRUCTION_PROFILE_BUILDER 
      : SYSTEM_INSTRUCTION_INTERVIEWER;

    await client.connect(instruction);
  };

  const endInterview = async () => {
    if (clientRef.current) {
      await clientRef.current.disconnect();
    }
    setStatus('completed');
    const fullTranscript = transcripts.map(t => `${t.isUser ? 'Candidate' : 'AI'}: ${t.text}`).join('\n');
    onComplete(fullTranscript);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clientRef.current?.disconnect();
    };
  }, []);

  return (
    <div className="flex flex-col h-[500px] bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className={`p-4 text-white flex justify-between items-center ${mode === 'profile' ? 'bg-orange-500' : 'bg-blue-600'}`}>
        <div>
          <h3 className="font-bold text-lg">{mode === 'profile' ? 'Profile Builder' : 'AI Interviewer (Ate Anna)'}</h3>
          <p className="text-sm opacity-90 text-white/90">
            {mode === 'profile' ? 'Let\'s build your resume!' : `Role: ${role || 'General'}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {status === 'connected' && (
             <span className="flex h-3 w-3 relative">
               <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
               <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
             </span>
          )}
          <span className="text-xs uppercase font-semibold tracking-wider">
            {status === 'connected' ? 'Live' : status}
          </span>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-4" ref={scrollRef}>
        {transcripts.length === 0 && status === 'connected' && (
          <div className="text-center text-gray-500 mt-10">
            <p>Listening... Please say "Hello" to start.</p>
          </div>
        )}
        
        {transcripts.map((t, idx) => (
          <div key={idx} className={`flex ${t.isUser ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-3 rounded-2xl ${
              t.isUser 
                ? (mode === 'profile' ? 'bg-orange-500 text-white rounded-tr-none' : 'bg-blue-600 text-white rounded-tr-none')
                : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none shadow-sm'
            }`}>
              <p className="text-sm">{t.text}</p>
            </div>
          </div>
        ))}

        {status === 'connecting' && (
           <div className="flex justify-center items-center h-full">
             <Loader2 className={`animate-spin w-8 h-8 ${mode === 'profile' ? 'text-orange-500' : 'text-blue-600'}`} />
             <span className="ml-2 text-gray-600">Connecting...</span>
           </div>
        )}
      </div>

      {/* Controls */}
      <div className="p-4 bg-white border-t border-gray-200">
        {status === 'idle' || status === 'error' ? (
          <Button onClick={startInterview} fullWidth size="lg" className="gap-2" variant={mode === 'profile' ? 'secondary' : 'primary'}>
            <Mic className="w-5 h-5" />
            {mode === 'profile' ? 'Start Profile Chat' : 'Start Voice Interview'}
          </Button>
        ) : status === 'connected' ? (
          <Button onClick={endInterview} variant="danger" fullWidth size="lg" className="gap-2">
            <PhoneOff className="w-5 h-5" />
            {mode === 'profile' ? 'Finish & Save Profile' : 'End Interview & Submit'}
          </Button>
        ) : (
          <div className="text-center text-green-600 font-semibold py-2">
            Session Completed. Processing...
          </div>
        )}
      </div>
    </div>
  );
};
