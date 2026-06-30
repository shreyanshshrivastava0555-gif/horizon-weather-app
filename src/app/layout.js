import "./globals.css";

export const metadata = {
  title: "Horizon Weather - Premium Real-time Weather Dashboard & History Logs",
  description: "Get real-time weather details, 5-day forecasts, and log history queries with SQLite database persistence, Leaflet maps, YouTube travel guides, and multi-format data exports.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* Leaflet CSS for Map Rendering */}
        <link 
          rel="stylesheet" 
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" 
          integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" 
          crossOrigin="" 
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

