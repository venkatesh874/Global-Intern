import type { Program } from './program.types';

export type DeadlineUrgency = 'urgent' | 'soon' | 'comfortable' | 'rolling' | 'passed';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

/**
 * Computes whole days remaining until an ISO deadline date (YYYY-MM-DD).
 * Returns null for rolling or missing deadlines.
 */
export function getDaysLeft(
    deadline: string | Date | null | undefined,
    rolling?: boolean,
    now: Date = new Date()
): number | null {
    if (rolling || !deadline) return null;

    const target = deadline instanceof Date
        ? new Date(deadline.getFullYear(), deadline.getMonth(), deadline.getDate())
        : parseIsoDateLocal(deadline);

    if (!target || Number.isNaN(target.getTime())) return null;

    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((target.getTime() - today.getTime()) / MS_PER_DAY);
}

function parseIsoDateLocal(value: string): Date | null {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
    if (match) {
        const year = Number(match[1]);
        const month = Number(match[2]) - 1;
        const day = Number(match[3]);
        return new Date(year, month, day);
    }
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return null;
    return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

/**
 * Color-coding bucket for deadline urgency:
 * - urgent: < 30 days left (red)
 * - soon: 30 to 59 days left (amber)
 * - comfortable: >= 60 days left (green)
 * - rolling: rolling / variable deadline (neutral)
 * - passed: negative days left
 */
export function getDeadlineUrgency(daysLeft: number | null): DeadlineUrgency {
    if (daysLeft === null) return 'rolling';
    if (daysLeft < 0) return 'passed';
    if (daysLeft < 30) return 'urgent';
    if (daysLeft < 60) return 'soon';
    return 'comfortable';
}

export function formatDeadlineDate(deadline: string | Date | null | undefined, rolling?: boolean): string {
    if (rolling || !deadline) return 'Rolling / Varies';
    const date = deadline instanceof Date ? deadline : parseIsoDateLocal(deadline);
    if (!date || Number.isNaN(date.getTime())) return 'Verify on official site';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDaysLeftLabel(daysLeft: number | null): string {
    if (daysLeft === null) return 'Rolling';
    if (daysLeft < 0) return 'Closed';
    if (daysLeft === 0) return 'Due today';
    if (daysLeft === 1) return '1 day left';
    return `${daysLeft} days left`;
}

export function sortProgramsByNearestDeadline(programs: Program[], now: Date = new Date()): Program[] {
    return [...programs].sort((a, b) => {
        const da = getDaysLeft(a.deadline, a.rolling, now);
        const db = getDaysLeft(b.deadline, b.rolling, now);

        // Rolling deadlines go after dated upcoming deadlines
        if (da === null && db === null) return a.name.localeCompare(b.name);
        if (da === null) return 1;
        if (db === null) return -1;

        // Past deadlines go after upcoming deadlines (but before rolling)
        if (da < 0 && db >= 0) return 1;
        if (db < 0 && da >= 0) return -1;

        return da - db;
    });
}
