import type { PollutionReading } from '@/types/pollution.types';

/**
 * Export pollution data to CSV format
 */
export function exportToCSV(readings: PollutionReading[], filename: string = 'pollution-data.csv'): void {
    if (readings.length === 0) {
        console.warn('No data to export');
        return;
    }

    // CSV headers
    const headers = [
        'Location',
        'Latitude',
        'Longitude',
        'Timestamp',
        'AQI',
        'Category',
        'PM2.5',
        'PM10',
        'O3',
        'NO2',
        'SO2',
        'CO',
        'Source',
    ];

    // Convert readings to CSV rows
    const rows = readings.map(reading => [
        reading.location,
        reading.coordinates.lat,
        reading.coordinates.lon,
        reading.timestamp.toISOString(),
        reading.aqi,
        reading.category,
        reading.pollutants.pm25,
        reading.pollutants.pm10,
        reading.pollutants.o3,
        reading.pollutants.no2,
        reading.pollutants.so2,
        reading.pollutants.co,
        reading.source,
    ]);

    // Combine headers and rows
    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(',')),
    ].join('\n');

    // Download file
    downloadFile(csvContent, filename, 'text/csv');
}

/**
 * Export pollution data to JSON format
 */
export function exportToJSON(readings: PollutionReading[], filename: string = 'pollution-data.json'): void {
    if (readings.length === 0) {
        console.warn('No data to export');
        return;
    }

    const jsonContent = JSON.stringify(readings, null, 2);
    downloadFile(jsonContent, filename, 'application/json');
}

/**
 * Helper function to trigger file download
 */
function downloadFile(content: string, filename: string, mimeType: string): void {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

/**
 * Generate a shareable pollution report card (HTML)
 */
export function generateReportCard(reading: PollutionReading): string {
    return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Air Quality Report - ${reading.location}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          max-width: 600px;
          margin: 40px auto;
          padding: 20px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        .card {
          background: white;
          border-radius: 12px;
          padding: 30px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.2);
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
        }
        .aqi-value {
          font-size: 72px;
          font-weight: bold;
          margin: 20px 0;
        }
        .category {
          font-size: 24px;
          text-transform: uppercase;
          letter-spacing: 2px;
        }
        .pollutants {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 15px;
          margin-top: 20px;
        }
        .pollutant {
          padding: 10px;
          background: #f3f4f6;
          border-radius: 8px;
        }
        .footer {
          margin-top: 30px;
          text-align: center;
          color: #6b7280;
          font-size: 14px;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">
          <h1>Air Quality Report</h1>
          <h2>${reading.location}</h2>
          <div class="aqi-value">${reading.aqi}</div>
          <div class="category">${reading.category}</div>
        </div>
        
        <div class="pollutants">
          <div class="pollutant">
            <strong>PM2.5:</strong> ${reading.pollutants.pm25} µg/m³
          </div>
          <div class="pollutant">
            <strong>PM10:</strong> ${reading.pollutants.pm10} µg/m³
          </div>
          <div class="pollutant">
            <strong>O3:</strong> ${reading.pollutants.o3} ppb
          </div>
          <div class="pollutant">
            <strong>NO2:</strong> ${reading.pollutants.no2} ppb
          </div>
          <div class="pollutant">
            <strong>SO2:</strong> ${reading.pollutants.so2} ppb
          </div>
          <div class="pollutant">
            <strong>CO:</strong> ${reading.pollutants.co} ppm
          </div>
        </div>
        
        <div class="footer">
          <p>Generated on ${new Date().toLocaleString()}</p>
          <p>Data source: ${reading.source}</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

/**
 * Download report card as HTML
 */
export function downloadReportCard(reading: PollutionReading): void {
    const html = generateReportCard(reading);
    const filename = `air-quality-report-${reading.location.replace(/\s+/g, '-')}-${Date.now()}.html`;
    downloadFile(html, filename, 'text/html');
}
