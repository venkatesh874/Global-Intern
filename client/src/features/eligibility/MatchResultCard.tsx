import { motion } from 'framer-motion';
import {
    AlertTriangle,
    Bookmark,
    CheckCircle2,
    Clock,
    ExternalLink,
    GitCompare
} from 'lucide-react';
import {
    formatDaysLeftLabel,
    formatDeadlineDate,
    getDaysLeft,
    getDeadlineUrgency,
    type ScoredProgram
} from '@globalintern/shared';
import { useShortlistStore } from '../../store/useShortlistStore';
import { MAX_COMPARE, useCompareStore } from '../../store/useCompareStore';
import { URGENCY_STYLES } from '../../lib/urgency';

interface MatchResultCardProps {
    scored: ScoredProgram;
    rank?: number;
    isTopMatch?: boolean;
}

const TIER_COLORS = {
    strong: { text: 'text-[#6EE7B7]', stroke: '#10B981' },
    good: { text: 'text-[#FCD34D]', stroke: '#F59E0B' },
    stretch: { text: 'text-[#FF8542]', stroke: '#FF5A00' }
} as const;

const DIFFICULTY_STYLES = {
    Accessible: 'border-[#10B981]/35 bg-[#10B981]/10 text-[#6EE7B7]',
    Competitive: 'border-[#3F3F46] bg-[#18181B] text-[#FAFAFA]',
    Challenging: 'border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#FCD34D]',
    Reach: 'border-[#FF5A00]/45 bg-[#FF5A00]/12 text-[#FF8542]'
} as const;

function BreakdownBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
    const pct = Math.round((value / max) * 100);
    return (
        <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] font-mono tabular-nums">
                <span className="uppercase text-[#71717A]">{label}</span>
                <span className="text-[#FAFAFA] font-bold">{value}/{max}</span>
            </div>
            <div className="h-1.5 bg-[#262626] overflow-hidden">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full"
                    style={{ backgroundColor: color }}
                />
            </div>
        </div>
    );
}

