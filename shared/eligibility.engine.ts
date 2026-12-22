import type {
    DifficultyLabel,
    EligibilityParams,
    EligibilityResult,
    MatchTier,
    ScoredProgram
} from './eligibility.types';
import type { Program } from './program.types';
import { getDaysLeft } from './date.utils';

export const SCORING_WEIGHTS = {
    cgpa: 50,
    branch: 20,
    english: 15,
    research: 15
} as const;

const BROAD_BRANCHES = new Set(['engineering', 'science', 'stem', 'computing']);

/**
 * Maps common student branch inputs/abbreviations to canonical discipline tags.
 */
function extractBranchTokens(input: string): Set<string> {
    const lower = input.trim().toLowerCase();
    const tokens = new Set<string>();
    if (!lower) return tokens;

    tokens.add(lower);

    if (/\b(cs|cse|computer|software|it|information tech|ai|ml|machine learning|cyber)\b/.test(lower)) {
        tokens.add('computer science');
        tokens.add('computing');
        tokens.add('data science');
        tokens.add('engineering');
        tokens.add('science');
        tokens.add('stem');
    }
    if (/\b(data|stats|statistics|analytics)\b/.test(lower)) {
        tokens.add('data science');
        tokens.add('computer science');
        tokens.add('computing');
        tokens.add('mathematics');
        tokens.add('science');
        tokens.add('stem');
    }
    if (/\b(ece|ee|eee|electrical|electronics|telecom|embedded)\b/.test(lower)) {
        tokens.add('electrical');
        tokens.add('electronics');
        tokens.add('engineering');
        tokens.add('stem');
    }
    if (/\b(robot|robotics|mechatron)\b/.test(lower)) {
        tokens.add('robotics');
        tokens.add('mechanical');
        tokens.add('electrical');
        tokens.add('computer science');
        tokens.add('engineering');
        tokens.add('stem');
    }
    if (/\b(me|mech|mechanical|aero|aerospace|auto)\b/.test(lower)) {
        tokens.add('mechanical');
        tokens.add('engineering');
        tokens.add('stem');
    }
    if (/\b(civil|struct|environ)\b/.test(lower)) {
        tokens.add('civil');
        tokens.add('engineering');
        tokens.add('stem');
    }
    if (/\b(bio|biotech|biomed|bioeng|life|genetics|neuro)\b/.test(lower)) {
        tokens.add('biology');
        tokens.add('bioengineering');
        tokens.add('science');
        tokens.add('engineering');
        tokens.add('stem');
    }
    if (/\b(chem|chemical|material)\b/.test(lower)) {
        tokens.add('chemistry');
        tokens.add('materials');
        tokens.add('science');
        tokens.add('engineering');
        tokens.add('stem');
    }
    if (/\b(phys|physics|astro|quantum)\b/.test(lower)) {
        tokens.add('physics');
        tokens.add('science');
        tokens.add('stem');
    }
    if (/\b(math|maths|mathematics|applied math)\b/.test(lower)) {
        tokens.add('mathematics');
        tokens.add('science');
        tokens.add('stem');
    }
    if (/\b(arch|architecture)\b/.test(lower)) {
        tokens.add('architecture');
        tokens.add('engineering');
    }

    return tokens;
}

type BranchFit = { accepted: boolean; score: number; reason: string };

function evaluateBranchFit(userBranch: string, acceptedBranches: string[]): BranchFit {
    const normalizedAccepted = acceptedBranches.map((b) => b.trim().toLowerCase());
    const acceptsAll = normalizedAccepted.includes('all');
    const userTokens = extractBranchTokens(userBranch);

    // Check for specific specialized match first (even if 'All' is also listed)
    for (const acc of normalizedAccepted) {
        if (acc === 'all' || BROAD_BRANCHES.has(acc)) continue;
        if (userTokens.has(acc) || Array.from(userTokens).some((t) => acc.includes(t) || t.includes(acc))) {
            return {
                accepted: true,
                score: SCORING_WEIGHTS.branch,
                reason: `Strong branch fit for ${userBranch.trim() || 'your major'}`
            };
        }
    }

    // Broad discipline match (e.g., Engineering, Science, Computing)
    for (const acc of normalizedAccepted) {
        if (BROAD_BRANCHES.has(acc) && userTokens.has(acc)) {
            return {
                accepted: true,
                score: 16,
                reason: `Accepted under broad ${acc} eligibility`
            };
        }
    }

    if (acceptsAll) {
        return {
            accepted: true,
            score: 14,
            reason: 'Open to all academic branches'
        };
    }

    return { accepted: false, score: 0, reason: '' };
}

function getDifficultyLabel(score: number): DifficultyLabel {
    if (score >= 85) return 'Accessible';
    if (score >= 70) return 'Competitive';
    if (score >= 55) return 'Challenging';
    return 'Reach';
}

function sortByScoreThenDeadline(list: ScoredProgram[], now: Date): ScoredProgram[] {
    return list.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        const da = getDaysLeft(a.program.deadline, a.program.rolling, now);
        const db = getDaysLeft(b.program.deadline, b.program.rolling, now);
        if (da === null && db === null) return a.program.name.localeCompare(b.program.name);
        if (da === null) return 1;
        if (db === null) return -1;
        return da - db;
    });
}

