import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, GitCompare, Trash2, X } from 'lucide-react';
import {
    formatDaysLeftLabel,
    formatDeadlineDate,
    getDaysLeft,
    getDeadlineUrgency,
    type Program
} from '@globalintern/shared';
import { useCompareStore } from '../../store/useCompareStore';
import { useProgramStore } from '../../store/useProgramStore';
import { URGENCY_STYLES } from '../../lib/urgency';

export default function CompareModal() {
    const isOpen = useCompareStore((s) => s.isOpen);
    const selectedIds = useCompareStore((s) => s.selectedIds);
    const setOpen = useCompareStore((s) => s.setOpen);
    const removeCompare = useCompareStore((s) => s.removeCompare);
    const programs = useProgramStore((s) => s.programs);

    const compared = selectedIds
        .map((id) => programs.find((p) => p.id === id))
        .filter((p): p is Program => Boolean(p));

    const numericStipends = compared
        .map((p) => p.stipendMonthlyUsd)
        .filter((v): v is number => v !== null && v > 0);
    const highestStipend = numericStipends.length >= 2 ? Math.max(...numericStipends) : null;

    const lowestCgpa = compared.length >= 2 ? Math.min(...compared.map((p) => p.minCgpa)) : null;

    const upcomingDays = compared
        .map((p) => getDaysLeft(p.deadline, p.rolling))
        .filter((d): d is number => d !== null && d >= 0);
    const nearestDeadline = upcomingDays.length >= 2 ? Math.min(...upcomingDays) : null;

    const bestCellClass = 'bg-[#10B981]/12 border border-[#10B981]/45 text-[#6EE7B7] font-bold';

    return (
        <AnimatePresence>
            {isOpen && compared.length >= 2 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setOpen(false)}
                    className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-xs flex items-end md:items-center justify-center p-2 md:p-6"
                >
                    {/* Thin rotating multi-hue gradient border strictly on active Compare drawer */}
                    <motion.div
                        initial={{ y: 32, scale: 0.98, opacity: 0 }}
                        animate={{ y: 0, scale: 1, opacity: 1 }}
                        exit={{ y: 32, scale: 0.98, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        onClick={(e) => e.stopPropagation()}
                        className="rotating-edge w-full max-w-5xl max-h-[88vh] flex flex-col"
                    >
                        <div className="rotating-edge-inner flex flex-col max-h-[calc(88vh-3px)] overflow-hidden">
                            <div className="flex items-center justify-between px-6 py-4 border-b border-[#262626]">
                                <div className="flex items-center gap-2.5">
                                    <GitCompare size={17} className="text-[#FF5A00]" />
                                    <h3 className="font-display text-xl font-bold text-white">
                                        Side-by-Side Comparison
                                    </h3>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    aria-label="Close comparison modal"
                                    className="w-9 h-9 border border-[#262626] hover:border-white text-[#A1A1AA] hover:text-white flex items-center justify-center transition-colors"
                                >
                                    <X size={16} />
                                </button>
                            </div>

                            <div className="px-6 py-2.5 border-b border-[#262626] font-mono text-[10px] uppercase tracking-wider text-[#71717A] flex items-center gap-2">
                                <span className="w-2.5 h-2.5 bg-[#10B981]/60 border border-[#10B981]" />
                                Best comparable value highlighted (highest numeric stipend, lowest CGPA cutoff, nearest deadline)
                            </div>

                            <div className="overflow-x-auto overflow-y-auto flex-1 p-4 md:p-6">
                                <table className="w-full min-w-[620px] border-separate border-spacing-2 text-xs">
                                    <thead>
                                        <tr>
                                            <th className="w-36 text-left p-3 text-[10px] font-mono uppercase tracking-widest text-[#71717A] sticky left-0 bg-[#111111] z-10">
                                                Attribute
                                            </th>
                                            {compared.map((p) => (
                                                <th key={p.id} className="p-3.5 text-left border border-[#262626] bg-[#161616] align-top">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div>
                                                            <div className="font-display font-bold text-sm text-white leading-snug">
                                                                {p.countryFlag} {p.name}
                                                            </div>
                                                            <div className="font-mono text-[10px] text-[#71717A] font-normal mt-0.5">
                                                                {p.org}
                                                            </div>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => removeCompare(p.id)}
                                                            aria-label={`Remove ${p.name} from comparison`}
                                                            className="text-[#71717A] hover:text-[#FF5A00] p-1"
                                                        >
                                                            <Trash2 size={13} />
                                                        </button>
                                                    </div>
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td className="p-3 font-mono text-[#A1A1AA] font-bold sticky left-0 bg-[#111111]">COUNTRY</td>
                                            {compared.map((p) => (
                                                <td key={p.id} className="p-3 border border-[#262626] bg-[#0D0D0D] text-[#FAFAFA]">
                                                    {p.countryFlag} {p.country} ({p.region})
                                                </td>
                                            ))}
                                        </tr>
                                        <tr>
                                            <td className="p-3 font-mono text-[#A1A1AA] font-bold sticky left-0 bg-[#111111]">TYPE</td>
                                            {compared.map((p) => (
                                                <td key={p.id} className="p-3 border border-[#262626] bg-[#0D0D0D] text-[#FAFAFA]">
                                                    {p.type}
                                                </td>
                                            ))}
                                        </tr>
                                        <tr>
                                            <td className="p-3 font-mono text-[#A1A1AA] font-bold sticky left-0 bg-[#111111]">STIPEND</td>
                                            {compared.map((p) => {
                                                const isBest = highestStipend !== null && p.stipendMonthlyUsd === highestStipend;
                                                return (
                                                    <td key={p.id} className={`p-3 ${isBest ? bestCellClass : 'border border-[#262626] bg-[#0D0D0D] text-[#FAFAFA]'}`}>
                                                        {p.stipend}
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                        <tr>
                                            <td className="p-3 font-mono text-[#A1A1AA] font-bold sticky left-0 bg-[#111111]">DURATION</td>
                                            {compared.map((p) => (
                                                <td key={p.id} className="p-3 border border-[#262626] bg-[#0D0D0D] text-[#FAFAFA]">
                                                    {p.duration}
                                                </td>
                                            ))}
                                        </tr>
                                        <tr>
                                            <td className="p-3 font-mono text-[#A1A1AA] font-bold sticky left-0 bg-[#111111]">MIN CGPA</td>
                                            {compared.map((p) => {
                                                const isBest = lowestCgpa !== null && p.minCgpa === lowestCgpa;
                                                return (
                                                    <td key={p.id} className={`p-3 font-mono tabular-nums ${isBest ? bestCellClass : 'border border-[#262626] bg-[#0D0D0D] text-[#FAFAFA]'}`}>
                                                        {p.minCgpa > 0 ? p.minCgpa.toFixed(1) : 'Open'}
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                        <tr>
                                            <td className="p-3 font-mono text-[#A1A1AA] font-bold sticky left-0 bg-[#111111]">DEADLINE</td>
                                            {compared.map((p) => {
                                                const d = getDaysLeft(p.deadline, p.rolling);
                                                const urgency = getDeadlineUrgency(d);
                                                const isBest = nearestDeadline !== null && d === nearestDeadline;
                                                return (
                                                    <td key={p.id} className={`p-3 tabular-nums ${isBest ? bestCellClass : 'border border-[#262626] bg-[#0D0D0D] text-[#FAFAFA]'}`}>
                                                        <div className="font-mono">{formatDeadlineDate(p.deadline, p.rolling)}</div>
                                                        <span className={`inline-block mt-1 font-mono text-[10px] font-bold px-2 py-0.5 border ${URGENCY_STYLES[urgency]}`}>
                                                            {formatDaysLeftLabel(d)}
                                                        </span>
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                        <tr>
                                            <td className="p-3 font-mono text-[#A1A1AA] font-bold sticky left-0 bg-[#111111]">FUNDED</td>
                                            {compared.map((p) => (
                                                <td key={p.id} className="p-3 border border-[#262626] bg-[#0D0D0D] text-[#FAFAFA]">
                                                    {p.funded ? 'Yes (stipend / funding)' : 'Verify / self-funded'}
                                                </td>
                                            ))}
                                        </tr>
                                        <tr>
                                            <td className="p-3 font-mono text-[#A1A1AA] font-bold sticky left-0 bg-[#111111]">BRANCHES</td>
                                            {compared.map((p) => (
                                                <td key={p.id} className="p-3 border border-[#262626] bg-[#0D0D0D] text-[#FAFAFA]">
                                                    {p.eligibleBranches.join(', ')}
                                                </td>
                                            ))}
                                        </tr>
                                        <tr>
                                            <td className="p-3 font-mono text-[#A1A1AA] font-bold sticky left-0 bg-[#111111]">CHECKLIST</td>
                                            {compared.map((p) => (
                                                <td key={p.id} className="p-3 border border-[#262626] bg-[#0D0D0D] text-[#FAFAFA] font-mono tabular-nums">
                                                    {p.checklist.length} items
                                                </td>
                                            ))}
                                        </tr>
                                        <tr>
                                            <td className="p-3 font-mono text-[#A1A1AA] font-bold sticky left-0 bg-[#111111]">LINK</td>
                                            {compared.map((p) => (
                                                <td key={p.id} className="p-3 border border-[#262626] bg-[#0D0D0D]">
                                                    <a
                                                        href={p.officialUrl}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center gap-1 font-mono font-bold text-[#FF5A00] hover:text-white transition-colors"
                                                    >
                                                        Official Site
                                                        <ExternalLink size={12} />
                                                    </a>
                                                </td>
                                            ))}
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
