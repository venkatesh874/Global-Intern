import { useState } from 'react';
import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    Loader2,
    SlidersHorizontal,
    WifiOff
} from 'lucide-react';
import { SCORING_WEIGHTS } from '@globalintern/shared';
import { useProgramStore } from '../../store/useProgramStore';
import MatchResultCard from './MatchResultCard';

function ObsidianToggle({
    checked,
    onChange,
    label
}: {
    checked: boolean;
    onChange: (next: boolean) => void;
    label: string;
}) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            onClick={() => onChange(!checked)}
            className={`w-full rounded-xl border px-3.5 py-3 flex items-center justify-between gap-3 text-left transition-colors ${
                checked
                    ? 'border-[#A855F7]/45 bg-[#191628]'
                    : 'border-[#262626] bg-[#0D0D0D] hover:border-[#3F3F46]'
            }`}
        >
            <span className="text-xs font-medium text-[#FAFAFA]">{label}</span>
            <span
                className={`relative w-10 h-5 rounded-full shrink-0 transition-colors p-0.5 ${
                    checked ? 'bg-gradient-to-r from-[#6366F1] to-[#A855F7]' : 'bg-[#27272A]'
                }`}
            >
                <span
                    className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                        checked ? 'translate-x-5' : 'translate-x-0'
                    }`}
                />
            </span>
        </button>
    );
}

export default function EligibilityForm() {
    const checkEligibility = useProgramStore((s) => s.checkEligibility);
    const eligibilityResult = useProgramStore((s) => s.eligibilityResult);
    const loading = useProgramStore((s) => s.eligibilityLoading);
    const error = useProgramStore((s) => s.eligibilityError);
    const isOffline = useProgramStore((s) => s.eligibilityOffline);
    const programCount = useProgramStore((s) => s.programs.length);

    const [formData, setFormData] = useState({
        year: '3',
        branch: 'Computer Science',
        cgpa: 8.5,
        english: true,
        region: 'Any',
        researchExperience: true
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        checkEligibility({
            ...formData,
            cgpa: Number(formData.cgpa)
        });
    };

    const totalMatches = eligibilityResult
        ? eligibilityResult.strong.length + eligibilityResult.good.length + eligibilityResult.stretch.length
        : 0;

    // Identify global #1 ranked match across tiers
    const topMatchId =
        eligibilityResult?.strong[0]?.program.id ??
        eligibilityResult?.good[0]?.program.id ??
        eligibilityResult?.stretch[0]?.program.id ??
        null;

    return (
        <section id="eligibility" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
            <div className="mb-10">
                <h1 className="font-display text-4xl sm:text-5xl font-bold text-white leading-tight">
                    Smart <span className="aurora-gradient-text">Match</span><span className="text-[#FF5A00]">.</span>
                </h1>
            </div>

            <div className="grid lg:grid-cols-12 gap-8 items-start">
                {/* Left Split Controls */}
                <div className="lg:col-span-5 lg:sticky lg:top-24 bento-card p-6 sm:p-7">
                    <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b border-[#262626]">
                        <div className="flex items-center gap-2">
                            <SlidersHorizontal size={16} className="text-[#FF5A00]" />
                            <h3 className="font-display text-lg font-bold text-white">Profile Matrix</h3>
                        </div>
                        <span className="font-mono text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-[#262626] text-[#A1A1AA]">
                            0–100 Scale
                        </span>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label htmlFor="sm-year" className="block font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA] mb-1.5">
                                    Year of Study
                                </label>
                                <select
                                    id="sm-year"
                                    value={formData.year}
                                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                                    className="w-full rounded-xl border border-[#262626] bg-[#0D0D0D] px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#A855F7]"
                                >
                                    <option value="1">1st Year</option>
                                    <option value="2">2nd Year</option>
                                    <option value="3">3rd Year</option>
                                    <option value="4">4th Year</option>
                                </select>
                            </div>

                            <div>
                                <label htmlFor="sm-region" className="block font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA] mb-1.5">
                                    Target Region
                                </label>
                                <select
                                    id="sm-region"
                                    value={formData.region}
                                    onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                                    className="w-full rounded-xl border border-[#262626] bg-[#0D0D0D] px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#A855F7]"
                                >
                                    <option value="Any">Any Region</option>
                                    <option value="Europe">Europe</option>
                                    <option value="North America">North America</option>
                                    <option value="Asia">Asia</option>
                                    <option value="UK">United Kingdom</option>
                                    <option value="Global">Global / Remote</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="sm-branch" className="block font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA] mb-1.5">
                                Major / Branch
                            </label>
                            <input
                                id="sm-branch"
                                type="text"
                                required
                                value={formData.branch}
                                onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                                placeholder="e.g. Computer Science, Electrical, Physics"
                                className="w-full rounded-xl border border-[#262626] bg-[#0D0D0D] px-3.5 py-2.5 text-sm text-white placeholder:text-[#52525B] focus:outline-none focus:border-[#A855F7]"
                            />
                        </div>

                        {/* CGPA Slider */}
                        <div className="space-y-2 pt-1">
                            <div className="flex items-center justify-between">
                                <label htmlFor="sm-cgpa" className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                                    CGPA (out of 10)
                                </label>
                                <input
                                    id="sm-cgpa"
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    max="10"
                                    required
                                    value={formData.cgpa}
                                    onChange={(e) => setFormData({ ...formData, cgpa: Number(e.target.value) })}
                                    className="w-20 rounded-full border border-[#262626] bg-[#0D0D0D] px-2.5 py-1 text-center font-mono font-bold text-sm text-white tabular-nums focus:outline-none focus:border-[#A855F7]"
                                />
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="10"
                                step="0.1"
                                value={formData.cgpa}
                                aria-label="CGPA slider"
                                onChange={(e) => setFormData({ ...formData, cgpa: Number(e.target.value) })}
                                className="obsidian-slider"
                            />
                            <div className="flex justify-between font-mono text-[10px] text-[#52525B] tabular-nums">
                                <span>0.0</span>
                                <span>5.0</span>
                                <span>7.5</span>
                                <span>10.0</span>
                            </div>
                        </div>

                        <div className="space-y-2 pt-1">
                            <ObsidianToggle
                                checked={formData.english}
                                onChange={(english) => setFormData({ ...formData, english })}
                                label="IELTS / TOEFL / MOI proof ready"
                            />
                            <ObsidianToggle
                                checked={formData.researchExperience}
                                onChange={(researchExperience) => setFormData({ ...formData, researchExperience })}
                                label="Prior research or open-source portfolio"
                            />
                        </div>

                        {/* Weight Spec */}
                        <div className="border border-[#262626] bg-[#0D0D0D] p-3.5 text-[11px] space-y-1.5">
                            <div className="font-mono text-[10px] uppercase tracking-wider text-white font-bold">
                                Exact Scoring Weights
                            </div>
                            <div className="grid grid-cols-2 gap-1 font-mono text-[10px] text-[#A1A1AA] tabular-nums">
                                <span>CGPA: <strong className="text-[#6EE7B7]">{SCORING_WEIGHTS.cgpa} pts</strong></span>
                                <span>Branch: <strong className="text-[#A5B4FC]">{SCORING_WEIGHTS.branch} pts</strong></span>
                                <span>English: <strong className="text-[#7DD3FC]">{SCORING_WEIGHTS.english} pts</strong></span>
                                <span>Research: <strong className="text-[#FF8542]">{SCORING_WEIGHTS.research} pts</strong></span>
                            </div>
                            <p className="text-[10px] text-[#71717A] leading-snug">
                                Hard filters exclude wrong year, wrong region, unaccepted branch, or CGPA &gt; 0.5 below cutoff.
                            </p>
                        </div>

                        {error && (
                            <div role="alert" className="border border-[#FF5A00]/50 bg-[#FF5A00]/10 text-[#FF8542] p-3 text-xs flex items-start gap-2">
                                <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                                <span>{error}</span>
                            </div>
                        )}

                        {/* Ambient Violet/Indigo Glow behind primary Match button */}
                        <div className="ambient-search-wrap pt-1">
                            <button
                                type="submit"
                                disabled={loading}
                                className="relative z-10 w-full aurora-cta-btn rounded-xl text-white py-3.5 px-6 font-mono text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 disabled:opacity-60"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 size={15} className="animate-spin" />
                                        <span>Calculating...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Run Smart Match</span>
                                        <ArrowRight size={15} />
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Right Ranked Results List */}
                <div className="lg:col-span-7 flex flex-col gap-6 min-h-[440px]">
                    {loading ? (
                        <div className="bento-card flex-1 min-h-[380px] flex flex-col items-center justify-center p-10 text-center">
                            <Loader2 size={30} className="animate-spin text-[#FF5A00] mb-3" />
                            <h4 className="font-display text-lg font-bold text-white">Scoring {programCount} programs…</h4>
                            <p className="text-xs font-mono text-[#71717A] mt-1">Trying API first, falling back locally if offline.</p>
                        </div>
                    ) : eligibilityResult ? (
                        <>
                            <div className="bento-card px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                                <div className="text-xs font-mono text-[#A1A1AA] tabular-nums">
                                    MATCHED <strong className="text-white">{totalMatches}</strong> / {eligibilityResult.totalEvaluated}
                                    <span className="text-[#71717A]"> · {eligibilityResult.excludedCount} EXCLUDED</span>
                                </div>
                                {isOffline && (
                                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase px-2.5 py-1 border border-[#10B981]/35 bg-[#10B981]/10 text-[#6EE7B7]">
                                        <WifiOff size={11} />
                                        Running in offline mode
                                    </span>
                                )}
                            </div>

                            {eligibilityResult.strong.length > 0 && (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="font-display text-xl font-bold text-white flex items-center gap-2">
                                            <CheckCircle2 size={18} className="text-[#10B981]" />
                                            Strong Match
                                        </h3>
                                        <span className="font-mono text-[10px] font-bold uppercase px-2.5 py-1 border border-[#10B981]/35 text-[#6EE7B7] tabular-nums">
                                            {eligibilityResult.strong.length} · Score 80+
                                        </span>
                                    </div>
                                    <div className="space-y-4">
                                        {eligibilityResult.strong.map((s, idx) => (
                                            <MatchResultCard
                                                key={s.program.id}
                                                scored={s}
                                                rank={idx + 1}
                                                isTopMatch={s.program.id === topMatchId}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {eligibilityResult.good.length > 0 && (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="font-display text-xl font-bold text-white">Good Match</h3>
                                        <span className="font-mono text-[10px] font-bold uppercase px-2.5 py-1 border border-[#F59E0B]/40 text-[#FCD34D] tabular-nums">
                                            {eligibilityResult.good.length} · Score 60–79
                                        </span>
                                    </div>
                                    <div className="space-y-4">
                                        {eligibilityResult.good.map((s, idx) => (
                                            <MatchResultCard
                                                key={s.program.id}
                                                scored={s}
                                                rank={eligibilityResult.strong.length + idx + 1}
                                                isTopMatch={s.program.id === topMatchId}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {eligibilityResult.stretch.length > 0 && (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="font-display text-xl font-bold text-white">Stretch</h3>
                                        <span className="font-mono text-[10px] font-bold uppercase px-2.5 py-1 border border-[#FF5A00]/45 text-[#FF8542] tabular-nums">
                                            {eligibilityResult.stretch.length} · Close fit
                                        </span>
                                    </div>
                                    <div className="space-y-4">
                                        {eligibilityResult.stretch.map((s, idx) => (
                                            <MatchResultCard
                                                key={s.program.id}
                                                scored={s}
                                                rank={eligibilityResult.strong.length + eligibilityResult.good.length + idx + 1}
                                                isTopMatch={s.program.id === topMatchId}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {totalMatches === 0 && (
                                <div className="bento-card p-10 text-center">
                                    <AlertTriangle size={26} className="text-[#FF5A00] mx-auto mb-3" />
                                    <h4 className="font-display text-lg font-bold text-white mb-1">
                                        No Programs Passed Hard Filters
                                    </h4>
                                    <p className="text-xs font-mono text-[#A1A1AA]">
                                        Switch region to Any, verify branch spelling, or adjust study year.
                                    </p>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="rotating-edge flex-1 min-h-[380px]">
                            <div className="rotating-edge-inner flex flex-col items-center justify-center p-10 text-center min-h-[377px]">
                                <div className="w-12 h-12 rounded-xl border border-[#262626] flex items-center justify-center text-white mb-4">
                                    <SlidersHorizontal size={20} />
                                </div>
                                <h4 className="font-display text-xl font-bold text-white mb-2">
                                    Awaiting Profile Matrix
                                </h4>
                                <p className="text-xs text-[#A1A1AA] max-w-sm leading-relaxed">
                                    Run Smart Match on the left to rank all eligible programs. Your <strong className="text-white">#1 match</strong> highlights with the rotating multi-hue gradient border.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
