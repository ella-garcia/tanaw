import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell 
} from 'recharts';
import { Users, FileText, CheckCircle, Clock, Search, Filter, MoreHorizontal, Calendar, Briefcase } from 'lucide-react';
import { useAppStore } from '../../services/store';
import { ApplicationStatus, Candidate } from '../../types';
import { useNavigate } from 'react-router-dom';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

type Tab = 'candidates' | 'jobs' | 'interviews';

export const Dashboard: React.FC = () => {
  const { candidates, jobOrders, updateCandidateStatus } = useAppStore();
  const [activeTab, setActiveTab] = useState<Tab>('candidates');
  const [filterRole, setFilterRole] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);

  // Metrics Calculation
  const totalCandidates = candidates.length;
  const placed = candidates.filter(c => c.status === ApplicationStatus.PLACED).length;
  const inPipeline = candidates.filter(c => c.status !== ApplicationStatus.PLACED && c.status !== ApplicationStatus.REJECTED).length;
  
  // Chart Data
  const roleData = [
    { name: 'Welders', value: candidates.filter(c => c.role === 'Welder').length },
    { name: 'Butchers', value: candidates.filter(c => c.role === 'Butcher').length },
    { name: 'Drivers', value: candidates.filter(c => c.role === 'Truck Driver').length },
    { name: 'Others', value: candidates.filter(c => !['Welder', 'Butcher', 'Truck Driver'].includes(c.role)).length },
  ];

  const filteredCandidates = candidates.filter(c => {
    const matchesRole = filterRole === 'All' || c.role === filterRole;
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase());
    return matchesRole && matchesSearch;
  });

  const filteredJobOrders = jobOrders.filter(j => {
    const matchesRole = filterRole === 'All' || j.role === filterRole;
    const matchesSearch = j.employer.toLowerCase().includes(search.toLowerCase());
    return matchesRole && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-gray-200 hidden md:flex flex-col">
        <div className="p-6">
          <h1 className="text-xl font-bold text-blue-900">Tanaw<br/><span className="text-orange-500">Agency</span></h1>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          <button 
            onClick={() => setActiveTab('candidates')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'candidates' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <Users className="w-5 h-5" /> Candidates
          </button>
          <button 
            onClick={() => setActiveTab('jobs')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'jobs' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <FileText className="w-5 h-5" /> Job Orders
          </button>
          <button 
            onClick={() => setActiveTab('interviews')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'interviews' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <Clock className="w-5 h-5" /> Interviews
          </button>
        </nav>
        <div className="p-4 border-t border-gray-100">
           <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-gray-200"></div>
             <div>
               <p className="text-sm font-medium">Admin User</p>
               <p className="text-xs text-gray-500">Recruiter</p>
             </div>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        {activeTab === 'candidates' && (
          <>
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
                <p className="text-gray-500">Overview of recruitment pipeline</p>
              </div>
              <div className="flex gap-4">
                 <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 min-w-[150px]">
                    <p className="text-xs text-gray-500 uppercase font-semibold">Total Candidates</p>
                    <p className="text-2xl font-bold text-blue-600">{totalCandidates}</p>
                 </div>
                 <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 min-w-[150px]">
                    <p className="text-xs text-gray-500 uppercase font-semibold">Placed</p>
                    <p className="text-2xl font-bold text-green-600">{placed}</p>
                 </div>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
               <div className="md:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <h3 className="font-semibold mb-4">Pipeline Distribution</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={roleData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
               </div>
               <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <h3 className="font-semibold mb-4">Roles</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={roleData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {roleData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
               </div>
            </div>

            {/* Candidate List */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                 <h3 className="font-semibold text-lg">Active Candidates</h3>
                 <div className="flex gap-2">
                   <div className="relative">
                     <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                     <input 
                       type="text" 
                       placeholder="Search..." 
                       className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                       value={search}
                       onChange={(e) => setSearch(e.target.value)}
                     />
                   </div>
                   <select 
                     className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"
                     value={filterRole}
                     onChange={(e) => setFilterRole(e.target.value)}
                   >
                     <option value="All">All Roles</option>
                     <option value="Welder">Welder</option>
                     <option value="Butcher">Butcher</option>
                     <option value="Truck Driver">Driver</option>
                   </select>
                 </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                      <th className="px-6 py-4 font-semibold">Candidate</th>
                      <th className="px-6 py-4 font-semibold">Role</th>
                      <th className="px-6 py-4 font-semibold">AI Match Score</th>
                      <th className="px-6 py-4 font-semibold">AI Summary</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredCandidates.map((candidate) => (
                      <tr key={candidate.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
                              {candidate.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{candidate.name}</p>
                              <p className="text-xs text-gray-500">{candidate.location}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">{candidate.role}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-full bg-gray-200 rounded-full h-1.5 w-16">
                              <div className="bg-green-500 h-1.5 rounded-full" style={{ width: `${candidate.matchScore}%` }}></div>
                            </div>
                            <span className="text-xs font-medium">{candidate.matchScore}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                           <p className="text-xs text-gray-500 line-clamp-2 max-w-xs">{candidate.aiSummary || 'Processing...'}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                            ${candidate.status === 'New' ? 'bg-blue-100 text-blue-800' : ''}
                            ${candidate.status === 'Interviewed' ? 'bg-purple-100 text-purple-800' : ''}
                            ${candidate.status === 'Placed' ? 'bg-green-100 text-green-800' : ''}
                          `}>
                            {candidate.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button 
                            onClick={() => setSelectedCandidate(candidate)}
                            className="text-gray-400 hover:text-blue-600"
                          >
                            <MoreHorizontal className="w-5 h-5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {activeTab === 'jobs' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-gray-800">Job Orders</h2>
                <p className="text-gray-500 text-sm">Manage open requirements from European employers</p>
              </div>
              <div className="flex gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="Search employer..." 
                    className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <select 
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value)}
                >
                  <option value="All">All Roles</option>
                  <option value="Welder">Welder</option>
                  <option value="Butcher">Butcher</option>
                  <option value="Truck Driver">Driver</option>
                </select>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                    <th className="px-6 py-4 font-semibold">Employer</th>
                    <th className="px-6 py-4 font-semibold">Role</th>
                    <th className="px-6 py-4 font-semibold">Employees Needed</th>
                    <th className="px-6 py-4 font-semibold">Pipeline (Matched)</th>
                    <th className="px-6 py-4 font-semibold">Goal Date</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredJobOrders.map((job) => (
                    <tr key={job.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded bg-orange-100 text-orange-600 flex items-center justify-center">
                            <Briefcase className="w-4 h-4" />
                          </div>
                          <span className="font-medium text-gray-900">{job.employer}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{job.role}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className="font-semibold text-gray-900">{job.neededCount}</span> needed
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-full bg-gray-200 rounded-full h-2 w-20">
                            <div 
                              className={`h-2 rounded-full ${job.pipelineCount >= job.neededCount ? 'bg-green-500' : 'bg-blue-500'}`} 
                              style={{ width: `${Math.min((job.pipelineCount / job.neededCount) * 100, 100)}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium">{job.pipelineCount}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          {job.goalDate}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                          ${job.status === 'Urgent' ? 'bg-red-100 text-red-800' : ''}
                          ${job.status === 'Open' ? 'bg-green-100 text-green-800' : ''}
                          ${job.status === 'Closed' ? 'bg-gray-100 text-gray-800' : ''}
                        `}>
                          {job.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filteredJobOrders.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                        No job orders found matching your filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Detail Modal */}
      {selectedCandidate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex justify-between items-start">
              <div>
                <h2 className="text-xl font-bold">{selectedCandidate.name}</h2>
                <p className="text-sm text-gray-500">{selectedCandidate.role} • {selectedCandidate.location}</p>
              </div>
              <button onClick={() => setSelectedCandidate(null)} className="text-gray-400 hover:text-gray-600">
                Close
              </button>
            </div>
            <div className="p-6 space-y-6">
               <div>
                  <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    AI Screening Summary
                  </h3>
                  <div className="bg-blue-50 p-4 rounded-lg text-sm text-blue-900 leading-relaxed">
                    {selectedCandidate.aiSummary}
                  </div>
               </div>

               {selectedCandidate.interviewTranscript && (
                 <div>
                   <h3 className="font-semibold text-gray-900 mb-2">Interview Transcript</h3>
                   <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-700 whitespace-pre-wrap max-h-60 overflow-y-auto border border-gray-200">
                     {selectedCandidate.interviewTranscript}
                   </div>
                 </div>
               )}

               <div className="flex gap-4 pt-4">
                 <button 
                   onClick={() => {
                     updateCandidateStatus(selectedCandidate.id, ApplicationStatus.INTERVIEWED);
                     setSelectedCandidate(prev => prev ? {...prev, status: ApplicationStatus.INTERVIEWED} : null);
                   }}
                   className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
                 >
                   Move to Technical Interview
                 </button>
                 <button 
                   onClick={() => {
                     updateCandidateStatus(selectedCandidate.id, ApplicationStatus.PLACED);
                     setSelectedCandidate(prev => prev ? {...prev, status: ApplicationStatus.PLACED} : null);
                   }}
                   className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
                 >
                   Mark as Placed
                 </button>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};