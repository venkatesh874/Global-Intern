import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import {
    formatDaysLeftLabel,
    getDaysLeft,
    getDeadlineUrgency,
    sortProgramsByNearestDeadline
} from '@globalintern/shared';
import { useProgramStore } from '../../store/useProgramStore';
import { URGENCY_STYLES } from '../../lib/urgency';

export default function Hero() {
    const programs = useProgramStore((s) => s.programs);

    const metrics = useMemo(() => {
        const countries = new Set(programs.map((p) => p.country)).size;
        const dueSoon = programs.filter((p) => {
            const d = getDaysLeft(p.deadline, p.rolling);
            return d !== null && d >= 0 && d < 60;
        }).length;
        const funded = programs.filter((p) => p.funded).length;
        const upcomingTop = sortProgramsByNearestDeadline(
            programs.filter((p) => {
                const d = getDaysLeft(p.deadline, p.rolling);
                return d !== null && d >= 0;
            })
        ).slice(0, 3);

        return { total: programs.length, countries, dueSoon, funded, upcomingTop };
    }, [programs]);

    const sampleScore = 92;
    const radius = 34;
    const circumference = 2 * Math.PI * radius;
    const targetOffset = circumference - (sampleScore / 100) * circumference;

    return (
        <section className="relative overflow-hidden border-b border-[#262626]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-10 relative z-10">
                {/* ── Oversized Tight-Tracked Display Stack ── */}
                <div className="relative pb-6 sm:pb-10">
                    {/* Row 1: discover + editorial blurb */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 items-end gap-4">
                        <motion.div
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                            className="lg:col-span-7 select-none"
                        >
                            <div className="font-display font-bold text-[#FAFAFA] leading-[0.86] tracking-[-0.055em] text-[clamp(3.2rem,9.2vw,7.8rem)]">
                                discover
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="lg:col-span-5 lg:pb-2 max-w-md"
                        >
                            <p className="text-sm sm:text-[15px] leading-relaxed text-[#D97742] font-medium">
                                {metrics.total} curated international research fellowships &amp; scholarships across {metrics.countries} countries. Score your profile with a deterministic 0–100 Smart Match engine, compare up to 3 options, and track deadlines locally—no account or database required.
                            </p>
                        </motion.div>
                    </div>

                    {/* Row 2: Aurora CTA bar + Match. */}
                    <div className="mt-2 grid grid-cols-1 lg:grid-cols-12 items-center gap-4">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.45, delay: 0.15 }}
                            className="lg:col-span-5"
                        >
                            <Link
                                to="/smart-match"
                                className="aurora-cta-btn rounded-xl text-white px-6 sm:px-8 h-16 sm:h-20 flex items-center justify-between gap-4 group"
                            >
                                <span className="font-display font-bold text-base sm:text-xl tracking-tight">
                                    Check Match Score
                                </span>
                                <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider">
                                    <span className="hidden sm:inline-block w-14 h-[1.5px] bg-white/80 group-hover:w-20 transition-all" />
                                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                                </span>
                            </Link>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="lg:col-span-7 flex items-baseline gap-1 sm:gap-2 select-none"
                        >
                            <span className="font-display font-bold text-[#FAFAFA] leading-[0.86] tracking-[-0.055em] text-[clamp(3.2rem,9.2vw,7.8rem)]">
                                Match
                            </span>
                            <span className="inline-block w-3.5 h-3.5 sm:w-5 sm:h-5 rounded-full bg-[#FF5A00] mb-1 sm:mb-2 shrink-0" />
                        </motion.div>
                    </div>

                    {/* Row 3: conquer (gradient text) */}
                    <div className="mt-1 flex items-end justify-between gap-4">
                        <motion.div
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.25 }}
                            className="select-none"
                        >
                            <span className="aurora-gradient-text font-display font-bold leading-[0.92] tracking-[-0.055em] text-[clamp(3.2rem,9.2vw,7.8rem)]">
                                conquer
                            </span>
                        </motion.div>
                    </div>
                </div>

                {/* ── 3-Column Dark Bento Strip Wrapped in Rotating Conic Border ── */}
                <div className="rotating-edge">
                    <div className="rotating-edge-inner grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-[#262626]">
                        {/* Column 1: Smart Match */}
                        <div className="p-6 flex flex-col justify-between gap-5">
                            <span className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                                Smart Match
                            </span>

                            <div className="flex items-center gap-5">
                                <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                                    <svg className="w-20 h-20 -rotate-90" viewBox="0 0 84 84" aria-label="Sample match score ring 92 out of 100">
                                        <circle cx="42" cy="42" r={radius} fill="none" stroke="#262626" strokeWidth="5.5" />
                                        <motion.circle
                                            cx="42"
                                            cy="42"
                                            r={radius}
                                            fill="none"
                                            stroke="#EC4899"
                                            strokeWidth="5.5"
                                            strokeLinecap="round"
                                            strokeDasharray={circumference}
                                            initial={{ strokeDashoffset: circumference }}
                                            animate={{ strokeDashoffset: targetOffset }}
                                            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
                                        />
                                    </svg>
                                    <span className="absolute font-display text-xl font-bold text-white tabular-nums">
                                        {sampleScore}
                                    </span>
                                </div>

                                <div className="space-y-1">
                                    <div className="font-display text-sm font-bold text-white">Profile Fit Score</div>
                                    <p className="text-xs text-[#A1A1AA] leading-relaxed">
                                        Check how your CGPA, branch, and research match {metrics.total} programs.
                                    </p>
                                </div>
                            </div>

                            <Link
                                to="/smart-match"
                                className="font-mono text-xs text-[#FF5A00] hover:text-white inline-flex items-center gap-1.5 transition-colors"
                            >
                                <span>Run audit</span>
                                <ArrowRight size={13} />
                            </Link>
                        </div>

                        {/* Column 2: Next Deadlines */}
                        <div className="p-6 flex flex-col justify-between gap-4">
                            <span className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                                Next Deadlines
                            </span>

                            <div className="space-y-2.5">
                                {metrics.upcomingTop.map((p) => {
                                    const days = getDaysLeft(p.deadline, p.rolling);
                                    const urgency = getDeadlineUrgency(days);
                                    return (
                                        <a
                                            key={p.id}
                                            href="#programs"
                                            className="flex items-center justify-between gap-3 group"
                                        >
                                            <span className="text-xs font-semibold text-[#FAFAFA] group-hover:text-[#FF5A00] transition-colors truncate">
                                                {p.countryFlag} {p.name}
                                            </span>
                                            <span className={`font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 tabular-nums ${URGENCY_STYLES[urgency]}`}>
                                                {formatDaysLeftLabel(days)}
                                            </span>
                                        </a>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Column 3: Global Stats */}
                        <div className="p-6 flex flex-col justify-between gap-5">
                            <span className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                                Global Stats
                            </span>

                            <div className="grid grid-cols-2 gap-4 tabular-nums">
                                <div>
                                    <div className="font-display text-2xl sm:text-3xl font-bold text-white leading-none">
                                        {metrics.total}
                                    </div>
                                    <div className="font-mono text-[10px] text-[#71717A] mt-1">Programs</div>
                                </div>
                                <div>
                                    <div className="font-display text-2xl sm:text-3xl font-bold text-white leading-none">
                                        {metrics.countries}
                                    </div>
                                    <div className="font-mono text-[10px] text-[#71717A] mt-1">Countries</div>
                                </div>
                                <div>
                                    <div className="font-display text-2xl sm:text-3xl font-bold text-[#FF5A00] leading-none">
                                        {metrics.dueSoon}
                                    </div>
                                    <div className="font-mono text-[10px] text-[#71717A] mt-1">Due &lt;60d</div>
                                </div>
                                <div>
                                    <div className="font-display text-2xl sm:text-3xl font-bold text-[#10B981] leading-none">
                                        {metrics.funded}
                                    </div>
                                    <div className="font-mono text-[10px] text-[#71717A] mt-1">Funded</div>
                                </div>
                            </div>

                            <Link
                                to="/roadmap#globe-section"
                                className="font-mono text-xs text-[#A1A1AA] hover:text-white inline-flex items-center gap-1.5 transition-colors"
                            >
                                <span>Destination globe</span>
                                <ArrowRight size={13} />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
