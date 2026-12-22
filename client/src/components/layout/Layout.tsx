import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Bookmark, GitCompare } from 'lucide-react';
import { useShortlistStore } from '../../store/useShortlistStore';
import { useCompareStore } from '../../store/useCompareStore';

export default function Layout() {
    const savedCount = useShortlistStore((s) => Object.keys(s.entries).length);
    const compareCount = useCompareStore((s) => s.selectedIds.length);
    const setCompareOpen = useCompareStore((s) => s.setOpen);
    const navigate = useNavigate();

    const handleCompareClick = () => {
        if (compareCount >= 2) {
            setCompareOpen(true);
        } else {
            navigate('/#programs');
        }
    };

    const navLinkClass = ({ isActive }: { isActive: boolean }) =>
        `transition-colors ${
            isActive ? 'text-white font-bold' : 'text-[#A1A1AA] hover:text-white'
        }`;

    return (
        <div className="min-h-screen bg-[#0D0D0D] text-[#FAFAFA] flex flex-col selection:bg-[#FF5A00] selection:text-white relative z-10">
            {/* Obsidian Top Navbar */}
            <header className="sticky top-0 z-40 bg-[#0D0D0D]/85 backdrop-blur-md border-b border-[#262626]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
                    <NavLink to="/" className="flex items-center gap-2.5 shrink-0 group">
                        <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-white">
                            GlobalIntern<span className="text-[#FF5A00]">.</span>
                        </span>
                    </NavLink>

                    {/* Desktop 4-Screen Navigation */}
                    <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-xs font-display uppercase tracking-wider">
                        <NavLink to="/" end className={navLinkClass}>
                            Directory
                        </NavLink>
                        <NavLink to="/smart-match" className={navLinkClass}>
                            Smart Match
                        </NavLink>
                        <NavLink to="/shortlist" className={navLinkClass}>
                            {({ isActive }) => (
                                <span className={`inline-flex items-center gap-1.5 ${isActive ? 'text-white font-bold' : ''}`}>
                                    <span>Shortlist</span>
                                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                                        savedCount > 0
                                            ? 'bg-[#FF5A00] text-white'
                                            : 'bg-[#262626] text-[#A1A1AA]'
                                    }`}>
                                        {savedCount}
                                    </span>
                                </span>
                            )}
                        </NavLink>
                        <NavLink to="/roadmap" className={navLinkClass}>
                            Roadmap
                        </NavLink>
                    </nav>

                    {/* Right Pill CTA */}
                    <div className="flex items-center gap-2.5 shrink-0">
                        <NavLink
                            to="/shortlist"
                            className="md:hidden px-2.5 py-1.5 rounded-full border border-[#262626] text-xs font-mono font-bold text-[#FAFAFA] inline-flex items-center gap-1.5"
                            aria-label={`Shortlist (${savedCount})`}
                        >
                            <Bookmark size={12} className={savedCount > 0 ? 'fill-[#FF5A00] text-[#FF5A00]' : 'text-[#A1A1AA]'} />
                            <span className="tabular-nums">{savedCount}</span>
                        </NavLink>

                        <button
                            type="button"
                            onClick={handleCompareClick}
                            className="aurora-cta-btn rounded-full text-white px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider inline-flex items-center gap-1.5"
                        >
                            <GitCompare size={13} />
                            <span className="tabular-nums">Compare ({compareCount})</span>
                        </button>
                    </div>
                </div>
            </header>

            <main className="flex-1">
                <Outlet />
            </main>

            {/* Footer */}
            <footer className="mt-16 border-t border-[#262626] bg-[#0D0D0D]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div>
                        <div className="font-display font-bold text-lg text-white">
                            GlobalIntern<span className="text-[#FF5A00]">.</span>
                        </div>
                        <p className="text-xs text-[#71717A] mt-1">
                            30 curated research fellowships · Verify exact stipends &amp; deadlines on official sites.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-6 text-xs font-display uppercase tracking-wider text-[#A1A1AA]">
                        <NavLink to="/" end className="hover:text-white transition-colors">Directory</NavLink>
                        <NavLink to="/smart-match" className="hover:text-white transition-colors">Smart Match</NavLink>
                        <NavLink to="/shortlist" className="hover:text-white transition-colors">Shortlist</NavLink>
                        <NavLink to="/roadmap" className="hover:text-white transition-colors">Roadmap</NavLink>
                        <NavLink to="/roadmap#globe-section" className="hover:text-white transition-colors">Globe</NavLink>
                    </div>

                    <div className="text-[11px] font-mono text-[#71717A]">
                        Deterministic · Offline-Ready
                    </div>
                </div>
            </footer>
        </div>
    );
}
