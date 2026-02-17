export const LoadingSkeleton = () => {
    return (
        <div className="space-y-4">
            <div className="h-32 skeleton rounded-lg"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="h-24 skeleton rounded-lg"></div>
                <div className="h-24 skeleton rounded-lg"></div>
                <div className="h-24 skeleton rounded-lg"></div>
            </div>
            <div className="h-64 skeleton rounded-lg"></div>
        </div>
    );
};

export const CardSkeleton = () => {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
            <div className="h-6 w-1/3 skeleton rounded mb-4"></div>
            <div className="h-16 skeleton rounded mb-3"></div>
            <div className="h-4 w-2/3 skeleton rounded"></div>
        </div>
    );
};

export const ChartSkeleton = () => {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
            <div className="h-6 w-1/4 skeleton rounded mb-4"></div>
            <div className="h-64 skeleton rounded"></div>
        </div>
    );
};
