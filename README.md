# AI-Powered Pollution Detection & Prediction System

<div align="center">
  <h3>🌍 Real-time Air Quality Monitoring & AI-Powered Predictions</h3>
  <p>A comprehensive web application for tracking, analyzing, and predicting air pollution levels worldwide</p>
</div>

## ✨ Features

### 🎯 Core Features

- **Real-Time Pollution Dashboard** - Live AQI data from multiple free APIs (AQICN, OpenWeatherMap, OpenAQ)
- **Interactive Pollution Map** - Leaflet-powered heat maps with clickable markers
- **AI Prediction Engine** - 24-hour & 7-day forecasts with pattern detection
- **Health Recommendations** - Personalized advice based on current AQI levels
- **Historical Analytics** - Track trends with IndexedDB persistence
- **Smart Alerts** - Browser push notifications for pollution spikes
- **Comparative Dashboard** - Compare air quality across global cities
- **Dark Mode** - Beautiful dark theme support
- **PWA Support** - Install as a native app with offline capabilities

### 📊 Pollutants Tracked

- PM2.5 (Fine Particulate Matter)
- PM10 (Coarse Particulate Matter)
- O₃ (Ozone)
- NO₂ (Nitrogen Dioxide)
- SO₂ (Sulfur Dioxide)
- CO (Carbon Monoxide)

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- API Keys (all free):
  - [AQICN API Token](https://aqicn.org/data-platform/token/)
  - [OpenWeatherMap API Key](https://openweathermap.org/api)

### Installation

1. **Clone the repository**
   \`\`\`bash
   cd ai_pollution_detection_system
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   npm install
   \`\`\`

3. **Configure environment variables**
   \`\`\`bash
   cp .env.example .env
   \`\`\`
   
   Edit `.env` and add your API keys:
   \`\`\`
   VITE_AQICN_API_KEY=your_aqicn_token_here
   VITE_OPENWEATHER_API_KEY=your_openweather_key_here
   \`\`\`

4. **Start development server**
   \`\`\`bash
   npm run dev
   \`\`\`
   
   Open [http://localhost:3000](http://localhost:3000)

## 🏗️ Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Maps**: Leaflet + React-Leaflet
- **State**: Zustand with persistence
- **Database**: Dexie.js (IndexedDB)
- **HTTP**: Axios with SWR caching
- **Icons**: Lucide React
- **Dates**: date-fns

## 📁 Project Structure

\`\`\`
/src
  /components
    /dashboard     # Main dashboard components
    /map          # Pollution maps
    /charts       # Data visualizations
    /shared       # Reusable components
  /services
    pollutionAPI.ts   # API integrations
    aiAnalysis.ts     # Prediction engine
    geocoding.ts      # Location services
  /db
    database.ts       # IndexedDB schema
  /hooks             # Custom React hooks
  /utils             # Utility functions
  /types             # TypeScript definitions
  /store             # Zustand state management
\`\`\`

## 🔑 API Configuration

### AQICN (Primary Data Source)
- **Limit**: Unlimited requests (free)
- **Coverage**: Global
- **Sign up**: https://aqicn.org/data-platform/token/

### OpenWeatherMap
- **Limit**: 1,000 calls/day (free tier)
- **Coverage**: Global
- **Sign up**: https://openweathermap.org/api

### Open-Meteo (Weather Data)
- **Limit**: Unlimited
- **No API key required**
- **Docs**: https://open-meteo.com

### Nominatim (Geocoding)
- **Limit**: 1 request/second
- **No API key required**
- **Usage policy**: https://operations.osmfoundation.org/policies/nominatim/

## 🎨 Features in Detail

### AI Prediction System
The application uses a rule-based prediction engine that:
- Analyzes historical pollution patterns
- Correlates weather data (wind speed, humidity, precipitation)
- Detects rush-hour pollution spikes
- Identifies weekly and seasonal trends
- Generates natural language explanations

### Smart Caching
- SWR (Stale-While-Revalidate) strategy
- 5-minute deduplication interval
- 30-minute auto-refresh (configurable)
- IndexedDB for offline data access

### Color-Coded AQI Scale
- 🟢 **Good** (0-50): Safe for everyone
- 🟡 **Moderate** (51-100): Generally acceptable
- 🟠 **Unhealthy for Sensitive** (101-150): Limit prolonged outdoor exposure
- 🔴 **Unhealthy** (151-200): Everyone may experience health effects
- 🟣 **Very Unhealthy** (201-300): Health alert
- 🟤 **Hazardous** (301+): Health emergency

## 📦 Build & Deploy

### Build for Production
\`\`\`bash
npm run build
\`\`\`

### Deploy to Vercel
1. Push code to GitHub
2. Import project to [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy!

### Deploy to Netlify
\`\`\`bash
npm run build
npx netlify deploy --prod --dir=dist
\`\`\`

## 🧪 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🔒 Privacy & Data

- All pollution data is stored locally in IndexedDB
- No user data is sent to external servers (except API calls)
- Geolocation requires explicit user permission
- Browser notifications are opt-in

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Feel free to submit issues and pull requests.

## 🙏 Acknowledgments

- Air quality data providers: AQICN, OpenWeatherMap, OpenAQ
- Weather data: Open-Meteo
- Map tiles: OpenStreetMap
- Icons: Lucide React

## 📞 Support

For issues and questions, please open an issue on GitHub.

---

<div align="center">
  <p>Made with ❤️ for a cleaner planet</p>
  <p>🌍 Track Air Quality • 🤖 AI Predictions • 📊 Data Analytics</p>
</div>
