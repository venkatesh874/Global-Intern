import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ArrowRight,
    Bookmark,
    ChevronDown,
    ChevronUp,
    Clock,
    ExternalLink,
    Trash2
} from 'lucide-react';
import {
    formatDaysLeftLabel,
    formatDeadlineDate,
    getDaysLeft,
    getDeadlineUrgency,
    sortProgramsByNearestDeadline,
    type Program
} from '@globalintern/shared';
import { useProgramStore } from '../../store/useProgramStore';
import {
    APPLICATION_STATUSES,
    useShortlistStore,
    type ApplicationStatus
} from '../../store/useShortlistStore';
import { URGENCY_STYLES } from '../../lib/urgency';

export default function ShortlistSection() {
    const programs = useProgramStore((s) => s.programs);
    const entries = useShortlistStore((s) => s.entries);
    const setStatus = useShortlistStore((s) => s.setStatus);
    const toggleChecklistItem = useShortlistStore((s) => s.toggleChecklistItem);
    const remove = useShortlistStore((s) => s.remove);

    const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

    const savedPrograms = useMemo(() => {
        const list = programs.filter((p) => Boolean(entries[p.id]));
        return sortProgramsByNearestDeadline(list);
    }, [programs, entries]);

    const toggleExpand = (id: string) => {
        setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const statusClass = (status: ApplicationStatus) => {
        switch (status) {
            case 'Submitted':
                return 'border-[#6366F1]/50 bg-[#6366F1]/12 text-[#C7D2FE]';
            case 'Applying':
                return 'border-[#FF5A00]/50 bg-[#FF5A00]/12 text-[#FF8542]';
            case 'Result Received':
                return 'border-[#10B981]/45 bg-[#10B981]/12 text-[#6EE7B7]';
            default:
                return 'border-[#262626] bg-[#0D0D0D] text-[#FAFAFA]';
        }
    };

    return (
        <section id="shortlist" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full">
            <div className="mb-10">
                <h1 className="font-display text-4xl sm:text-5xl font-bold text-white leading-tight">
                    My <span className="aurora-gradient-text">Shortlist</span><span className="text-[#FF5A00]">.</span>
                </h1>
            </div>

            {savedPrograms.length === 0 ? (
                <div className="bento-card p-12 text-center flex flex-col items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl border border-[#A855F7]/35 bg-[#A855F7]/10 flex items-center justify-center text-[#C084FC]">
                        <Bookmark size={22} />
                    </div>
                    <h3 className="font-display text-xl font-bold text-white">No saved programs yet</h3>
                    <Link
                        to="/#programs"
                        className="mt-1 aurora-cta-btn rounded-full text-white px-6 py-2.5 font-mono text-xs font-bold uppercase tracking-widest inline-flex items-center gap-2"
                    >
                        <span>Browse {programs.length} Programs</span>
                        <ArrowRight size={14} />
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {savedPrograms.map((program: Program) => {
                        const entry = entries[program.id];
                        if (!entry) return null;

                        const daysLeft = getDaysLeft(program.deadline, program.rolling);
                        const urgency = getDeadlineUrgency(daysLeft);
                        const isExpanded = Boolean(expandedIds[program.id]);

                        const totalChecklist = program.checklist.length;
                        const completedCount = program.checklist.filter((item) =>
                            entry.checkedItems.includes(item)
                        ).length;
                        const progressPct = totalChecklist > 0
                            ? Math.round((completedCount / totalChecklist) * 100)
                            : 0;

                        return (
                            <motion.div
                                key={program.id}
                                layout
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bento-card overflow-hidden"
                            >
                                <div className="p-5 flex flex-col md:flex-row md:items-center gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                            <span className={`font-mono text-[10px] font-bold px-2 py-0.5 border inline-flex items-center gap-1 tabular-nums ${URGENCY_STYLES[urgency]}`}>
                                                <Clock size={9} />
                                                {formatDaysLeftLabel(daysLeft)}
                                            </span>
                                            <span className="font-mono text-[11px] text-[#71717A] tabular-nums">
                                                {formatDeadlineDate(program.deadline, program.rolling)}
                                            </span>
                                        </div>

                                        <h3 className="font-display text-lg font-bold text-white leading-snug truncate">
                                            {program.countryFlag} {program.name}
                                        </h3>
                                        <p className="text-xs text-[#A1A1AA] truncate">
                                            {program.org} · {program.country}
                                        </p>

                                        <div className="mt-3 flex items-center gap-3 max-w-xs">
                                            <div className="flex-1 h-1.5 bg-[#262626] overflow-hidden">
                                                <div
                                                    className="h-full bg-[#10B981] transition-all duration-300"
                                                    style={{ width: `${progressPct}%` }}
                                                />
                                            </div>
                                            <span className="font-mono text-[10px] font-bold text-[#A1A1AA] tabular-nums shrink-0">
                                                {completedCount}/{totalChecklist} DONE
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                                        <select
                                            aria-label={`Application status for ${program.name}`}
                                            value={entry.status}
                                            onChange={(e) => setStatus(program.id, e.target.value as ApplicationStatus)}
                                            className={`px-3 py-2 font-mono text-[11px] font-bold border focus:outline-none ${statusClass(entry.status)}`}
                                        >
                                            {APPLICATION_STATUSES.map((st) => (
                                                <option key={st} value={st} className="bg-[#111111] text-white">
                                                    {st}
                                                </option>
                                            ))}
                                        </select>

                                        <button
                                            type="button"
                                            onClick={() => toggleExpand(program.id)}
                                            className="px-3 py-2 border border-[#262626] hover:border-white text-xs font-mono font-bold text-white inline-flex items-center gap-1 transition-colors"
                                        >
                                            <span>Checklist</span>
                                            {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                                        </button>

                                        <a
                                            href={program.officialUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            aria-label={`Open official site for ${program.name}`}
                                            className="p-2 border border-[#262626] hover:border-[#FF5A00] text-[#A1A1AA] hover:text-[#FF5A00] transition-colors"
                                        >
                                            <ExternalLink size={14} />
                                        </a>

                                        <button
                                            type="button"
                                            onClick={() => remove(program.id)}
                                            aria-label={`Remove ${program.name} from shortlist`}
                                            className="p-2 border border-[#262626] hover:border-[#FF5A00] text-[#71717A] hover:text-[#FF5A00] transition-colors"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>

                                <AnimatePresence initial={false}>
                                    {isExpanded && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.2 }}
                                            className="border-t border-[#262626] bg-[#0D0D0D] overflow-hidden"
                                        >
                                            <div className="p-5 space-y-3">
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#71717A] tabular-nums">
                                                        Application Checklist ({progressPct}% complete)
                                                    </span>
                                                    {program.deadlineNote && (
                                                        <span className="font-mono text-[10px] text-[#FF8542]">
                                                            {program.deadlineNote}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="grid sm:grid-cols-2 gap-2">
                                                    {program.checklist.map((item) => {
                                                        const checked = entry.checkedItems.includes(item);
                                                        return (
                                                            <label
                                                                key={item}
                                                                className={`flex items-center gap-2.5 px-3 py-2 border text-xs transition-colors ${
                                                                    checked
                                                                        ? 'border-[#10B981]/35 bg-[#10B981]/10 text-[#6EE7B7] line-through'
                                                                        : 'border-[#262626] bg-[#131313] text-[#FAFAFA] hover:border-[#3F3F46]'
                                                                }`}
                                                            >
                                                                <input
                                                                    type="checkbox"
                                                                    checked={checked}
                                                                    onChange={() => toggleChecklistItem(program.id, item)}
                                                                    className="w-3.5 h-3.5 accent-[#10B981] shrink-0"
                                                                />
                                                                <span>{item}</span>
                                                            </label>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
