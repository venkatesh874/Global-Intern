export type ProgramRegion = 'Europe' | 'North America' | 'Asia' | 'UK' | 'Global';

export type ProgramType =
    | 'Research'
    | 'Internship'
    | 'Scholarship'
    | 'Fellowship'
    | 'Open Source';

export interface Program {
    id: string;
    name: string;
    org: string;
    country: string;
    countryFlag: string;
    type: ProgramType;
    stipend: string;
    /** Approximate monthly USD value used solely for comparison highlighting; null if variable or unverified */
    stipendMonthlyUsd: number | null;
    duration: string;
    /** Minimum CGPA on a 10-point scale (0 if no strict published cutoff) */
    minCgpa: number;
    /** Minimum undergraduate year required (e.g., 1, 2, 3, 4) */
    minYear: number;
    /** Undergraduate years accepted (e.g., ['2', '3', '4']) */
    eligibleYears: string[];
    /** Accepted branches/disciplines; ['All'] means open to all majors */
    eligibleBranches: string[];
    region: ProgramRegion;
    funded: boolean;
    englishRequired: boolean;
    researchExperiencePreferred: boolean;
    /** ISO date string (YYYY-MM-DD) for the upcoming cycle, or null when rolling/variable */
    deadline: string | null;
    rolling: boolean;
    /** Honest note when exact date or stipend varies by cycle */
    deadlineNote?: string;
    description: string;
    checklist: string[];
    officialUrl: string;
    /** Representative coordinates for globe visualization */
    lat: number;
    lng: number;
    createdAt?: Date | string;
}
