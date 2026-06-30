'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  Sun, Moon, Wind, Droplets, MapPin, Calendar, Trash2, Edit2, 
  Download, Search, Navigation, AlertTriangle, Play, X, 
  ExternalLink, Check, Eye, Compass, Thermometer, CloudRain, Clock, Settings,
  Sunrise, Sunset, Activity
} from 'lucide-react';
import styles from './page.module.css';

// High fidelity SVG icons
const SunnyIcon = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" className={className} style={{ filter: 'drop-shadow(0px 8px 16px rgba(251, 191, 36, 0.4))' }}>
    <circle cx="50" cy="50" r="22" fill="url(#sun-grad)" />
    <g stroke="url(#sun-grad)" strokeWidth="6" strokeLinecap="round">
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i * 45 * Math.PI) / 180;
        const x1 = 50 + 30 * Math.cos(angle);
        const y1 = 50 + 30 * Math.sin(angle);
        const x2 = 50 + 40 * Math.cos(angle);
        const y2 = 50 + 40 * Math.sin(angle);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
      })}
    </g>
    <defs>
      <linearGradient id="sun-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fbbf24" />
        <stop offset="100%" stopColor="#f59e0b" />
      </linearGradient>
    </defs>
  </svg>
);

const CloudyIcon = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" className={className} style={{ filter: 'drop-shadow(0px 8px 16px rgba(148, 163, 184, 0.3))' }}>
    <path d="M30 65c-8.3 0-15-6.7-15-15 0-7.3 5.3-13.5 12.5-14.8C29 27.5 36.8 22 46 22c10.3 0 19 6.8 21.8 16.3C75 39 81 45.3 81 53c0 7.7-6.3 14-14 14H30z" fill="url(#cloud-grad)" />
    <defs>
      <linearGradient id="cloud-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#f1f5f9" />
        <stop offset="100%" stopColor="#cbd5e1" />
      </linearGradient>
    </defs>
  </svg>
);

const RainyIcon = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" className={className} style={{ filter: 'drop-shadow(0px 8px 16px rgba(59, 130, 246, 0.3))' }}>
    <path d="M30 60c-8.3 0-15-6.7-15-15 0-7.3 5.3-13.5 12.5-14.8C29 22.5 36.8 17 46 17c10.3 0 19 6.8 21.8 16.3C75 34 81 40.3 81 48c0 7.7-6.3 14-14 14H30z" fill="url(#cloud-grad-rain)" />
    <path d="M35 70l-3 10 M48 73l-3 10 M61 70l-3 10" stroke="#60a5fa" strokeWidth="4" strokeLinecap="round" />
    <defs>
      <linearGradient id="cloud-grad-rain" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#cbd5e1" />
        <stop offset="100%" stopColor="#94a3b8" />
      </linearGradient>
    </defs>
  </svg>
);

const StormIcon = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" className={className} style={{ filter: 'drop-shadow(0px 8px 16px rgba(245, 158, 11, 0.3))' }}>
    <path d="M30 60c-8.3 0-15-6.7-15-15 0-7.3 5.3-13.5 12.5-14.8C29 22.5 36.8 17 46 17c10.3 0 19 6.8 21.8 16.3C75 34 81 40.3 81 48c0 7.7-6.3 14-14 14H30z" fill="url(#cloud-grad-storm)" />
    <path d="M46 62l-6 12h8l-4 12" fill="none" stroke="#fbbf24" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
    <defs>
      <linearGradient id="cloud-grad-storm" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#94a3b8" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
    </defs>
  </svg>
);

