export enum JobRole {
  WELDER = 'Welder',
  BUTCHER = 'Butcher',
  TRUCK_DRIVER = 'Truck Driver',
  CONSTRUCTION = 'Construction Worker',
  ELECTRICIAN = 'Electrician'
}

export enum ApplicationStatus {
  NEW = 'New',
  SCREENING = 'Screening',
  INTERVIEWED = 'Interviewed',
  OFFERED = 'Offered',
  PLACED = 'Placed',
  REJECTED = 'Rejected'
}

export interface UserProfile {
  name: string;
  location: string;
  role: string;
  yearsExperience: number;
  education: string;
  targetCountries: string[];
  languages: string[];
  email: string;
  phone: string;
  bio?: string;
}

export interface Candidate {
  id: string;
  name: string;
  role: JobRole;
  yearsExperience: number;
  location: string;
  status: ApplicationStatus;
  aiSummary?: string;
  interviewTranscript?: string;
  matchScore?: number; // 0-100
  appliedDate: string;
}

export interface JobPosting {
  id: string;
  title: string;
  country: string;
  salary: string;
  role: JobRole;
  description: string;
  flag: string;
}

export interface JobOrder {
  id: string;
  employer: string;
  role: JobRole;
  neededCount: number;
  pipelineCount: number;
  goalDate: string;
  status: 'Open' | 'Closed' | 'Urgent';
}

export interface StatMetric {
  label: string;
  value: string | number;
  change: number;
  trend: 'up' | 'down';
}