/**
 * Pure, deterministic weighted matching engine shared by both server and client.
 *
 * Hard filters (exclude program):
 *  - Region mismatch (unless user picked 'Any' or program is 'Global')
 *  - Study year below minYear or not in eligibleYears
 *  - Branch not accepted (unless program accepts 'All')
 *  - CGPA more than 0.5 below minCgpa (when minCgpa > 0)
 *
 * Scoring (0–100):
 *  - CGPA (50 pts): Meeting cutoff earns 40–50 pts (+1 per 0.1 above cutoff, capped at +10).
 *    Within 0.5 below cutoff earns 10–25 pts and forces the Stretch tier.
 *  - Branch fit (20 pts): Specialized match = 20, broad category = 16, open to All = 14.
 *  - English proficiency (15 pts): Met or not required = 15, missing = 0.
 *  - Research experience (15 pts): Has experience = 15, not preferred = 12, missing preferred = 0.
 */
export function evaluateEligibility(
    params: EligibilityParams,
    programs: Program[],
    now: Date = new Date()
): EligibilityResult {
    const strong: ScoredProgram[] = [];
    const good: ScoredProgram[] = [];
    const stretch: ScoredProgram[] = [];
    let excludedCount = 0;

    const userYearNum = Number(params.year);

    for (const program of programs) {
        // 1. Hard filter: Region
        if (params.region !== 'Any' && program.region !== params.region && program.region !== 'Global') {
            excludedCount++;
            continue;
        }

        // 2. Hard filter: Year
        if (
            !program.eligibleYears.includes(params.year) ||
            (Number.isFinite(userYearNum) && userYearNum < program.minYear)
        ) {
            excludedCount++;
            continue;
        }

        // 3. Hard filter: Branch
        const branchFit = evaluateBranchFit(params.branch, program.eligibleBranches);
        if (!branchFit.accepted) {
            excludedCount++;
            continue;
        }

        // 4. Hard filter: CGPA more than 0.5 below cutoff
        const cgpaGap = Number((program.minCgpa - params.cgpa).toFixed(2));
        const isCgpaStretch = program.minCgpa > 0 && cgpaGap > 0;
        if (program.minCgpa > 0 && cgpaGap > 0.5) {
            excludedCount++;
            continue;
        }

        const reasons: string[] = [];
        const missing: string[] = [];

        // CGPA score (0–50)
        let cgpaScore = 0;
        if (program.minCgpa === 0) {
            cgpaScore = params.cgpa >= 7.0 ? 50 : 42;
            reasons.push('No strict minimum CGPA cutoff published');
        } else if (!isCgpaStretch) {
            const margin = Math.max(0, params.cgpa - program.minCgpa);
            const bonus = Math.min(10, Math.round(margin * 10));
            cgpaScore = 40 + bonus;
            reasons.push(
                margin >= 0.05
                    ? `CGPA ${params.cgpa.toFixed(1)} clears the ${program.minCgpa.toFixed(1)} cutoff (+${margin.toFixed(1)})`
                    : `CGPA meets the ${program.minCgpa.toFixed(1)} minimum cutoff`
            );
        } else {
            cgpaScore = Math.max(10, Math.round(25 - (cgpaGap / 0.5) * 15));
            missing.push(`CGPA ${cgpaGap.toFixed(1)} below the ${program.minCgpa.toFixed(1)} cutoff`);
        }

        // Branch score (14–20)
        const branchScore = branchFit.score;
        reasons.push(branchFit.reason);

        // English score (0 or 15)
        let englishScore = 0;
        if (!program.englishRequired) {
            englishScore = SCORING_WEIGHTS.english;
            reasons.push('No formal English test requirement flagged');
        } else if (params.english) {
            englishScore = SCORING_WEIGHTS.english;
            reasons.push('English proficiency requirement met');
        } else {
            englishScore = 0;
            missing.push('English test score / MOI proof needed');
        }

        // Research experience score (0, 12, or 15)
        let researchScore = 0;
        if (params.researchExperience) {
            researchScore = SCORING_WEIGHTS.research;
            reasons.push('Prior research projects / portfolio strengthens your application');
        } else if (!program.researchExperiencePreferred) {
            researchScore = 12;
            reasons.push('Prior research experience is not strictly required');
        } else {
            researchScore = 0;
            missing.push('Prior research experience is preferred for this program');
        }

        const score = Math.min(100, Math.max(0, cgpaScore + branchScore + englishScore + researchScore));

        let tier: MatchTier;
        if (isCgpaStretch) {
            tier = 'stretch';
        } else if (score >= 80) {
            tier = 'strong';
        } else if (score >= 60) {
            tier = 'good';
        } else {
            tier = 'stretch';
        }

        const scored: ScoredProgram = {
            program,
            score,
            tier,
            difficulty: getDifficultyLabel(score),
            breakdown: {
                cgpa: cgpaScore,
                branch: branchScore,
                english: englishScore,
                research: researchScore
            },
            reasons,
            missing
        };

        if (tier === 'strong') strong.push(scored);
        else if (tier === 'good') good.push(scored);
        else stretch.push(scored);
    }

    return {
        strong: sortByScoreThenDeadline(strong, now),
        good: sortByScoreThenDeadline(good, now),
        stretch: sortByScoreThenDeadline(stretch, now),
        excludedCount,
        totalEvaluated: programs.length,
        weights: { ...SCORING_WEIGHTS }
    };
}
