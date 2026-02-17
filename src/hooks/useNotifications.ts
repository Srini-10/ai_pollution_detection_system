import { useEffect, useState } from 'react';
import { usePollutionStore } from '@/store/pollutionStore';

/**
 * Custom hook for browser notifications
 */
export function useNotifications() {
    const [permission, setPermission] = useState<NotificationPermission>('default');
    const notificationsEnabled = usePollutionStore((state) => state.notificationsEnabled);
    const setNotificationsEnabled = usePollutionStore((state) => state.setNotificationsEnabled);

    useEffect(() => {
        if ('Notification' in window) {
            setPermission(Notification.permission);
        }
    }, []);

    const requestPermission = async (): Promise<boolean> => {
        if (!('Notification' in window)) {
            console.warn('This browser does not support notifications');
            return false;
        }

        try {
            const result = await Notification.requestPermission();
            setPermission(result);

            if (result === 'granted') {
                setNotificationsEnabled(true);
                return true;
            }

            return false;
        } catch (error) {
            console.error('Error requesting notification permission:', error);
            return false;
        }
    };

    const sendNotification = (title: string, options?: NotificationOptions): void => {
        if (!notificationsEnabled || permission !== 'granted') {
            return;
        }

        try {
            new Notification(title, {
                icon: '/pollution-icon.svg',
                badge: '/pollution-icon.svg',
                ...options,
            });
        } catch (error) {
            console.error('Error sending notification:', error);
        }
    };

    const sendAQIAlert = (location: string, aqi: number, threshold: number): void => {
        sendNotification('Air Quality Alert!', {
            body: `AQI in ${location} is ${aqi}, exceeding your threshold of ${threshold}`,
            tag: 'aqi-alert',
            requireInteraction: true,
        });
    };

    return {
        permission,
        notificationsEnabled,
        requestPermission,
        sendNotification,
        sendAQIAlert,
    };
}
