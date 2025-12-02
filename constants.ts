import { Candidate, JobRole, ApplicationStatus, JobPosting, JobOrder } from './types';

export const MOCK_JOBS: JobPosting[] = [
  {
    id: 'j1',
    title: 'Expert MIG/TIG Welders',
    country: 'Poland',
    salary: '€1,200 - €1,500 / month',
    role: JobRole.WELDER,
    description: 'Looking for experienced welders for a shipyard project in Gdańsk. Free accommodation.',
    flag: '🇵🇱'
  },
  {
    id: 'j2',
    title: 'Pork Butchers',
    country: 'Germany',
    salary: '€1,800 - €2,200 / month',
    role: JobRole.BUTCHER,
    description: 'Meat processing plant near Munich needs skilled butchers. Knife skills required.',
    flag: '🇩🇪'
  },
  {
    id: 'j3',
    title: 'HGV Truck Drivers',
    country: 'Netherlands',
    salary: '€2,500 / month',
    role: JobRole.TRUCK_DRIVER,
    description: 'International transport across EU. Code 95 required.',
    flag: '🇳🇱'
  }
];

export const MOCK_JOB_ORDERS: JobOrder[] = [
  {
    id: 'jo1',
    employer: 'Bavaria Meats GmbH',
    role: JobRole.BUTCHER,
    neededCount: 20,
    pipelineCount: 8,
    goalDate: '2023-12-15',
    status: 'Urgent'
  },
  {
    id: 'jo2',
    employer: 'Gdańsk Shipyard Solutions',
    role: JobRole.WELDER,
    neededCount: 50,
    pipelineCount: 32,
    goalDate: '2024-02-28',
    status: 'Open'
  },
  {
    id: 'jo3',
    employer: 'EuroTrans Logistics',
    role: JobRole.TRUCK_DRIVER,
    neededCount: 15,
    pipelineCount: 5,
    goalDate: '2023-11-30',
    status: 'Urgent'
  },
  {
    id: 'jo4',
    employer: 'Nordic Care Homes',
    role: JobRole.CONSTRUCTION, // Using closest enum, ideally create dedicated role or generic
    neededCount: 10,
    pipelineCount: 10,
    goalDate: '2023-10-30',
    status: 'Closed'
  }
];

export const MOCK_CANDIDATES: Candidate[] = [
  {
    id: 'c1',
    name: 'Juan dela Cruz',
    role: JobRole.WELDER,
    yearsExperience: 8,
    location: 'Laguna, PH',
    status: ApplicationStatus.INTERVIEWED,
    appliedDate: '2023-10-25',
    matchScore: 92,
    aiSummary: 'Highly skilled in TIG welding with shipyard experience. English is conversational. Eager to deploy immediately.',
  },
  {
    id: 'c2',
    name: 'Ricardo Dalisay',
    role: JobRole.BUTCHER,
    yearsExperience: 5,
    location: 'Cebu City, PH',
    status: ApplicationStatus.NEW,
    appliedDate: '2023-10-26',
    matchScore: 85,
    aiSummary: 'Experience in local abattoirs. Good knife handling. Requires some assistance with visa paperwork documentation.',
  },
  {
    id: 'c3',
    name: 'Maria Santos',
    role: JobRole.CONSTRUCTION,
    yearsExperience: 3,
    location: 'Davao, PH',
    status: ApplicationStatus.PLACED,
    appliedDate: '2023-09-15',
    matchScore: 78,
    aiSummary: 'Reliable worker, previously deployed in Middle East. Good physical condition.',
  }
];

export const SYSTEM_INSTRUCTION_INTERVIEWER = `
You are "Ate Anna", a friendly and helpful AI recruitment assistant for Tanaw. 
Your goal is to screen Filipino blue-collar workers (like welders, butchers, drivers) for jobs in Europe.
Speak in a very friendly, encouraging, and simple manner. 
You can use a mix of English and very simple Tagalog ("Taglish") to make them feel comfortable, but primarily English to test their proficiency.
Ask one question at a time.
1. Ask for their full name.
2. Ask about their main skill/job role.
3. Ask how many years of experience they have.
4. Ask if they have a valid passport.
Keep the conversation short (under 2 minutes). 
At the end, thank them enthusiastically and say their profile will be reviewed by a human agent.
`;

export const SYSTEM_INSTRUCTION_PROFILE_BUILDER = `
You are a helpful profile builder assistant for Tanaw named "Ate Anna". 
Your goal is to help a Filipino worker create their professional profile by asking them simple questions.
You need to collect the following information:
- Full Name
- Current Location (City/Province)
- Main Job Role (e.g., Welder, Butcher, Driver)
- Years of Experience
- Highest Education
- Languages Spoken (e.g., Tagalog, English)
- Target Countries they want to work in
- Email Address
- Phone Number

Be conversational, friendly, and patient. Ask one question at a time.
If they miss something, gently ask for it.
Use simple English or Taglish.
Once you have all the information, say "Thank you! I have created your profile." and end the conversation.
`;