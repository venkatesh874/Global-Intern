import { AnimatePresence, motion } from 'framer-motion';
import { GitCompare, X } from 'lucide-react';
import { useCompareStore } from '../../store/useCompareStore';

export default function CompareBar() {
    const selectedIds = useCompareStore((s) => s.selectedIds);
    const setOpen = useCompareStore((s) => s.setOpen);
    const clearCompare = useCompareStore((s) => s.clearCompare);

    const visible = selectedIds.length >= 2;

    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    initial={{ y: 80, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 80, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md"
                >
                    <div className="bg-[#111111] border border-[#3F3F46] px-4 py-3 flex items-center justify-between gap-4 shadow-[0_20px_50px_rgba(0,0,0,0.85)]">
                        <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-white tabular-nums">
                            <GitCompare size={15} className="text-[#FF5A00]" />
                            <span>Compare {selectedIds.length} programs</span>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={clearCompare}
                                aria-label="Clear comparison selection"
                                className="p-1.5 border border-[#262626] text-[#A1A1AA] hover:text-white"
                            >
                                <X size={14} />
                            </button>
                            <button
                                type="button"
                                onClick={() => setOpen(true)}
                                className="bg-[#FF5A00] hover:bg-[#FF6E1F] text-white px-4 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors"
                            >
                                Compare
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
