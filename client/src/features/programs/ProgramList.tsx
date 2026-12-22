import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpDown, Search, X } from 'lucide-react';
import { sortProgramsByNearestDeadline, type Program } from '@globalintern/shared';
import { useProgramStore } from '../../store/useProgramStore';
import ProgramCard from './ProgramCard';
import ProgramDetailDrawer from './ProgramDetailDrawer';
import './ProgramList.css';

type SortOption = 'deadline' | 'cgpa' | 'name';

const FILTER_OPTIONS = [
    { id: 'all', label: 'All' },
    { id: 'Research', label: 'Research' },
    { id: 'Internship', label: 'Internships' },
    { id: 'Fellowship', label: 'Fellowships' },
    { id: 'Scholarship', label: 'Scholarships' },
    { id: 'Open Source', label: 'Open Source' },
    { id: 'funded', label: 'Funded Only' },
    { id: 'Europe', label: 'Europe' },
    { id: 'North America', label: 'USA / Canada' },
    { id: 'Asia', label: 'Asia' },
    { id: 'UK', label: 'UK' },
    { id: 'Global', label: 'Global' }
];

export default function ProgramList() {
    const programs = useProgramStore((s) => s.programs);
    const [activeFilter, setActiveFilter] = useState('all');
    const [sortBy, setSortBy] = useState<SortOption>('deadline');
    const [query, setQuery] = useState('');
    const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);

    const filteredPrograms = useMemo(() => {
        const q = query.trim().toLowerCase();
        const list = programs.filter((p) => {
            const matchesFilter =
                activeFilter === 'all'
                    ? true
                    : activeFilter === 'funded'
                        ? p.funded
                        : p.type === activeFilter || p.region === activeFilter;

            if (!matchesFilter) return false;
            if (!q) return true;

            return (
                p.name.toLowerCase().includes(q) ||
                p.org.toLowerCase().includes(q) ||
                p.country.toLowerCase().includes(q) ||
                p.region.toLowerCase().includes(q) ||
                p.type.toLowerCase().includes(q) ||
                p.eligibleBranches.some((b) => b.toLowerCase().includes(q))
            );
        });

        if (sortBy === 'cgpa') {
            return [...list].sort((a, b) => a.minCgpa - b.minCgpa || a.name.localeCompare(b.name));
        }
        if (sortBy === 'name') {
            return [...list].sort((a, b) => a.name.localeCompare(b.name));
        }
        return sortProgramsByNearestDeadline(list);
    }, [programs, activeFilter, sortBy, query]);

    return (
        <section id="programs" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
            {/* Header Row */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                <div>
                    <h2 className="font-display text-3xl sm:text-5xl font-bold text-white leading-tight">
                        Global Index<span className="text-[#FF5A00]">.</span>
                    </h2>
                </div>

                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#262626] bg-[#131313] text-xs font-mono text-[#A1A1AA] shrink-0">
                    <ArrowUpDown size={13} className="text-[#FF5A00]" />
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as SortOption)}
                        aria-label="Sort programs"
                        className="bg-transparent text-white font-bold focus:outline-none"
                    >
                        <option value="deadline" className="bg-[#111111] text-white">Nearest Deadline</option>
                        <option value="cgpa" className="bg-[#111111] text-white">Lowest Min CGPA</option>
                        <option value="name" className="bg-[#111111] text-white">Alphabetical (A–Z)</option>
                    </select>
                </label>
            </div>

            {/* Active Search Bar with Soft Violet/Indigo Ambient Glow (Image 3) */}
            <div className="max-w-3xl mb-6">
                <div className="ambient-search-wrap">
                    <div className="ambient-search-bar rounded-full flex items-center px-5 py-3 gap-3">
                        <Search size={17} className="text-[#C4B5FD] shrink-0" />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search CERN, DAAD, Switzerland, Computer Science, Physics..."
                            aria-label="Search programs"
                            className="flex-1 bg-transparent text-sm text-white placeholder:text-[#A1A1AA] focus:outline-none"
                        />
                        {query && (
                            <button
                                type="button"
                                onClick={() => setQuery('')}
                                aria-label="Clear search"
                                className="text-[#A1A1AA] hover:text-white p-1"
                            >
                                <X size={15} />
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Compact Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 mb-5">
                {FILTER_OPTIONS.map((opt) => {
                    const isActive = activeFilter === opt.id;
                    return (
                        <button
                            key={opt.id}
                            type="button"
                            onClick={() => setActiveFilter(opt.id)}
                            className={`relative px-3.5 py-1.5 rounded-full font-mono text-[11px] font-bold uppercase tracking-wider border transition-colors ${
                                isActive
                                    ? 'border-[#FF5A00] text-white'
                                    : 'bg-[#131313] border-[#262626] text-[#A1A1AA] hover:text-white hover:border-[#3F3F46]'
                            }`}
                        >
                            {isActive && (
                                <motion.span
                                    layoutId="obsidianFilterPill"
                                    className="absolute inset-0 rounded-full bg-[#FF5A00] -z-0"
                                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                />
                            )}
                            <span className="relative z-10">{opt.label}</span>
                        </button>
                    );
                })}
            </div>

            {/* 3-Column Dark Bento Grid */}
            {filteredPrograms.length === 0 ? (
                <div className="bento-card p-12 text-center space-y-3">
                    <h3 className="font-display text-xl font-bold text-white">No matching programs</h3>
                    <p className="text-xs font-mono text-[#71717A]">Clear your search query or switch back to ALL.</p>
                    <button
                        type="button"
                        onClick={() => {
                            setQuery('');
                            setActiveFilter('all');
                        }}
                        className="mt-2 px-5 py-2 border border-[#FF5A00] text-[#FF5A00] hover:bg-[#FF5A00] hover:text-white font-mono text-xs font-bold uppercase tracking-wider transition-colors"
                    >
                        Reset Filters
                    </button>
                </div>
            ) : (
                <motion.div id="programs-grid" layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    <AnimatePresence mode="popLayout">
                        {filteredPrograms.map((p) => (
                            <motion.div
                                key={p.id}
                                layout
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.96 }}
                                transition={{ duration: 0.22 }}
                                className="h-full"
                            >
                                <ProgramCard program={p} onOpenDetails={setSelectedProgram} />
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </motion.div>
            )}

            <ProgramDetailDrawer program={selectedProgram} onClose={() => setSelectedProgram(null)} />
        </section>
    );
}
