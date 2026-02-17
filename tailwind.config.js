/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                // AQI Color Scale
                aqi: {
                    good: {
                        light: '#00E400',
                        DEFAULT: '#00C800',
                        dark: '#00A000',
                    },
                    moderate: {
                        light: '#FFFF00',
                        DEFAULT: '#E6E600',
                        dark: '#CCCC00',
                    },
                    unhealthy: {
                        light: '#FF7E00',
                        DEFAULT: '#FF6600',
                        dark: '#E65C00',
                    },
                    'unhealthy-sensitive': {
                        light: '#FF0000',
                        DEFAULT: '#DD0000',
                        dark: '#BB0000',
                    },
                    'very-unhealthy': {
                        light: '#8F3F97',
                        DEFAULT: '#7E0084',
                        dark: '#6E0074',
                    },
                    hazardous: {
                        light: '#7E0023',
                        DEFAULT: '#660019',
                        dark: '#4D0013',
                    },
                },
                // Custom brand colors
                brand: {
                    50: '#f0f9ff',
                    100: '#e0f2fe',
                    200: '#bae6fd',
                    300: '#7dd3fc',
                    400: '#38bdf8',
                    500: '#0ea5e9',
                    600: '#0284c7',
                    700: '#0369a1',
                    800: '#075985',
                    900: '#0c4a6e',
                },
            },
            animation: {
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'fade-in': 'fadeIn 0.5s ease-in-out',
                'slide-up': 'slideUp 0.3s ease-out',
                'slide-down': 'slideDown 0.3s ease-out',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { transform: 'translateY(10px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                slideDown: {
                    '0%': { transform: 'translateY(-10px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
            },
            boxShadow: {
                'aqi-glow': '0 0 20px rgba(14, 165, 233, 0.3)',
                'inner-glow': 'inset 0 0 20px rgba(255, 255, 255, 0.1)',
            },
        },
    },
    plugins: [],
}
