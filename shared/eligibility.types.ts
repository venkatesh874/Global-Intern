import type { Program } from './program.types';

export interface EligibilityParams {
    year: string;
    branch: string;
    cgpa: number;
    english: boolean;
    region: string;
    researchExperience: boolean;
}

export type MatchTier = 'strong' | 'good' | 'stretch';
export type DifficultyLabel = 'Accessible' | 'Competitive' | 'Challenging' | 'Reach';

export interface ScoreBreakdown {
    cgpa: number;      // max 50
    branch: number;    // max 20
    english: number;   // max 15
    research: number;  // max 15
}

export interface ScoredProgram {
    program: Program;
    score: number;
    tier: MatchTier;
    difficulty: DifficultyLabel;
    breakdown: ScoreBreakdown;
    reasons: string[];
    missing: string[];
}

export interface EligibilityResult {
    strong: ScoredProgram[];
    good: ScoredProgram[];
    stretch: ScoredProgram[];
    excludedCount: number;
    totalEvaluated: number;
    /** Scoring metadata for transparent UI display */
    weights: {
        cgpa: number;
        branch: number;
        english: number;
        research: number;
    };
}