const SnowyIcon = ({ size = 48, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" className={className} style={{ filter: 'drop-shadow(0px 8px 16px rgba(186, 230, 253, 0.4))' }}>
    <path d="M30 60c-8.3 0-15-6.7-15-15 0-7.3 5.3-13.5 12.5-14.8C29 22.5 36.8 17 46 17c10.3 0 19 6.8 21.8 16.3C75 34 81 40.3 81 48c0 7.7-6.3 14-14 14H30z" fill="url(#cloud-grad-snow)" />
    <circle cx="35" cy="70" r="3" fill="#bae6fd" />
    <circle cx="48" cy="75" r="3" fill="#bae6fd" />
    <circle cx="61" cy="70" r="3" fill="#bae6fd" />
    <defs>
      <linearGradient id="cloud-grad-snow" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e2e8f0" />
        <stop offset="100%" stopColor="#cbd5e1" />
      </linearGradient>
    </defs>
  </svg>
);

function WeatherIcon({ code, size = 48, className = '' }) {
  if (code === 0 || code === 1) return <SunnyIcon size={size} className={className} />;
  if ([2, 3, 45, 48].includes(code)) return <CloudyIcon size={size} className={className} />;
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return <RainyIcon size={size} className={className} />;
  if ([71, 73, 75, 77, 85, 86].includes(code)) return <SnowyIcon size={size} className={className} />;
  if ([95, 96, 99].includes(code)) return <StormIcon size={size} className={className} />;
  return <SunnyIcon size={size} className={className} />;
}

function getWeatherDesc(code) {
  const desc = {
    0: 'Sunny',
    2: 'Partly Cloudy',
    3: 'Cloudy',
    45: 'Foggy',
    48: 'Freezing Fog',
    51: 'Light Drizzle',
    53: 'Drizzle',
    55: 'Dense Drizzle',
    56: 'Light Freezing Drizzle',
    57: 'Heavy Freezing Drizzle',
    61: 'Light Rain',
    63: 'Moderate Rain',
    65: 'Heavy Rain',
    66: 'Light Freezing Rain',
    67: 'Heavy Freezing Rain',
    71: 'Light Snow',
    73: 'Moderate Snow',
    75: 'Heavy Snow',
    77: 'Snow Grains',
    80: 'Light Rain Showers',
    81: 'Rain Showers',
    82: 'Violent Rain Showers',
    85: 'Light Snow Showers',
    86: 'Heavy Snow Showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with Hail',
    99: 'Storm'
  };
  return desc[code] || 'Sunny';
}

export default function Home() {
  // Coordinates & Location Info
  const [latitude, setLatitude] = useState(48.8584); // Default Paris
  const [longitude, setLongitude] = useState(2.2945);
  const [locationName, setLocationName] = useState('Paris, Île-de-France, France');

  // Input states
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isDateRangeActive, setIsDateRangeActive] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [userNotes, setUserNotes] = useState('');

  // Loaded Weather details
  const [weatherData, setWeatherData] = useState(null);
  const [youtubeVideos, setYoutubeVideos] = useState([]);
  const [historyLogs, setHistoryLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [youtubeLoading, setYoutubeLoading] = useState(false);
  const [error, setError] = useState(null);

  // Active video embed player state
  const [activeVideoId, setActiveVideoId] = useState(null);

  // Edit log modal state
  const [editingLog, setEditingLog] = useState(null);
  const [editNotes, setEditNotes] = useState('');
  const [editTemp, setEditTemp] = useState('');
  const [editMaxTemp, setEditMaxTemp] = useState('');
  const [editMinTemp, setEditMinTemp] = useState('');

  // Clock state
  const [currentTime, setCurrentTime] = useState({ time: '', date: '' });

  // Active Navigation Tab
  const [activeTab, setActiveTab] = useState('weather');

  // Map references
  const mapRef = useRef(null);

  // Redraw map whenever switching to the Map tab
  useEffect(() => {
    if (activeTab === 'map' && mapRef.current) {
      setTimeout(() => {
        mapRef.current.invalidateSize();
      }, 100);
    }
  }, [activeTab]);

  // Format dynamic clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime({
        time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        date: now.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
      });
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Load history logs from the SQLite database
  const loadHistoryLogs = async () => {
    try {
      const response = await fetch('/api/history');
      if (response.ok) {
        const data = await response.json();
        setHistoryLogs(data);
      }
    } catch (err) {
      console.error('Failed to load history logs:', err);
    }
  };

  // Fetch YouTube Videos
  const fetchYoutubeVideos = async (location) => {
    setYoutubeLoading(true);
    try {
      const response = await fetch(`/api/youtube?location=${encodeURIComponent(location)}`);
      if (response.ok) {
        const data = await response.json();
        setYoutubeVideos(data);
      } else {
        setYoutubeVideos([]);
      }
    } catch (err) {
      console.error('Failed to fetch YouTube videos:', err);
      setYoutubeVideos([]);
    } finally {
      setYoutubeLoading(false);
    }
  };

  // Save Query Log to DB (CREATE operation)
  const saveQueryToDatabase = async (locName, lat, lon, start = null, end = null, tempDetails = null, notes = '') => {
    try {
      const payload = {
        location_name: locName,
        latitude: lat,
        longitude: lon,
        start_date: start,
        end_date: end,
        temperature_data: tempDetails || weatherData,
        user_notes: notes || userNotes
      };

      const res = await fetch('/api/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setUserNotes('');
        loadHistoryLogs(); // reload history panel logs
      }
    } catch (err) {
      console.error('Failed to log query to SQLite database:', err);
    }
  };

  // Fetch Weather Details
  const fetchWeather = async (queryText, forceLat = null, forceLon = null, customLocName = null) => {
    setLoading(true);
    setError(null);
    setActiveVideoId(null);

    try {
      let url = '/api/weather?';
      if (forceLat !== null && forceLon !== null) {
        url += `latitude=${forceLat}&longitude=${forceLon}`;
      } else if (queryText) {
        url += `q=${encodeURIComponent(queryText)}`;
      } else {
        throw new Error('Please enter a location name or use current GPS location.');
      }

      if (isDateRangeActive) {
        if (!startDate || !endDate) {
          throw new Error('Please select both start and end dates.');
        }
        url += `&startDate=${startDate}&endDate=${endDate}`;
      }

      const res = await fetch(url);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch weather data.');
      }

      // Update state coordinates & details
      const lat = data.latitude;
      const lon = data.longitude;
      const resolvedName = customLocName || data.locationName;

      setLatitude(lat);
      setLongitude(lon);
      setLocationName(resolvedName);
      setWeatherData(data);

      // Trigger YouTube travel guides retrieval
      fetchYoutubeVideos(resolvedName);

      // If it is a date range query, automatically log it to the SQLite DB (CREATE CRUD operation!)
      if (data.isRange) {
        await saveQueryToDatabase(resolvedName, lat, lon, startDate, endDate, data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch initial data
  useEffect(() => {
    const timer = setTimeout(() => {
      // Load default weather
      fetchWeather(null, 48.8584, 2.2945, 'Paris, Île-de-France, France');
      // Load history table from database
      loadHistoryLogs();
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle Map updates when coordinates shift
  useEffect(() => {
    if (typeof window === 'undefined' || !latitude || !longitude) return;

    let mapInstance = null;

    import('leaflet').then((L) => {
      // Setup marker custom icon to bypass Leaflet pre-built icon asset load errors in NextJS bundle
      const DefaultIcon = L.icon({
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
      });
      L.Marker.prototype.options.icon = DefaultIcon;

      const container = document.getElementById('map-container');
      if (!container) return;

      // If map is already initialized, just fly/pan to new coordinates
      if (mapRef.current) {
        mapRef.current.setView([latitude, longitude], 12);
        if (mapRef.current.marker) {
          mapRef.current.marker.setLatLng([latitude, longitude]);
          mapRef.current.marker.setPopupContent(`<b>${locationName}</b>`).openPopup();
        }
        return;
      }

      // Initialize map
      const map = L.map('map-container').setView([latitude, longitude], 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);

      const marker = L.marker([latitude, longitude]).addTo(map)
        .bindPopup(`<b>${locationName}</b>`)
        .openPopup();

      map.marker = marker;
      mapRef.current = map;
    });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [latitude, longitude, locationName]);

  // Success toast message state
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Triggered when manual save log button clicked for standard forecast searches
  const handleManualSave = async (e) => {
    e.preventDefault();
    if (!weatherData) return;
    await saveQueryToDatabase(locationName, latitude, longitude, null, null, weatherData, userNotes);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // Handle Autocomplete selection
  const handleQueryChange = async (e) => {
    const value = e.target.value;
    setSearchQuery(value);

    if (value.trim().length >= 3) {
      try {
        const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(value)}&count=5&language=en&format=json`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.results || []);
        }
      } catch (err) {
        console.error('Autocomplete suggestions fetching error:', err);
      }
    } else {
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = (s) => {
    const parts = [s.name, s.admin1, s.country].filter(Boolean);
    const resolvedName = parts.join(', ');
    setSearchQuery(resolvedName);
    setSuggestions([]);
    setActiveTab('weather');
    fetchWeather(null, s.latitude, s.longitude, resolvedName);
  };

  // Form submit handler
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSuggestions([]);
    if (!searchQuery.trim()) return;
    setActiveTab('weather');
    fetchWeather(searchQuery);
  };

  // Geolocation trigger
  const handleGeolocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude: lat, longitude: lon } = position.coords;
          setActiveTab('weather');
          fetchWeather(null, lat, lon);
        },
        () => {
          setError('Geolocation permission denied. Please search your location manually.');
        }
      );
    } else {
      setError('Geolocation is not supported by your browser.');
    }
  };

  // CRUD Delete operation
  const handleDeleteLog = async (id) => {
    if (!confirm('Are you sure you want to delete this weather log entry?')) return;
    try {
      const res = await fetch(`/api/history?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        loadHistoryLogs();
      } else {
        const data = await res.json();
        alert(`Delete failed: ${data.error}`);
      }
    } catch (err) {
      console.error('Failed to delete log entry:', err);
    }
  };

  // CRUD Update operation opening modal
  const openEditModal = (log) => {
    setEditingLog(log);
    setEditNotes(log.user_notes || '');
    if (log.temperature_data) {
      if (log.temperature_data.isRange) {
        // Range averages or details
        setEditMaxTemp('');
        setEditMinTemp('');
        setEditTemp('');
      } else {
        setEditTemp(log.temperature_data.current?.temp || '');
        setEditMaxTemp('');
        setEditMinTemp('');
      }
    }
  };

  const handleUpdateLogSubmit = async (e) => {
    e.preventDefault();
    if (!editingLog) return;

    try {
      let updatedTempData = { ...editingLog.temperature_data };
      
      // Manual input validations
      if (editTemp !== '') {
        const parsedTemp = parseFloat(editTemp);
        if (isNaN(parsedTemp) || parsedTemp < -80 || parsedTemp > 60) {
          alert('Temperature must be a valid number between -80°C and 60°C.');
          return;
        }
        if (!updatedTempData.current) updatedTempData.current = {};
        updatedTempData.current.temp = parsedTemp;
      }

      const payload = {
        id: editingLog.id,
        user_notes: editNotes,
        temperature_data: updatedTempData
      };

      const res = await fetch('/api/history', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setEditingLog(null);
        loadHistoryLogs();
      } else {
        const data = await res.json();
        alert(`Update failed: ${data.error}`);
      }
    } catch (err) {
      console.error('Failed to update log entry:', err);
    }
  };

  // Trigger export file downloads
  const handleExportData = async (e) => {
    const format = e.target.value;
    if (!format) return;
    window.open(`/api/export?format=${format}`, '_blank');
    // reset selection
    e.target.value = '';
  };

  return (
    <main className={styles.container}>
      {/* SIDEBAR */}
      <aside className={styles.sidebar}>
        <div className={styles.logoArea}>
          <Wind size={24} />
        </div>
        <nav className={styles.navMenu}>
          <div 
            onClick={() => setActiveTab('weather')} 
            className={`${styles.navItem} ${activeTab === 'weather' ? styles.navItemActive : ''}`}
          >
            <div className={styles.navIconWrapper}>
              <CloudRain size={20} />
            </div>
            <span className={styles.navLabel}>Weather</span>
          </div>

          <div 
            onClick={() => setActiveTab('cities')} 
            className={`${styles.navItem} ${activeTab === 'cities' ? styles.navItemActive : ''}`}
          >
            <div className={styles.navIconWrapper}>
              <Compass size={20} />
            </div>
            <span className={styles.navLabel}>Cities</span>
          </div>

          <div 
            onClick={() => setActiveTab('map')} 
            className={`${styles.navItem} ${activeTab === 'map' ? styles.navItemActive : ''}`}
          >
            <div className={styles.navIconWrapper}>
              <MapPin size={20} />
            </div>
            <span className={styles.navLabel}>Map</span>
          </div>

          <div 
            onClick={() => setActiveTab('settings')} 
            className={`${styles.navItem} ${activeTab === 'settings' ? styles.navItemActive : ''}`}
          >
            <div className={styles.navIconWrapper}>
              <Settings size={20} />
            </div>
            <span className={styles.navLabel}>Settings</span>
          </div>
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <div className={styles.mainContent}>
        {/* Top Search bar */}
        <div className={styles.searchBar}>
          <Search className={styles.searchIcon} size={18} />
          <input
            id="location-search-input"
            type="text"
            placeholder="Search for cities..."
            value={searchQuery}
            onChange={handleQueryChange}
            className={styles.searchInput}
            autoComplete="off"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSearchSubmit(e);
              }
            }}
          />
          {suggestions.length > 0 && (
            <ul className={styles.suggestionsList}>
              {suggestions.map((s, idx) => (
                <li 
                  key={idx} 
                  onClick={() => handleSuggestionClick(s)} 
                  className={styles.suggestionItem}
                >
                  <MapPin size={14} color="#0095ff" />
                  <span>{s.name}, {s.admin1 ? `${s.admin1}, ` : ''}{s.country}</span>
                </li>
              ))}
            </ul>
          )}
          <button 
            id="gps-location-btn"
            type="button" 
            onClick={handleGeolocation} 
            className={styles.gpsBtn}
            title="Use Current Location"
          >
            <Navigation size={18} />
          </button>
        </div>

        {/* Date range selection inline settings */}
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button 
            type="button" 
            className={styles.dateRangeToggle}
            onClick={() => setIsDateRangeActive(!isDateRangeActive)}
          >
            <Calendar size={14} style={{ marginRight: '4px' }} />
            {isDateRangeActive ? 'Disable Date Range' : 'Enable Date Range (Archive/History)'}
          </button>
          
          {isDateRangeActive && (
            <div className={styles.dateInputs}>
              <div className={styles.dateField}>
                <input 
                  id="start-date-input"
                  type="date" 
                  value={startDate} 
                  onChange={(e) => setStartDate(e.target.value)}
                  className={styles.dateInput}
                />
              </div>
              <div className={styles.dateField}>
                <input 
                  id="end-date-input"
                  type="date" 
                  value={endDate} 
                  onChange={(e) => setEndDate(e.target.value)}
                  className={styles.dateInput}
                />
              </div>
              <button 
                onClick={() => fetchWeather(searchQuery || 'Paris')} 
                className={styles.seeMoreBtn}
              >
                Go
              </button>
            </div>
          )}
        </div>

        {/* Loader or Error notifications */}
        {loading && (
          <div className={styles.loadingWrapper}>
            <div className={styles.spinner}></div>
            <p>Fetching weather details...</p>
          </div>
        )}

        {error && (
          <div className={styles.errorAlert}>
            <AlertTriangle className={styles.errorAlertIcon} size={20} />
            <div>
              <strong>Query Error:</strong>
              <p>{error}</p>
            </div>
          </div>
        )}

        {/* Tab 1: WEATHER DASHBOARD (Madrid layout) */}
        {!loading && !error && weatherData && activeTab === 'weather' && (
          <div className={styles.weatherTabGrid}>
            <div className={styles.leftColumn}>
              {/* Madrid Main Weather Card */}
              <div className={`${styles.card} ${styles.madridCard}`}>
                <div className={styles.cityInfo}>
                  <h2 className={styles.cityName}>{locationName.split(',')[0]}</h2>
                  <span className={styles.rainChance}>
                    Chance of rain: {weatherData.current?.chance_of_rain ?? 0}%
                  </span>
                  <div className={styles.tempDisplay}>
                    {Math.round(weatherData.current?.temp ?? 0)}°
                  </div>
                </div>
                <div className={styles.weatherVisual}>
                  <WeatherIcon code={weatherData.current?.weather_code} size={150} />
                </div>
              </div>

              {/* Today's Forecast (Hourly) */}
              <div className={styles.card}>
                <h3 className={styles.sectionTitle}>Today&apos;s Forecast</h3>
                <div className={styles.hourlyGrid}>
                  {weatherData.hourly && weatherData.hourly.length > 0 ? (
                    weatherData.hourly.map((h, idx) => {
                      const timeString = new Date(h.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                      return (
                        <div key={idx} className={styles.hourlyCard}>
                          <span className={styles.hourlyTime}>{timeString}</span>
                          <WeatherIcon code={h.weather_code} size={36} />
                          <span className={styles.hourlyTemp}>{Math.round(h.temp)}°</span>
                        </div>
                      );
                    })
                  ) : (
                    // Fallback hourly
                    Array.from({ length: 6 }).map((_, idx) => {
                      const hours = [6, 9, 12, 15, 18, 21];
                      const hourNum = hours[idx];
                      const ampm = hourNum >= 12 ? 'PM' : 'AM';
                      const displayHour = hourNum > 12 ? hourNum - 12 : hourNum;
                      return (
                        <div key={idx} className={styles.hourlyCard}>
                          <span className={styles.hourlyTime}>{`${displayHour}:00 ${ampm}`}</span>
                          <WeatherIcon code={weatherData.current?.weather_code} size={36} />
                          <span className={styles.hourlyTemp}>{Math.round(weatherData.current?.temp ?? 0)}°</span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Air Conditions */}
              <div className={styles.card}>
                <div className={styles.airHeader}>
                  <h3 className={styles.sectionTitle}>Air Conditions</h3>
                  <button onClick={() => setActiveTab('settings')} className={styles.seeMoreBtn}>See more</button>
                </div>
                <div className={styles.airConditionsGrid}>
                  <div className={styles.airItem}>
                    <Thermometer className={styles.airIcon} size={24} />
                    <div className={styles.airDetails}>
                      <span className={styles.airLabel}>Real Feel</span>
                      <span className={styles.airValue}>{Math.round(weatherData.current?.feels_like ?? 0)}°</span>
                    </div>
                  </div>
                  <div className={styles.airItem}>
                    <Wind className={styles.airIcon} size={24} />
                    <div className={styles.airDetails}>
                      <span className={styles.airLabel}>Wind</span>
                      <span className={styles.airValue}>{weatherData.current?.wind_speed} km/h</span>
                    </div>
                  </div>
                  <div className={styles.airItem}>
                    <Droplets className={styles.airIcon} size={24} />
                    <div className={styles.airDetails}>
                      <span className={styles.airLabel}>Chance of rain</span>
                      <span className={styles.airValue}>{weatherData.current?.chance_of_rain ?? 0}%</span>
                    </div>
                  </div>
                  <div className={styles.airItem}>
                    <Sun className={styles.airIcon} size={24} />
                    <div className={styles.airDetails}>
                      <span className={styles.airLabel}>UV Index</span>
                      <span className={styles.airValue}>{weatherData.current?.uv ?? 3}</span>
                    </div>
                  </div>
                  <div className={styles.airItem}>
                    <Activity className={styles.airIcon} size={24} />
                    <div className={styles.airDetails}>
                      <span className={styles.airLabel}>Air Quality (EPA)</span>
                      <span className={styles.airValue}>{weatherData.current?.air_quality ?? 1}</span>
                    </div>
                  </div>
                  <div className={styles.airItem}>
                    <Sunrise className={styles.airIcon} size={24} />
                    <div className={styles.airDetails}>
                      <span className={styles.airLabel}>Sunrise</span>
                      <span className={styles.airValue}>{weatherData.current?.sunrise ?? 'N/A'}</span>
                    </div>
                  </div>
                  <div className={styles.airItem}>
                    <Sunset className={styles.airIcon} size={24} />
                    <div className={styles.airDetails}>
                      <span className={styles.airLabel}>Sunset</span>
                      <span className={styles.airValue}>{weatherData.current?.sunset ?? 'N/A'}</span>
                    </div>
                  </div>
                </div>

                {/* Inline Log Save Form */}
                <form onSubmit={handleManualSave} style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '1.25rem', marginTop: '1.5rem' }}>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <input 
                      id="manual-notes-input"
                      type="text" 
                      placeholder="Add travel notes to log database history..."
                      value={userNotes}
                      onChange={(e) => setUserNotes(e.target.value)}
                      className={styles.textInput}
                      style={{ flex: 1, padding: '0.5rem 0.85rem' }}
                    />
                    <button type="submit" className={styles.seeMoreBtn} style={{ background: '#10b981' }}>
                      <Check size={14} /> Log Trip
                    </button>
                  </div>
                  {saveSuccess && (
                    <div style={{ color: '#86efac', fontSize: '0.8rem', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Check size={12} color="#10b981" /> Trip logged to history successfully!
                    </div>
                  )}
                </form>
              </div>
            </div>

            {/* Right Column: 7-Day Forecast */}
            <div className={styles.card}>
              <h3 className={styles.sectionTitle}>7-Day Forecast</h3>
              <div className={styles.forecastList}>
                {weatherData.forecast && weatherData.forecast.map((day, idx) => {
                  const dateObj = new Date(day.date);
                  const isToday = idx === 0;
                  const dayName = isToday ? 'Today' : dateObj.toLocaleDateString([], { weekday: 'short' });
                  const condDesc = getWeatherDesc(day.weather_code);
                  
                  return (
                    <div key={idx} className={styles.forecastRow}>
                      <span className={styles.forecastDayName}>{dayName}</span>
                      <div className={styles.forecastCondWrapper}>
                        <WeatherIcon code={day.weather_code} size={28} />
                        <span className={styles.forecastDesc}>{condDesc}</span>
                      </div>
                      <div className={styles.forecastTemps}>
                        <span className={styles.forecastTempMax}>{Math.round(day.temp_max)}</span>
                        <span className={styles.forecastTempMin}>/{Math.round(day.temp_min)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: CITIES / HISTORY (SQLite CRUD logs table) */}
        {!loading && !error && activeTab === 'cities' && (
          <div className={styles.card}>
            <div className={styles.airHeader}>
              <div>
                <h3 className={styles.sectionTitle}>Logged Trip History</h3>
                <span style={{ fontSize: '0.85rem', color: '#7f8c9d' }}>
                  Manage historical weather logs and travel records stored in SQLite database.
                </span>
              </div>
              
              {/* Export control options */}
              <div className={styles.dbControls}>
                <Download size={16} color="#7f8c9d" />
                <select 
                  className={styles.exportSelect}
                  onChange={handleExportData}
                  defaultValue=""
                >
                  <option value="" disabled>Export Logs...</option>
                  <option value="json">JSON Format</option>
                  <option value="csv">CSV (Delimited)</option>
                  <option value="xml">XML Document</option>
                  <option value="markdown">Markdown File</option>
                </select>
              </div>
            </div>

            <div className={styles.tableContainer}>
              <table className={styles.historyTable}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Location</th>
                    <th>GPS Coords</th>
                    <th>Date Range</th>
                    <th>Notes</th>
                    <th>Logged At</th>
                    <th>Temperature</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {historyLogs.length > 0 ? (
                    historyLogs.map((log) => {
                      const coordsText = `${log.latitude.toFixed(3)}, ${log.longitude.toFixed(3)}`;
                      const isRangeLog = !!log.start_date;
                      const dateText = isRangeLog ? `${log.start_date} to ${log.end_date}` : 'Real-time Forecast';
                      
                      let tempSummary = '';
                      if (log.temperature_data) {
                        if (log.temperature_data.isRange) {
                          tempSummary = `Range: ${log.temperature_data.rangeHistory?.length || 0} days`;
                        } else {
                          tempSummary = `${Math.round(log.temperature_data.current?.temp ?? 0)}°C`;
                        }
                      }

                      return (
                        <tr key={log.id}>
                          <td>{log.id}</td>
                          <td style={{ fontWeight: '600' }} title={log.location_name}>{log.location_name.split(',')[0]}</td>
                          <td>{coordsText}</td>
                          <td style={{ fontSize: '0.85rem', color: '#7f8c9d' }}>{dateText}</td>
                          <td style={{ fontSize: '0.85rem' }} title={log.user_notes}>{log.user_notes || '—'}</td>
                          <td style={{ fontSize: '0.8rem', color: '#7f8c9d' }}>
                            {new Date(log.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                          </td>
                          <td>
                            <span style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>{tempSummary}</span>
                          </td>
                          <td>
                            <div className={styles.rowActionCell}>
                              <button 
                                onClick={() => openEditModal(log)} 
                                className={styles.btnActionEdit}
                              >
                                <Edit2 size={12} /> Edit
                              </button>
                              <button 
                                onClick={() => handleDeleteLog(log.id)} 
                                className={styles.btnActionDelete}
                              >
                                <Trash2 size={12} /> Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="8" style={{ textAlign: 'center', padding: '3rem', color: '#7f8c9d' }}>
                        No search logs found in the SQLite database. Search locations to log database entries.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: MAP (Interactive Leaflet Map) */}
        <div 
          className={styles.card} 
          style={{ display: activeTab === 'map' ? 'block' : 'none' }}
        >
          <div className={styles.airHeader}>
            <div>
              <h3 className={styles.sectionTitle}>Interactive Map View</h3>
              <span style={{ fontSize: '0.85rem', color: '#7f8c9d' }}>
                Currently centered: {locationName}
              </span>
            </div>
            <a 
              href={`https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.seeMoreBtn}
              style={{ background: '#3b82f6' }}
            >
              Open in Google Maps <ExternalLink size={12} style={{ marginLeft: '4px' }} />
            </a>
          </div>
          <div id="map-container" className={styles.mapWrapper}>
            <div className={styles.loadingWrapper}>
              <div className={styles.spinner}></div>
              <span>Initializing Map...</span>
            </div>
          </div>
        </div>

        {/* Tab 4: SETTINGS / MEDIA (YouTube guides + date range log displays) */}
        {!loading && !error && activeTab === 'settings' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Travel Guides */}
            <div className={styles.card}>
              <h3 className={styles.sectionTitle}>YouTube Travel Guides for {locationName.split(',')[0]}</h3>
              {youtubeLoading ? (
                <div className={styles.loadingWrapper}>
                  <div className={styles.spinner} style={{ borderColor: 'rgba(239, 68, 68, 0.1)', borderTopColor: '#ef4444' }}></div>
                  <p>Fetching travel videos...</p>
                </div>
              ) : (
                <div className={styles.videoGrid}>
                  {youtubeVideos.length > 0 ? (
                    youtubeVideos.map((v, idx) => (
                      <div key={idx} className={styles.videoCard} onClick={() => setActiveVideoId(v.videoId)}>
                        <div className={styles.videoThumbnailWrapper}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img 
                            src={v.thumbnail} 
                            alt={v.title}
                            className={styles.videoThumbnail}
                          />
                          <div className={styles.playOverlay}>
                            <Play size={20} fill="#fff" color="#fff" />
                          </div>
                        </div>
                        <div className={styles.videoInfo}>
                          <h4 className={styles.videoTitle}>{v.title}</h4>
                          <div className={styles.videoMeta}>
                            <span>{v.author}</span>
                            <span>{v.duration}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ color: '#7f8c9d', padding: '2rem' }}>No travel videos found.</div>
                  )}
                </div>
              )}
            </div>

            {/* Custom Date Range Result Listing */}
            {weatherData.isRange && (
              <div className={styles.card}>
                <h3 className={styles.sectionTitle}>Loaded Date Range Log ({startDate} to {endDate})</h3>
                <div className={styles.forecastList}>
                  {weatherData.rangeHistory?.map((item, idx) => (
                    <div key={idx} className={styles.forecastRow}>
                      <span className={styles.forecastDayName}>{item.date}</span>
                      <div className={styles.forecastCondWrapper}>
                        <WeatherIcon code={item.weather_code} size={28} />
                        <span className={styles.forecastDesc}>Wind Max: {item.wind_max} km/h</span>
                      </div>
                      <div className={styles.forecastTemps}>
                        <span className={styles.forecastTempMax}>{Math.round(item.temp_max)}°</span>
                        <span className={styles.forecastTempMin}>/{Math.round(item.temp_min)}°</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        {/* Footer branding */}
        <footer className={styles.appFooter}>
          <p className={styles.pmAcceleratorText}>
            <strong>PM Accelerator</strong> helps aspiring product managers, AI engineers, and software professionals gain practical experience through real-world projects, mentorship, and career development programs.
          </p>
          <div className={styles.developerBranding}>
            Developed by <span className={styles.devName}>Shreyansh Shrivastava</span>
          </div>
        </footer>

      </div>

      {/* Media Video Modal Player */}
      {activeVideoId && (
        <div className={styles.modalOverlay} onClick={() => setActiveVideoId(null)}>
          <div className={styles.modalContent} style={{ maxWidth: '800px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 className={styles.modalTitle}>Media Player</h3>
              <button onClick={() => setActiveVideoId(null)} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', borderRadius: '12px' }}>
              <iframe
                src={`https://www.youtube.com/embed/${activeVideoId}?autoplay=1`}
                title="YouTube Video Player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
              ></iframe>
            </div>
          </div>
        </div>
      )}

      {/* CRUD Edit Modal */}
      {editingLog && (
        <div className={styles.modalOverlay} onClick={() => setEditingLog(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <form onSubmit={handleUpdateLogSubmit} className={styles.modalForm}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 className={styles.modalTitle}>Update Log #{editingLog.id}</h3>
                <button type="button" onClick={() => setEditingLog(null)} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}>
                  <X size={20} />
                </button>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.dateLabel}>Location Name</label>
                <input 
                  type="text" 
                  value={editingLog.location_name} 
                  className={styles.textInput}
                  disabled 
                  style={{ opacity: 0.6 }}
                />
              </div>

              {!editingLog.start_date && (
                <div className={styles.fieldGroup}>
                  <label className={styles.dateLabel} htmlFor="edit-temp-input">Temperature Override (°C)</label>
                  <input 
                    id="edit-temp-input"
                    type="number" 
                    step="0.1"
                    placeholder="e.g. 21.5"
                    value={editTemp} 
                    onChange={(e) => setEditTemp(e.target.value)}
                    className={styles.textInput}
                  />
                </div>
              )}

              <div className={styles.fieldGroup}>
                <label className={styles.dateLabel} htmlFor="edit-notes-input">Trip Notes</label>
                <textarea 
                  id="edit-notes-input"
                  value={editNotes} 
                  onChange={(e) => setEditNotes(e.target.value)}
                  className={styles.textInput}
                  rows={4}
                  placeholder="Enter custom remarks..."
                  style={{ resize: 'none' }}
                ></textarea>
              </div>

              <div className={styles.modalButtons}>
                <button type="button" onClick={() => setEditingLog(null)} className={styles.btnCancel}>Cancel</button>
                <button type="submit" className={styles.btnSave}>Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </main>
  );
}
