import { Bookmark, ChevronDown, GitCompare } from 'lucide-react';
import {
    formatDaysLeftLabel,
    getDaysLeft,
    type Program
} from '@globalintern/shared';
import { useShortlistStore } from '../../store/useShortlistStore';
import { useProgramStore } from '../../store/useProgramStore';
import { MAX_COMPARE, useCompareStore } from '../../store/useCompareStore';
import { getProgramCoverImage } from '../../lib/programImages';

interface ProgramCardProps {
    program: Program;
    onOpenDetails: (program: Program) => void;
}

const COUNTRY_CODES: Record<string, string> = {
    'Europe (Multi-country)': 'EU',
    Sweden: 'SE',
    'United States': 'US',
    Japan: 'JP',
    Switzerland: 'CH',
    Netherlands: 'NL',
    France: 'FR',
    Austria: 'AT',
    'Global (Remote)': 'GL',
    Global: 'GL',
    'United Kingdom': 'UK',
    Canada: 'CA',
    Germany: 'DE',
    Singapore: 'SG'
};

export default function ProgramCard({ program, onOpenDetails }: ProgramCardProps) {
    const saved = useShortlistStore((s) => Boolean(s.entries[program.id]));
    const toggleSave = useShortlistStore((s) => s.toggleSave);

    const selectedIds = useCompareStore((s) => s.selectedIds);
    const toggleCompare = useCompareStore((s) => s.toggleCompare);
    const isCompared = selectedIds.includes(program.id);
    const compareDisabled = !isCompared && selectedIds.length >= MAX_COMPARE;

    const eligibilityResult = useProgramStore((s) => s.eligibilityResult);
    const computedMatch = eligibilityResult
        ? [...eligibilityResult.strong, ...eligibilityResult.good, ...eligibilityResult.stretch].find(
              (item) => item.program.id === program.id
          )
        : undefined;

    const daysLeft = getDaysLeft(program.deadline, program.rolling);
    const daysLeftLabel = formatDaysLeftLabel(daysLeft);
    const cgpaDisplay = program.minCgpa > 0 ? `${program.minCgpa.toFixed(1)}+` : 'Open';
    const coverImage = getProgramCoverImage(program.id);
    const codeBadge = COUNTRY_CODES[program.country] ?? program.country.slice(0, 2).toUpperCase();

    return (
        <div className="program-card-stage netflix-card-slot h-full">
            <article
                onClick={() => onOpenDetails(program)}
                className="program-card-popover netflix-card p-5 flex flex-col justify-between gap-4 h-full cursor-pointer"
            >
                {/* Photo Backdrop + Scrim */}
                <div aria-hidden="true" className="netflix-card-media">
                    <img src={coverImage} alt="" className="netflix-card-bg" loading="lazy" />
                    <div className="netflix-card-scrim" />
                </div>

                {/* Top Row matching Stitch Export: Title left + 2-letter Country Pill right */}
                <div className="flex items-start justify-between gap-3 relative z-10">
                    <h3 className="font-display text-base font-bold text-white leading-snug line-clamp-2">
                        {program.name}
                    </h3>

                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA] px-2 py-0.5 rounded-full border border-[#262626] bg-[#0D0D0D]/90 shrink-0">
                        {codeBadge}
                    </span>
                </div>

                {/* Bottom spacer for clean photo-backed resting card */}
                <div className="relative z-10 mt-auto pt-12 flex items-center justify-end text-[10px] font-mono">
                    {saved && (
                        <span className="px-2 py-0.5 rounded-full bg-[#FF5A00]/20 border border-[#FF5A00]/50 text-[#FF5A00] font-bold">
                            SAVED
                        </span>
                    )}
                </div>

                {/* Hover-Expand Preview Panel (Desktop fine-pointer; touch users tap card to open drawer) */}
                <div
                    className="netflix-preview-panel p-4 space-y-3"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => onOpenDetails(program)}
                                className="px-3.5 py-1.5 rounded-full bg-[#FF5A00] hover:bg-[#FF6E1F] text-white font-display text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
                            >
                                <span>Details</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => toggleSave(program.id)}
                                aria-label={saved ? `Remove ${program.name} from shortlist` : `Save ${program.name} to shortlist`}
                                title={saved ? 'Saved to shortlist' : 'Save to shortlist'}
                                className={`w-8 h-8 rounded-full border inline-flex items-center justify-center transition-colors ${
                                    saved
                                        ? 'border-[#FF5A00]/70 bg-[#FF5A00]/20 text-[#FF5A00]'
                                        : 'border-[#262626] bg-[#1C1C1C] hover:border-[#52525B] text-[#FAFAFA]'
                                }`}
                            >
                                <Bookmark size={13} className={saved ? 'fill-[#FF5A00]' : ''} />
                            </button>

                            <button
                                type="button"
                                disabled={compareDisabled}
                                onClick={() => toggleCompare(program.id)}
                                aria-label={`Compare ${program.name}`}
                                title={compareDisabled ? `Max ${MAX_COMPARE} programs can be compared` : isCompared ? 'Remove from compare' : 'Add to compare'}
                                className={`w-8 h-8 rounded-full border inline-flex items-center justify-center transition-colors disabled:opacity-40 ${
                                    isCompared
                                        ? 'border-[#FF5A00]/70 bg-[#FF5A00]/20 text-[#FF5A00]'
                                        : 'border-[#262626] bg-[#1C1C1C] hover:border-[#52525B] text-[#FAFAFA]'
                                }`}
                            >
                                <GitCompare size={13} />
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={() => onOpenDetails(program)}
                            aria-label={`More info for ${program.name}`}
                            className="w-8 h-8 rounded-full border border-[#262626] bg-[#1C1C1C] hover:border-[#52525B] text-[#A1A1AA] hover:text-white inline-flex items-center justify-center transition-colors"
                        >
                            <ChevronDown size={14} />
                        </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tabular-nums">
                        {computedMatch && (
                            <span className="font-bold text-[#6EE7B7]">
                                {computedMatch.score}% Match
                            </span>
                        )}
                        <span className={`px-2 py-0.5 rounded-full border ${
                            program.funded
                                ? 'border-[#10B981]/35 bg-[#10B981]/10 text-[#6EE7B7]'
                                : 'border-[#262626] text-[#A1A1AA]'
                        }`}>
                            {program.funded ? 'Funded' : 'Verify funding'}
                        </span>
                        <span className="text-[#FAFAFA]">CGPA {cgpaDisplay}</span>
                        <span className="text-[#A1A1AA]">{daysLeftLabel}</span>
                    </div>

                    <div className="text-[11px] text-[#A1A1AA] truncate">
                        {program.country} · {program.type} · {program.duration}
                    </div>
                </div>
            </article>
        </div>
    );
}
