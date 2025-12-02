import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit2, MapPin, Briefcase, Mail, Phone, Globe, Award, Loader2, Mic, MessageSquare } from 'lucide-react';
import { useAppStore } from '../../services/store';
import { LiveInterview } from '../../components/LiveInterview';
import { TextProfileBuilder } from '../../components/TextProfileBuilder';
import { Button } from '../../components/Button';
import { extractProfileFromTranscript } from '../../services/gemini';

export const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { userProfile, updateUserProfile } = useAppStore();
  const [isEditing, setIsEditing] = useState(!userProfile);
  const [inputMode, setInputMode] = useState<'voice' | 'text' | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleProfileComplete = async (transcript: string) => {
    setIsProcessing(true);
    try {
      const profileData = await extractProfileFromTranscript(transcript);
      updateUserProfile(profileData);
      setIsEditing(false);
      setInputMode(null);
    } catch (error) {
      console.error("Failed to process profile", error);
      alert("Something went wrong processing your profile. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStartEdit = () => {
    setIsEditing(true);
    setInputMode(null);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setInputMode(null);
  };

  if (isProcessing) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <Loader2 className="w-12 h-12 text-orange-500 animate-spin mb-4" />
        <h2 className="text-xl font-bold text-gray-800">Creating your profile...</h2>
        <p className="text-gray-500">Ate Anna is organizing your resume details.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-4">
          <button onClick={() => navigate('/candidate')} className="p-2 hover:bg-gray-100 rounded-full">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h1 className="text-xl font-bold text-gray-800">My Profile</h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        {isEditing ? (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Build Your Profile</h2>
              <p className="text-gray-600 mb-6">
                Talk to <strong>Ate Anna</strong> to create your resume instantly. 
                She will ask for your name, experience, and contact details.
              </p>
              
              {!inputMode ? (
                <div className="grid md:grid-cols-2 gap-4">
                  <button 
                    onClick={() => setInputMode('voice')}
                    className="flex flex-col items-center justify-center p-8 border-2 border-orange-100 rounded-xl hover:border-orange-500 hover:bg-orange-50 transition-all group"
                  >
                    <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-orange-200 transition-colors">
                      <Mic className="w-8 h-8 text-orange-600" />
                    </div>
                    <h3 className="font-bold text-lg text-gray-800">Voice Chat</h3>
                    <p className="text-sm text-gray-500 text-center mt-2">Speak naturally to Ate Anna</p>
                  </button>

                  <button 
                    onClick={() => setInputMode('text')}
                    className="flex flex-col items-center justify-center p-8 border-2 border-blue-100 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all group"
                  >
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors">
                      <MessageSquare className="w-8 h-8 text-blue-600" />
                    </div>
                    <h3 className="font-bold text-lg text-gray-800">Text Chat</h3>
                    <p className="text-sm text-gray-500 text-center mt-2">Type your answers to Ate Anna</p>
                  </button>
                </div>
              ) : (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                  <div className="mb-4 flex items-center justify-between">
                     <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                       Using {inputMode === 'voice' ? 'Voice' : 'Text'} Mode
                     </span>
                     <button onClick={() => setInputMode(null)} className="text-sm text-blue-600 hover:underline">
                       Change Mode
                     </button>
                  </div>
                  
                  {inputMode === 'voice' ? (
                    <LiveInterview mode="profile" onComplete={handleProfileComplete} />
                  ) : (
                    <TextProfileBuilder onComplete={handleProfileComplete} onCancel={handleCancelEdit} />
                  )}
                </div>
              )}
              
              {userProfile && !inputMode && (
                 <div className="mt-6 pt-6 border-t border-gray-100 text-center">
                   <button 
                     onClick={handleCancelEdit} 
                     className="text-gray-500 hover:text-gray-700 underline text-sm"
                   >
                     Cancel and view existing profile
                   </button>
                 </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Profile Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="h-32 bg-gradient-to-r from-orange-400 to-red-500"></div>
              <div className="px-8 pb-8">
                <div className="relative -mt-16 mb-4 flex justify-between items-end">
                  <div className="w-32 h-32 bg-white rounded-full p-2 shadow-lg">
                    <div className="w-full h-full bg-gray-100 rounded-full flex items-center justify-center text-4xl font-bold text-gray-400">
                      {userProfile?.name?.charAt(0) || 'U'}
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={handleStartEdit} className="gap-2">
                    <Edit2 className="w-4 h-4" /> Edit Profile
                  </Button>
                </div>

                <h1 className="text-3xl font-bold text-gray-900">{userProfile?.name}</h1>
                <p className="text-lg text-gray-600 font-medium flex items-center gap-2 mt-1">
                   <Briefcase className="w-5 h-5 text-gray-400" /> {userProfile?.role}
                </p>
                <p className="text-gray-500 flex items-center gap-2 mt-1">
                   <MapPin className="w-4 h-4 text-gray-400" /> {userProfile?.location}
                </p>

                {userProfile?.bio && (
                  <div className="mt-6 p-4 bg-orange-50 rounded-lg border border-orange-100">
                    <p className="text-orange-900 italic">"{userProfile.bio}"</p>
                  </div>
                )}
              </div>
            </div>

            {/* Details Grid */}
            <div className="grid md:grid-cols-2 gap-6">
               <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Award className="w-5 h-5 text-blue-600" /> Experience & Education
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold">Years of Experience</p>
                      <p className="font-medium">{userProfile?.yearsExperience} years</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold">Education</p>
                      <p className="font-medium">{userProfile?.education}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold">Languages</p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {userProfile?.languages.map((lang, i) => (
                           <span key={i} className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-700 font-medium">{lang}</span>
                        ))}
                      </div>
                    </div>
                  </div>
               </div>

               <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Globe className="w-5 h-5 text-green-600" /> Contact & Preferences
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold">Target Countries</p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {userProfile?.targetCountries.map((c, i) => (
                           <span key={i} className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-medium">{c}</span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold">Email</p>
                      <p className="font-medium flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-400" /> {userProfile?.email}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-semibold">Phone</p>
                      <p className="font-medium flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-400" /> {userProfile?.phone}
                      </p>
                    </div>
                  </div>
               </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
