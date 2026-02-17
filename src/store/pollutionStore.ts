import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { PollutionReading, SavedLocation, PredictionData } from '@/types/pollution.types';

interface PollutionState {
    // Current location and data
    currentLocation: { lat: number; lon: number } | null;
    currentLocationName: string;
    currentReading: PollutionReading | null;

    // Saved locations
    savedLocations: SavedLocation[];

    // Predictions
    currentPrediction: PredictionData | null;

    // UI preferences
    darkMode: boolean;
    autoRefresh: boolean;
    refreshInterval: number; // in minutes

    // Settings
    notificationsEnabled: boolean;
    defaultAlertThreshold: number;

    // Actions
    setCurrentLocation: (location: { lat: number; lon: number } | null) => void;
    setCurrentLocationName: (name: string) => void;
    setCurrentReading: (reading: PollutionReading | null) => void;
    setSavedLocations: (locations: SavedLocation[]) => void;
    addSavedLocation: (location: SavedLocation) => void;
    removeSavedLocation: (id: number) => void;
    setCurrentPrediction: (prediction: PredictionData | null) => void;
    toggleDarkMode: () => void;
    setAutoRefresh: (enabled: boolean) => void;
    setRefreshInterval: (interval: number) => void;
    setNotificationsEnabled: (enabled: boolean) => void;
    setDefaultAlertThreshold: (threshold: number) => void;
}

export const usePollutionStore = create<PollutionState>()(
    persist(
        (set) => ({
            // Initial state
            currentLocation: null,
            currentLocationName: '',
            currentReading: null,
            savedLocations: [],
            currentPrediction: null,
            darkMode: false,
            autoRefresh: true,
            refreshInterval: 30,
            notificationsEnabled: false,
            defaultAlertThreshold: 100,

            // Actions
            setCurrentLocation: (location) =>
                set({ currentLocation: location }),

            setCurrentLocationName: (name) =>
                set({ currentLocationName: name }),

            setCurrentReading: (reading) =>
                set({ currentReading: reading }),

            setSavedLocations: (locations) =>
                set({ savedLocations: locations }),

            addSavedLocation: (location) =>
                set((state) => ({
                    savedLocations: [...state.savedLocations, location],
                })),

            removeSavedLocation: (id) =>
                set((state) => ({
                    savedLocations: state.savedLocations.filter((loc) => loc.id !== id),
                })),

            setCurrentPrediction: (prediction) =>
                set({ currentPrediction: prediction }),

            toggleDarkMode: () =>
                set((state) => ({ darkMode: !state.darkMode })),

            setAutoRefresh: (enabled) =>
                set({ autoRefresh: enabled }),

            setRefreshInterval: (interval) =>
                set({ refreshInterval: interval }),

            setNotificationsEnabled: (enabled) =>
                set({ notificationsEnabled: enabled }),

            setDefaultAlertThreshold: (threshold) =>
                set({ defaultAlertThreshold: threshold }),
        }),
        {
            name: 'pollution-storage',
            partialize: (state) => ({
                savedLocations: state.savedLocations,
                darkMode: state.darkMode,
                autoRefresh: state.autoRefresh,
                refreshInterval: state.refreshInterval,
                notificationsEnabled: state.notificationsEnabled,
                defaultAlertThreshold: state.defaultAlertThreshold,
            }),
        }
    )
);
