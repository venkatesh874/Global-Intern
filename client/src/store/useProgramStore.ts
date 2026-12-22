import { create } from 'zustand';
import {
    PROGRAMS,
    evaluateEligibility,
    type EligibilityParams,
    type EligibilityResult,
    type Program
} from '@globalintern/shared';
import api, { hasConfiguredApi } from '../lib/axios';

interface ProgramState {
    programs: Program[];
    loadingPrograms: boolean;
    programsError: string | null;
    isOffline: boolean;
    fetchPrograms: () => Promise<void>;

    eligibilityResult: EligibilityResult | null;
    eligibilityLoading: boolean;
    eligibilityError: string | null;
    eligibilityOffline: boolean;
    lastParams: EligibilityParams | null;
    checkEligibility: (params: EligibilityParams) => Promise<void>;
}

export const useProgramStore = create<ProgramState>((set, get) => ({
    programs: PROGRAMS,
    loadingPrograms: false,
    programsError: null,
    isOffline: false,

    fetchPrograms: async () => {
        if (!hasConfiguredApi) {
            set({ programs: PROGRAMS, loadingPrograms: false, isOffline: true });
            return;
        }
        set({ loadingPrograms: true, programsError: null });
        try {
            const response = await api.get<Program[]>('/programs', { timeout: 2000 });
            if (Array.isArray(response.data) && response.data.length > 0) {
                set({ programs: response.data, loadingPrograms: false, isOffline: false });
            } else {
                set({ programs: PROGRAMS, loadingPrograms: false, isOffline: true });
            }
        } catch {
            // Silently fall back to the shared client-side dataset when backend/DB is unavailable
            set({ programs: PROGRAMS, loadingPrograms: false, isOffline: true });
        }
    },

    eligibilityResult: null,
    eligibilityLoading: false,
    eligibilityError: null,
    eligibilityOffline: false,
    lastParams: null,

    checkEligibility: async (params) => {
        if (!hasConfiguredApi) {
            try {
                const result = evaluateEligibility(params, get().programs.length > 0 ? get().programs : PROGRAMS);
                set({
                    eligibilityResult: result,
                    eligibilityLoading: false,
                    eligibilityOffline: true,
                    eligibilityError: null,
                    lastParams: params
                });
            } catch (err) {
                set({
                    eligibilityLoading: false,
                    eligibilityOffline: true,
                    eligibilityError: err instanceof Error ? err.message : 'Failed to evaluate eligibility',
                    lastParams: params
                });
            }
            return;
        }
        set({ eligibilityLoading: true, eligibilityError: null, lastParams: params });
        try {
            const response = await api.post<EligibilityResult>('/eligibility', params, { timeout: 2000 });
            const data = response.data;
            if (
                data &&
                Array.isArray(data.strong) &&
                Array.isArray(data.good) &&
                Array.isArray(data.stretch)
            ) {
                set({
                    eligibilityResult: data,
                    eligibilityLoading: false,
                    eligibilityOffline: false,
                    eligibilityError: null
                });
                return;
            }
            throw new Error('Unexpected API response shape');
        } catch {
            try {
                // Run the exact same shared pure matching function offline in the browser
                const result = evaluateEligibility(params, get().programs.length > 0 ? get().programs : PROGRAMS);
                set({
                    eligibilityResult: result,
                    eligibilityLoading: false,
                    eligibilityOffline: true,
                    eligibilityError: null
                });
            } catch (fallbackErr) {
                set({
                    eligibilityLoading: false,
                    eligibilityOffline: true,
                    eligibilityError:
                        fallbackErr instanceof Error
                            ? fallbackErr.message
                            : 'Failed to evaluate eligibility'
                });
            }
        }
    }
}));
