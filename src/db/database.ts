import Dexie, { Table } from 'dexie';
import type {
    PollutionReading,
    SavedLocation,
    PredictionData,
    Achievement,
    PollutionAlert,
    ImageAnalysisResult,
} from '@/types/pollution.types';

export class PollutionDatabase extends Dexie {
    pollutionReadings!: Table<PollutionReading, number>;
    savedLocations!: Table<SavedLocation, number>;
    predictions!: Table<PredictionData, number>;
    achievements!: Table<Achievement, string>;
    alerts!: Table<PollutionAlert, number>;
    imageAnalysis!: Table<ImageAnalysisResult, number>;

    constructor() {
        super('PollutionDetectionDB');

        this.version(1).stores({
            pollutionReadings: '++id, location, timestamp, aqi, [location+timestamp]',
            savedLocations: '++id, name, &[coordinates.lat+coordinates.lon]',
            predictions: '++id, location, generatedAt',
            achievements: 'id, unlockedAt',
            alerts: '++id, location, timestamp, read, type',
            imageAnalysis: '++id, uploadedAt',
        });
    }
}

// Create singleton instance
export const db = new PollutionDatabase();

// Helper functions for common database operations
export const dbHelpers = {
    // Add a new pollution reading
    async addReading(reading: PollutionReading): Promise<number> {
        return await db.pollutionReadings.add(reading);
    },

    // Get recent readings for a location
    async getRecentReadings(
        location: string,
        limit: number = 100
    ): Promise<PollutionReading[]> {
        return await db.pollutionReadings
            .where('location')
            .equals(location)
            .reverse()
            .limit(limit)
            .toArray();
    },

    // Get readings within a date range
    async getReadingsByDateRange(
        location: string,
        startDate: Date,
        endDate: Date
    ): Promise<PollutionReading[]> {
        return await db.pollutionReadings
            .where('[location+timestamp]')
            .between([location, startDate], [location, endDate])
            .toArray();
    },

    // Save a location
    async saveLocation(location: SavedLocation): Promise<number> {
        return await db.savedLocations.add(location);
    },

    // Get all saved locations
    async getSavedLocations(): Promise<SavedLocation[]> {
        return await db.savedLocations.toArray();
    },

    // Update location alert threshold
    async updateLocationThreshold(
        id: number,
        threshold: number
    ): Promise<number> {
        return await db.savedLocations.update(id, { alertThreshold: threshold });
    },

    // Delete a saved location
    async deleteLocation(id: number): Promise<void> {
        await db.savedLocations.delete(id);
    },

    // Save prediction data
    async savePrediction(prediction: PredictionData): Promise<number> {
        return await db.predictions.add(prediction);
    },

    // Get latest prediction for a location
    async getLatestPrediction(location: string): Promise<PredictionData | undefined> {
        return await db.predictions
            .where('location')
            .equals(location)
            .reverse()
            .first();
    },

    // Add an alert
    async addAlert(alert: PollutionAlert): Promise<number> {
        return await db.alerts.add(alert);
    },

    // Get unread alerts
    async getUnreadAlerts(): Promise<PollutionAlert[]> {
        return await db.alerts.where('read').equals(false).toArray();
    },

    // Mark alert as read
    async markAlertRead(id: number): Promise<number> {
        return await db.alerts.update(id, { read: true });
    },

    // Get all achievements
    async getAchievements(): Promise<Achievement[]> {
        return await db.achievements.toArray();
    },

    // Unlock an achievement
    async unlockAchievement(id: string): Promise<number> {
        return await db.achievements.update(id, { unlockedAt: new Date() });
    },

    // Save image analysis
    async saveImageAnalysis(analysis: ImageAnalysisResult): Promise<number> {
        return await db.imageAnalysis.add(analysis);
    },

    // Clear old data (keep last 30 days)
    async clearOldData(): Promise<void> {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        await db.pollutionReadings
            .where('timestamp')
            .below(thirtyDaysAgo)
            .delete();

        await db.predictions
            .where('generatedAt')
            .below(thirtyDaysAgo)
            .delete();
    },
};
