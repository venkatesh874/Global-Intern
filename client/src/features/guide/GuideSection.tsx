import { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import './GuideSection.css';

const GUIDE_STEPS = [
    {
        step: '01',
        title: 'Research & Shortlist',
        summary: 'Filter by region, branch, and CGPA to pick 5–8 realistic programs.',
        detail: 'Balance ambitious reach programs with strong fits in My Shortlist.'
    },
    {
        step: '02',
        title: 'Build Your Resume',
        summary: 'Keep a clean 1–2 page CV focused on labs and shipped projects.',
        detail: 'Highlight research outputs, GitHub links, publications, and measurable impact.'
    },
    {
        step: '03',
        title: 'Write a Strong SOP',
        summary: 'Connect your past work to a specific host professor or lab.',
        detail: 'Show what you bring and why this lab fits your research trajectory.'
    },
    {
        step: '04',
        title: 'Get LORs Early',
        summary: 'Ask 2–3 professors 6–8 weeks before the earliest deadline.',
        detail: 'Share your CV, transcript, SOP draft, and a clear deadline list.'
    },
    {
        step: '05',
        title: 'Apply & Track',
        summary: 'Submit 1–2 weeks early and check off every required document.',
        detail: 'Move statuses from Saved → Applying → Submitted → Result Received.'
    },
    {
        step: '06',
        title: 'Visa & Travel',
        summary: 'Start visa paperwork 2–3 months before departure.',
        detail: 'Prepare passport, invitation letter, NOC, and funding confirmation.'
    }
];

export default function GuideSection() {
    const [activeStepIdx, setActiveStepIdx] = useState(0);

    return (
        <section id="guide" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-10">
            <div>
                <h1 className="font-display text-4xl sm:text-5xl font-bold text-white leading-tight">
                    Execution <span className="aurora-gradient-text">Plan</span><span className="text-[#FF5A00]">.</span>
                </h1>
            </div>

            {/* Horizontal Scrollable 01–06 Step Cards (snap-x proximity + edge mask) */}
            <div className="scroll-track-mask flex overflow-x-auto snap-x snap-proximity gap-4 pb-3 px-2">
                {GUIDE_STEPS.map((s, idx) => {
                    const isActive = idx === activeStepIdx;
                    return (
                        <button
                            key={s.step}
                            type="button"
                            onClick={() => setActiveStepIdx(idx)}
                            className={`snap-start shrink-0 w-[300px] sm:w-[360px] text-left p-6 flex flex-col justify-between gap-6 rounded-2xl transition-all relative overflow-hidden ${
                                isActive ? 'track-card-active' : 'track-card-inactive'
                            }`}
                        >
                            {isActive && (
                                <span
                                    aria-hidden="true"
                                    className="roadmap-accent-bar absolute top-0 left-0 right-0 h-[2px] bg-[#FF5A00]"
                                />
                            )}
                            <div className="space-y-2.5">
                                <h3 className="font-display text-lg font-bold text-white">
                                    {s.title}
                                </h3>
                                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                                    {s.summary}
                                </p>
                                <p className="text-xs text-[#71717A] leading-relaxed">
                                    {s.detail}
                                </p>
                            </div>
                            <div className="flex items-end justify-between">
                                <span className={`font-mono text-[10px] uppercase tracking-widest ${isActive ? 'text-[#FF5A00] font-bold' : 'text-[#71717A]'}`}>
                                    {isActive ? 'Active Focus' : 'Click to highlight'}
                                </span>
                                <span className={`font-display text-3xl font-bold tabular-nums leading-none ${
                                    isActive ? 'text-[#FF5A00]' : 'text-[#A1A1AA]'
                                }`}>
                                    {s.step}
                                </span>
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* SOP Do / Don't Two-Column Bento Cards */}
            <div className="grid md:grid-cols-2 gap-6">
                <div className="bento-card p-6 sm:p-7 space-y-4 overflow-hidden">
                    <div aria-hidden="true" className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-[#38BDF8] via-[#10B981] to-transparent" />
                    <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#38BDF8]">
                        <CheckCircle2 size={15} className="text-[#38BDF8]" />
                        <span>SOP Golden Rules — DO</span>
                    </div>
                    <ul className="space-y-2.5 text-sm text-[#D4D4D8]">
                        <li className="flex items-start gap-2.5">
                            <CheckCircle2 size={14} className="text-[#10B981] shrink-0 mt-1" />
                            <span>Mention a specific paper or project of the host professor</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                            <CheckCircle2 size={14} className="text-[#10B981] shrink-0 mt-1" />
                            <span>Connect your past work directly to what their lab studies now</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                            <CheckCircle2 size={14} className="text-[#10B981] shrink-0 mt-1" />
                            <span>State what you can contribute, not only what you hope to gain</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                            <CheckCircle2 size={14} className="text-[#10B981] shrink-0 mt-1" />
                            <span>Keep it concise (typically 500–800 words unless specified)</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                            <CheckCircle2 size={14} className="text-[#10B981] shrink-0 mt-1" />
                            <span>Tailor every SOP individually for each program</span>
                        </li>
                    </ul>
                </div>

                <div className="bento-card p-6 sm:p-7 space-y-4 overflow-hidden">
                    <div aria-hidden="true" className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-[#EC4899] via-[#FF5A00] to-transparent" />
                    <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#F472B6]">
                        <XCircle size={15} className="text-[#F472B6]" />
                        <span>Common Mistakes — DON'T</span>
                    </div>
                    <ul className="space-y-2.5 text-sm text-[#D4D4D8]">
                        <li className="flex items-start gap-2.5">
                            <XCircle size={14} className="text-[#FF5A00] shrink-0 mt-1" />
                            <span>Copy-paste a generic template across different fellowships</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                            <XCircle size={14} className="text-[#FF5A00] shrink-0 mt-1" />
                            <span>Repeat every bullet of your resume without narrative context</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                            <XCircle size={14} className="text-[#FF5A00] shrink-0 mt-1" />
                            <span>Rely on clichés like "I have always been passionate about..."</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                            <XCircle size={14} className="text-[#FF5A00] shrink-0 mt-1" />
                            <span>Wait until the final week to request recommendation letters</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                            <XCircle size={14} className="text-[#FF5A00] shrink-0 mt-1" />
                            <span>Submit without proofreading carefully at least three times</span>
                        </li>
                    </ul>
                </div>
            </div>
        </section>
    );
}
