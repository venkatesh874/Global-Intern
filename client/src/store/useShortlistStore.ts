import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ApplicationStatus =
    | 'Saved'
    | 'Applying'
    | 'Submitted'
    | 'Result Received';

export const APPLICATION_STATUSES: ApplicationStatus[] = [
    'Saved',
    'Applying',
    'Submitted',
    'Result Received'
];

export interface ShortlistEntry {
    programId: string;
    status: ApplicationStatus;
    checkedItems: string[];
    savedAt: string;
}

interface ShortlistState {
    entries: Record<string, ShortlistEntry>;
    toggleSave: (programId: string) => void;
    remove: (programId: string) => void;
    setStatus: (programId: string, status: ApplicationStatus) => void;
    toggleChecklistItem: (programId: string, item: string) => void;
    isSaved: (programId: string) => boolean;
}

export const useShortlistStore = create<ShortlistState>()(
    persist(
        (set, get) => ({
            entries: {},

            toggleSave: (programId) => {
                set((state) => {
                    const next = { ...state.entries };
                    if (next[programId]) {
                        delete next[programId];
                    } else {
                        next[programId] = {
                            programId,
                            status: 'Saved',
                            checkedItems: [],
                            savedAt: new Date().toISOString()
                        };
                    }
                    return { entries: next };
                });
            },

            remove: (programId) => {
                set((state) => {
                    const next = { ...state.entries };
                    delete next[programId];
                    return { entries: next };
                });
            },

            setStatus: (programId, status) => {
                set((state) => {
                    const existing = state.entries[programId];
                    if (!existing) return state;
                    return {
                        entries: {
                            ...state.entries,
                            [programId]: { ...existing, status }
                        }
                    };
                });
            },

            toggleChecklistItem: (programId, item) => {
                set((state) => {
                    const existing = state.entries[programId];
                    if (!existing) return state;
                    const hasItem = existing.checkedItems.includes(item);
                    const checkedItems = hasItem
                        ? existing.checkedItems.filter((i) => i !== item)
                        : [...existing.checkedItems, item];
                    return {
                        entries: {
                            ...state.entries,
                            [programId]: { ...existing, checkedItems }
                        }
                    };
                });
            },

            isSaved: (programId) => Boolean(get().entries[programId])
        }),
        {
            name: 'globalintern-shortlist-v1'
        }
    )
);
