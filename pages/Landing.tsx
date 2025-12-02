import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Users, Hammer, Globe, ExternalLink } from 'lucide-react';

export const Landing: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
           <h1 className="text-4xl md:text-5xl font-extrabold text-blue-900 mb-4">
             Tanaw
           </h1>
           <p className="text-lg text-gray-600 max-w-2xl mx-auto">
             Enabling the future of Overseas Filipino Worker recruitment to address the skilled worker gap in Europe
           </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Candidate Card */}
          <div 
            onClick={() => navigate('/candidate')}
            className="group cursor-pointer bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden border-2 border-transparent hover:border-orange-400"
          >
            <div className="p-8 flex flex-col items-center text-center h-full">
              <div className="bg-orange-100 p-4 rounded-full mb-6 group-hover:scale-110 transition-transform">
                <Hammer className="w-10 h-10 text-orange-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">I am a Worker</h2>
              <p className="text-gray-500 mb-6">
                Looking for jobs abroad? (Welder, Butcher, Driver, etc.)
                <br/>
                <span className="text-orange-600 font-medium">Apply easily with Voice Chat!</span>
              </p>
              <div className="mt-auto w-full">
                <button className="w-full bg-orange-500 text-white py-3 px-6 rounded-lg font-semibold hover:bg-orange-600 transition-colors">
                  Find Jobs
                </button>
              </div>
            </div>
          </div>

          {/* Recruiter Card */}
          <div 
            onClick={() => navigate('/recruiter')}
            className="group cursor-pointer bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden border-2 border-transparent hover:border-blue-500"
          >
            <div className="p-8 flex flex-col items-center text-center h-full">
              <div className="bg-blue-100 p-4 rounded-full mb-6 group-hover:scale-110 transition-transform">
                <Users className="w-10 h-10 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">I am an Agency</h2>
              <p className="text-gray-500 mb-6">
                Manage candidates, screen with AI, and fill European roles faster.
                <br/>
                <span className="text-blue-600 font-medium">Automated Screening Dashboard</span>
              </p>
              <div className="mt-auto w-full">
                <button className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                  Enter Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 text-center flex flex-col items-center justify-center gap-4 text-gray-400">
           <div className="flex items-center gap-2">
             <Globe className="w-4 h-4" />
             <span>Successfully deployed 6000+ Filipinos abroad</span>
           </div>
           
           <a 
             href="https://www.canva.com/design/DAG5PV7yKRU/SwGBsQxSTkTzQl8w4fWpQg/view?utm_content=DAG5PV7yKRU&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=h683cb74944"
             target="_blank"
             rel="noopener noreferrer"
             className="text-sm text-blue-500 hover:text-blue-700 underline transition-colors flex items-center gap-1"
           >
             View our Pitch Deck <ExternalLink className="w-3 h-3" />
           </a>
        </div>
      </div>
    </div>
  );
};