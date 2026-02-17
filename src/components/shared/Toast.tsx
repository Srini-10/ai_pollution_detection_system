import { useEffect } from 'react';
import { useUIStore } from '@/store/uiStore';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import clsx from 'clsx';

const Toast = () => {
    const toasts = useUIStore((state) => state.toasts);
    const removeToast = useUIStore((state) => state.removeToast);

    return (
        <div className="fixed bottom-4 right-4 z-50 space-y-2">
            {toasts.map((toast) => (
                <ToastItem
                    key={toast.id}
                    {...toast}
                    onRemove={() => removeToast(toast.id)}
                />
            ))}
        </div>
    );
};

interface ToastItemProps {
    id: string;
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
    duration?: number;
    onRemove: () => void;
}

const ToastItem = ({ message, type, duration = 5000, onRemove }: ToastItemProps) => {
    useEffect(() => {
        const timer = setTimeout(onRemove, duration);
        return () => clearTimeout(timer);
    }, [duration, onRemove]);

    const icons = {
        success: <CheckCircle className="w-5 h-5" />,
        error: <AlertCircle className="w-5 h-5" />,
        warning: <AlertTriangle className="w-5 h-5" />,
        info: <Info className="w-5 h-5" />,
    };

    const styles = {
        success: 'bg-green-500 text-white',
        error: 'bg-red-500 text-white',
        warning: 'bg-yellow-500 text-black',
        info: 'bg-blue-500 text-white',
    };

    return (
        <div
            className={clsx(
                'flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg min-w-[300px] max-w-md',
                'animate-slide-up',
                styles[type]
            )}
        >
            {icons[type]}
            <p className="flex-1 text-sm font-medium">{message}</p>
            <button
                onClick={onRemove}
                className="hover:opacity-80 transition-opacity"
                aria-label="Close notification"
            >
                <X className="w-5 h-5" />
            </button>
        </div>
    );
};

export default Toast;
