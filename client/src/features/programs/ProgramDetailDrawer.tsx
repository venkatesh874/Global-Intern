import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
    Bookmark,
    Calendar,
    CheckCircle2,
    Clock,
    ExternalLink,
    GitCompare,
    GraduationCap,
    X
} from 'lucide-react';
import {
    formatDaysLeftLabel,
    formatDeadlineDate,
    getDaysLeft,
    getDeadlineUrgency,
    type Program
} from '@globalintern/shared';
import { useShortlistStore } from '../../store/useShortlistStore';
import { MAX_COMPARE, useCompareStore } from '../../store/useCompareStore';
import { URGENCY_STYLES } from '../../lib/urgency';

interface ProgramDetailDrawerProps {
    program: Program | null;
    onClose: () => void;
}

export default function ProgramDetailDrawer({ program, onClose }: ProgramDetailDrawerProps) {
    const saved = useShortlistStore((s) => (program ? Boolean(s.entries[program.id]) : false));
    const toggleSave = useShortlistStore((s) => s.toggleSave);

    const selectedIds = useCompareStore((s) => s.selectedIds);
    const toggleCompare = useCompareStore((s) => s.toggleCompare);
    const isCompared = program ? selectedIds.includes(program.id) : false;
    const compareDisabled = !isCompared && selectedIds.length >= MAX_COMPARE;

    useEffect(() => {
        if (!program) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [program, onClose]);

    const daysLeft = program ? getDaysLeft(program.deadline, program.rolling) : null;
    const urgency = getDeadlineUrgency(daysLeft);

    const drawerContent = (
        <AnimatePresence>
            {program && (
                <div className="fixed inset-0 z-[90] flex justify-end" role="dialog" aria-modal="true" aria-label={program.name}>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/75 backdrop-blur-[2px]"
                    />

                    <motion.aside
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', stiffness: 360, damping: 36 }}
                        className="relative z-10 w-full max-w-lg h-full bg-[#111111] border-l border-[#262626] flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="px-6 py-5 flex items-start justify-between gap-4 border-b border-[#262626]">
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2 mb-2.5">
                                    <span className={`font-mono text-[10px] font-bold px-2 py-0.5 border inline-flex items-center gap-1 tabular-nums ${URGENCY_STYLES[urgency]}`}>
                                        <Clock size={10} />
                                        {formatDaysLeftLabel(daysLeft)}
                                    </span>
                                    <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 border border-[#262626] text-[#A1A1AA]">
                                        {program.type}
                                    </span>
                                </div>
                                <h3 className="font-display text-2xl font-bold text-white leading-snug">
                                    {program.name}
                                </h3>
                                <p className="text-xs font-mono text-[#A1A1AA] mt-1">
                                    {program.countryFlag} {program.org} · {program.country}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close program details"
                                className="w-9 h-9 border border-[#262626] hover:border-white text-[#A1A1AA] hover:text-white flex items-center justify-center shrink-0 transition-colors"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {/* Body */}
                        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
                            <p className="text-sm text-[#D4D4D8] leading-relaxed">
                                {program.description}
                            </p>

                            {/* 2x2 Hairline Metric Grid */}
                            <div className="grid grid-cols-2 border border-[#262626] divide-x divide-y divide-[#262626] bg-[#0D0D0D]">
                                <div className="p-3.5">
                                    <div className="font-mono text-[10px] uppercase text-[#71717A]">Deadline</div>
                                    <div className="text-xs font-mono font-bold text-white mt-1.5 flex items-center gap-1.5 tabular-nums">
                                        <Calendar size={12} className="text-[#FF5A00]" />
                                        {formatDeadlineDate(program.deadline, program.rolling)}
                                    </div>
                                </div>
                                <div className="p-3.5">
                                    <div className="font-mono text-[10px] uppercase text-[#71717A]">Min CGPA</div>
                                    <div className="text-xs font-mono font-bold text-white mt-1.5 flex items-center gap-1.5 tabular-nums">
                                        <GraduationCap size={13} className="text-[#A1A1AA]" />
                                        {program.minCgpa > 0 ? `${program.minCgpa.toFixed(1)} / 10` : 'Open'}
                                    </div>
                                </div>
                                <div className="p-3.5">
                                    <div className="font-mono text-[10px] uppercase text-[#71717A]">Duration</div>
                                    <div className="text-xs font-mono font-bold text-white mt-1.5">{program.duration}</div>
                                </div>
                                <div className="p-3.5">
                                    <div className="font-mono text-[10px] uppercase text-[#71717A]">Funding</div>
                                    <div className={`text-xs font-mono font-bold mt-1.5 ${program.funded ? 'text-[#6EE7B7]' : 'text-[#A1A1AA]'}`}>
                                        {program.funded ? 'Funded / Stipend' : 'Verify funding'}
                                    </div>
                                </div>
                            </div>

                            {/* Eligibility Spec */}
                            <div className="border border-[#262626] bg-[#0D0D0D] p-4 space-y-2 text-xs">
                                <div className="font-mono text-[10px] uppercase tracking-widest text-[#71717A] pb-2 border-b border-[#262626]">
                                    Eligibility Specification
                                </div>
                                <div className="text-[#D4D4D8] pt-1">
                                    <span className="text-[#71717A] font-mono">MIN YEAR:</span> {program.minYear} (Years: {program.eligibleYears.join(', ')})
                                </div>
                                <div className="text-[#D4D4D8]">
                                    <span className="text-[#71717A] font-mono">BRANCHES:</span> {program.eligibleBranches.join(', ')}
                                </div>
                                <div className="text-[#D4D4D8]">
                                    <span className="text-[#71717A] font-mono">ENGLISH:</span> {program.englishRequired ? 'Proof required' : 'Flexible'}
                                </div>
                                <div className="text-[#D4D4D8]">
                                    <span className="text-[#71717A] font-mono">RESEARCH EXP:</span> {program.researchExperiencePreferred ? 'Preferred' : 'Not required'}
                                </div>
                                <div className="text-[#D4D4D8]">
                                    <span className="text-[#71717A] font-mono">STIPEND:</span> {program.stipend}
                                </div>
                                {program.deadlineNote && (
                                    <p className="text-[11px] font-mono text-[#FF8542] pt-1">
                                        {program.deadlineNote}
                                    </p>
                                )}
                            </div>

                            {/* Checklist */}
                            <div className="border border-[#262626] bg-[#0D0D0D] p-4 space-y-3">
                                <div className="font-mono text-[10px] uppercase tracking-widest text-[#71717A]">
                                    Application Checklist ({program.checklist.length})
                                </div>
                                <ul className="space-y-2">
                                    {program.checklist.map((item, idx) => (
                                        <li key={idx} className="flex items-start gap-2.5 text-xs text-[#D4D4D8]">
                                            <CheckCircle2 size={14} className="text-[#10B981] shrink-0 mt-0.5" />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="px-6 py-4 border-t border-[#262626] bg-[#0D0D0D] flex flex-wrap items-center gap-2.5">
                            <button
                                type="button"
                                onClick={() => toggleSave(program.id)}
                                className={`px-4 py-2.5 border text-xs font-mono font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors ${
                                    saved
                                        ? 'border-[#10B981]/50 bg-[#10B981]/10 text-[#6EE7B7]'
                                        : 'border-[#262626] text-[#FAFAFA] hover:border-white'
                                }`}
                            >
                                <Bookmark size={13} className={saved ? 'fill-[#6EE7B7]' : ''} />
                                <span>{saved ? 'Saved' : 'Save'}</span>
                            </button>

                            <button
                                type="button"
                                disabled={compareDisabled}
                                onClick={() => toggleCompare(program.id)}
                                className={`px-4 py-2.5 border text-xs font-mono font-bold uppercase tracking-wider inline-flex items-center gap-1.5 disabled:opacity-40 transition-colors ${
                                    isCompared
                                        ? 'border-[#FF5A00]/60 bg-[#FF5A00]/15 text-[#FF8542]'
                                        : 'border-[#262626] text-[#FAFAFA] hover:border-white'
                                }`}
                            >
                                <GitCompare size={13} />
                                <span>{isCompared ? 'Comparing' : 'Compare'}</span>
                            </button>

                            <a
                                href={program.officialUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="flex-1 bg-[#FF5A00] hover:bg-[#FF6E1F] text-white px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors"
                            >
                                <span>Official Site</span>
                                <ExternalLink size={13} />
                            </a>
                        </div>
                    </motion.aside>
                </div>
            )}
        </AnimatePresence>
    );

    return typeof document !== 'undefined' ? createPortal(drawerContent, document.body) : drawerContent;
}
