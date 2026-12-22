import { create } from 'zustand';

export const MAX_COMPARE = 3;

interface CompareState {
    selectedIds: string[];
    isOpen: boolean;
    toggleCompare: (programId: string) => void;
    removeCompare: (programId: string) => void;
    clearCompare: () => void;
    setOpen: (open: boolean) => void;
}

export const useCompareStore = create<CompareState>((set) => ({
    selectedIds: [],
    isOpen: false,

    toggleCompare: (programId) => {
        set((state) => {
            if (state.selectedIds.includes(programId)) {
                return {
                    selectedIds: state.selectedIds.filter((id) => id !== programId)
                };
            }
            if (state.selectedIds.length >= MAX_COMPARE) {
                return state;
            }
            return {
                selectedIds: [...state.selectedIds, programId]
            };
        });
    },

    removeCompare: (programId) => {
        set((state) => {
            const next = state.selectedIds.filter((id) => id !== programId);
            return {
                selectedIds: next,
                isOpen: next.length >= 2 ? state.isOpen : false
            };
        });
    },

    clearCompare: () => set({ selectedIds: [], isOpen: false }),

    setOpen: (open) => set({ isOpen: open })
}));