export default function MatchResultCard({ scored, rank, isTopMatch = false }: MatchResultCardProps) {
    const { program, score, tier, difficulty, breakdown, reasons, missing } = scored;

    const saved = useShortlistStore((s) => Boolean(s.entries[program.id]));
    const toggleSave = useShortlistStore((s) => s.toggleSave);

    const selectedIds = useCompareStore((s) => s.selectedIds);
    const toggleCompare = useCompareStore((s) => s.toggleCompare);
    const isCompared = selectedIds.includes(program.id);
    const compareDisabled = !isCompared && selectedIds.length >= MAX_COMPARE;

    const daysLeft = getDaysLeft(program.deadline, program.rolling);
    const urgency = getDeadlineUrgency(daysLeft);
    const tierStyle = TIER_COLORS[tier];

    const radius = 24;
    const circumference = 2 * Math.PI * radius;
    const targetOffset = circumference - (score / 100) * circumference;

    const innerContent = (
        <article className={`p-5 sm:p-6 flex flex-col gap-4 h-full ${isTopMatch ? 'rotating-edge-inner' : 'bento-card'}`}>
            {/* Header Row */}
            <div className="flex items-start gap-4">
                <div className="relative w-14 h-14 shrink-0 flex items-center justify-center" aria-label={`Match score ${score} out of 100`}>
                    <svg className="w-14 h-14 -rotate-90" viewBox="0 0 60 60">
                        <circle cx="30" cy="30" r={radius} fill="none" stroke="#262626" strokeWidth="4.5" />
                        <motion.circle
                            cx="30"
                            cy="30"
                            r={radius}
                            fill="none"
                            stroke={isTopMatch ? '#FF5A00' : tierStyle.stroke}
                            strokeWidth="4.5"
                            strokeLinecap="butt"
                            strokeDasharray={circumference}
                            initial={{ strokeDashoffset: circumference }}
                            animate={{ strokeDashoffset: targetOffset }}
                            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                        />
                    </svg>
                    <span className={`absolute font-display text-sm font-bold tabular-nums ${isTopMatch ? 'text-white' : tierStyle.text}`}>
                        {score}
                    </span>
                </div>

                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                        {isTopMatch && (
                            <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-[#FF5A00] text-white">
                                #1 Match
                            </span>
                        )}
                        {!isTopMatch && typeof rank === 'number' && (
                            <span className="font-mono text-[10px] font-bold px-2 py-0.5 border border-[#262626] text-[#71717A] tabular-nums">
                                #{rank}
                            </span>
                        )}
                        <span className={`font-mono text-[10px] font-bold px-2 py-0.5 border ${DIFFICULTY_STYLES[difficulty]}`}>
                            {difficulty}
                        </span>
                        <span className={`font-mono text-[10px] font-bold px-2 py-0.5 border inline-flex items-center gap-1 tabular-nums ${URGENCY_STYLES[urgency]}`}>
                            <Clock size={9} />
                            {formatDaysLeftLabel(daysLeft)}
                        </span>
                    </div>

                    <h4 className="font-display text-base sm:text-lg font-bold text-white leading-snug">
                        {program.name}
                    </h4>
                    <p className="font-mono text-[11px] text-[#71717A] mt-0.5">
                        {program.countryFlag} {program.country} · {formatDeadlineDate(program.deadline, program.rolling)}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => toggleSave(program.id)}
                    aria-label={saved ? `Remove ${program.name} from shortlist` : `Save ${program.name} to shortlist`}
                    className={`p-2 border transition-colors shrink-0 ${
                        saved
                            ? 'border-[#FF5A00]/60 bg-[#FF5A00]/15 text-[#FF5A00]'
                            : 'border-[#262626] text-[#71717A] hover:text-white'
                    }`}
                >
                    <Bookmark size={14} className={saved ? 'fill-[#FF5A00]' : ''} />
                </button>
            </div>

            {/* Ranked Breakdown Bars */}
            <div className="grid sm:grid-cols-2 gap-x-5 gap-y-2.5 pt-1">
                <BreakdownBar label="CGPA" value={breakdown.cgpa} max={50} color="#10B981" />
                <BreakdownBar label="Branch" value={breakdown.branch} max={20} color="#6366F1" />
                <BreakdownBar label="English" value={breakdown.english} max={15} color="#38BDF8" />
                <BreakdownBar label="Research" value={breakdown.research} max={15} color="#FF5A00" />
            </div>

            {/* Why you match & What's missing */}
            <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-[#262626] text-xs">
                {reasons.length > 0 && (
                    <div className="space-y-1.5">
                        <div className="font-mono text-[10px] uppercase tracking-wider text-[#6EE7B7] font-bold">
                            Why you match
                        </div>
                        <ul className="space-y-1 text-[#D4D4D8]">
                            {reasons.map((r, i) => (
                                <li key={i} className="flex items-start gap-1.5">
                                    <CheckCircle2 size={12} className="text-[#10B981] shrink-0 mt-0.5" />
                                    <span>{r}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {missing.length > 0 && (
                    <div className="space-y-1.5">
                        <div className="font-mono text-[10px] uppercase tracking-wider text-[#FF8542] font-bold">
                            What's missing
                        </div>
                        <ul className="space-y-1 text-[#FDBA74]">
                            {missing.map((m, i) => (
                                <li key={i} className="flex items-start gap-1.5">
                                    <AlertTriangle size={12} className="text-[#FF5A00] shrink-0 mt-0.5" />
                                    <span>{m}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="pt-3 border-t border-[#262626] flex items-center justify-between gap-2 text-xs">
                <label
                    className={`inline-flex items-center gap-1.5 font-mono text-[11px] select-none ${
                        compareDisabled
                            ? 'text-[#52525B] cursor-not-allowed'
                            : isCompared
                                ? 'text-[#FF5A00] font-bold'
                                : 'text-[#A1A1AA] hover:text-white'
                    }`}
                >
                    <input
                        type="checkbox"
                        checked={isCompared}
                        disabled={compareDisabled}
                        onChange={() => toggleCompare(program.id)}
                        className="w-3.5 h-3.5 accent-[#FF5A00]"
                    />
                    <GitCompare size={12} />
                    <span>{isCompared ? 'Selected' : 'Compare'}</span>
                </label>

                <a
                    href={program.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-[11px] font-bold uppercase tracking-wider text-white hover:text-[#FF5A00] inline-flex items-center gap-1 transition-colors"
                >
                    <span>Official Site</span>
                    <ExternalLink size={12} />
                </a>
            </div>
        </article>
    );

    if (isTopMatch) {
        return <div className="rotating-edge">{innerContent}</div>;
    }

    return innerContent;
}
