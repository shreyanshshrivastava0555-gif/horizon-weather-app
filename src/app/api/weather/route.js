import { NextResponse } from 'next/server';

// Helper to validate date format (YYYY-MM-DD)
function isValidDateString(dateStr) {
  if (!dateStr) return false;
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateStr)) return false;
  const date = new Date(dateStr);
  return !isNaN(date.getTime());
}

const WEATHER_API_KEY = '25e22be692b848f3a05114142263006';

// Helper to map WeatherAPI codes to WMO codes
function mapWeatherCode(weatherApiCode) {
  const mapping = {
    1000: 0, 1003: 2, 1006: 3, 1009: 3, 1030: 45, 1063: 51,
    1066: 71, 1069: 66, 1072: 56, 1087: 95, 1114: 73, 1117: 75,
    1135: 45, 1148: 48, 1150: 51, 1153: 53, 1168: 56, 1171: 57,
    1180: 61, 1183: 61, 1186: 63, 1189: 63, 1192: 65, 1195: 65,
    1198: 66, 1201: 67, 1204: 66, 1207: 67, 1210: 71, 1213: 71,
    1216: 73, 1219: 73, 1222: 75, 1225: 75, 1237: 77, 1240: 80,
    1243: 81, 1246: 82, 1249: 66, 1252: 67, 1255: 85, 1258: 86,
    1261: 77, 1264: 77, 1273: 95, 1276: 96, 1279: 95, 1282: 96
  };
  return mapping[weatherApiCode] !== undefined ? mapping[weatherApiCode] : 0;
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q');
    const latParam = searchParams.get('latitude');
    const lonParam = searchParams.get('longitude');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    let queryParam = '';
    
    // Step 1: Resolve Coordinates / Query
    if (latParam && lonParam) {
      const lat = parseFloat(latParam);
      const lon = parseFloat(lonParam);
      if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
        return NextResponse.json({ error: 'Invalid GPS coordinates provided.' }, { status: 400 });
      }
      queryParam = `${lat},${lon}`;
    } else if (q) {
      const trimmedQuery = q.trim();
      if (!trimmedQuery) {
        return NextResponse.json({ error: 'Location query cannot be empty.' }, { status: 400 });
      }
      // Check if query is direct GPS coordinates (e.g. "48.8584, 2.2945")
      const gpsRegex = /^([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)$/;
      const match = trimmedQuery.match(gpsRegex);
      if (match) {
        const lat = parseFloat(match[1]);
        const lon = parseFloat(match[2]);
        if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
          return NextResponse.json({ error: 'GPS coordinates out of range (-90 to 90 for latitude, -180 to 180 for longitude).' }, { status: 400 });
        }
        queryParam = `${lat},${lon}`;
      } else {
        queryParam = trimmedQuery;
      }
    } else {
      return NextResponse.json({ error: 'Please provide either a location name (q) or coordinates (latitude & longitude).' }, { status: 400 });
    }

    // Step 2: Date range validation (if provided)
    const hasDateRange = startDate || endDate;
    if (hasDateRange) {
      if (!startDate || !endDate) {
        return NextResponse.json({ error: 'Both start date and end date are required for a date range search.' }, { status: 400 });
      }
      if (!isValidDateString(startDate) || !isValidDateString(endDate)) {
        return NextResponse.json({ error: 'Dates must be in YYYY-MM-DD format.' }, { status: 400 });
      }
      if (new Date(startDate) > new Date(endDate)) {
        return NextResponse.json({ error: 'Start date must be before or equal to the end date.' }, { status: 400 });
      }
    }

    // Step 3: Fetch Weather Data
    let weatherData = {};

    if (hasDateRange) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      let data = { forecast: { forecastday: [] } };
      let resolvedLocation = null;

      // WeatherAPI requires separate calls for history and forecast, and dates can span both.
      // We will iterate day by day to fetch the correct data.
      let currentDate = new Date(start);
      while (currentDate <= end) {
        const dStr = currentDate.toISOString().split('T')[0];
        const isPast = currentDate < today;
        const endpoint = isPast ? 'history.json' : 'forecast.json';
        
        const url = `http://api.weatherapi.com/v1/${endpoint}?key=${WEATHER_API_KEY}&q=${encodeURIComponent(queryParam)}&dt=${dStr}`;
        const res = await fetch(url);
        if (!res.ok) {
           return NextResponse.json({ error: 'Weather API request failed for date: ' + dStr + '. The date might be too far in the past or future.' }, { status: 400 });
        }
        const json = await res.json();
        
        if (!resolvedLocation && json.location) {
          resolvedLocation = json.location;
        }
        if (json.forecast && json.forecast.forecastday && json.forecast.forecastday.length > 0) {
          data.forecast.forecastday.push(json.forecast.forecastday[0]);
        }
        currentDate.setDate(currentDate.getDate() + 1);
      }

      if (!resolvedLocation) {
        return NextResponse.json({ error: 'Could not resolve location for the specified date range.' }, { status: 404 });
      }

      const locationName = `${resolvedLocation.name}, ${resolvedLocation.region ? resolvedLocation.region + ', ' : ''}${resolvedLocation.country}`;
      const latitude = resolvedLocation.lat;
      const longitude = resolvedLocation.lon;

      const rangeHistory = data.forecast.forecastday.map((day) => ({
        date: day.date,
        temp_max: day.day.maxtemp_c,
        temp_min: day.day.mintemp_c,
        wind_max: day.day.maxwind_kph,
        weather_code: mapWeatherCode(day.day.condition.code)
      }));

      weatherData = {
        isRange: true,
        locationName,
        latitude,
        longitude,
        startDate,
        endDate,
        rangeHistory
      };
    } else {
      // Standard forecast (current + 6 days, WeatherAPI max free forecast is often 14 but 6 matches our UI)
      const forecastUrl = `http://api.weatherapi.com/v1/forecast.json?key=${WEATHER_API_KEY}&q=${encodeURIComponent(queryParam)}&days=6&aqi=yes`;
      const forecastResponse = await fetch(forecastUrl);
      if (!forecastResponse.ok) {
        throw new Error('Weather forecast API failed. The location could not be resolved or the service is down.');
      }
      const data = await forecastResponse.json();

      const resolvedLocation = data.location;
      const locationName = `${resolvedLocation.name}, ${resolvedLocation.region ? resolvedLocation.region + ', ' : ''}${resolvedLocation.country}`;
      const latitude = resolvedLocation.lat;
      const longitude = resolvedLocation.lon;

      // Extract 6 days forecast (which matches the requested 5-day UI plus current day)
      const dailyForecast = data.forecast.forecastday.slice(0, 6).map((day) => ({
        date: day.date,
        temp_max: day.day.maxtemp_c,
        temp_min: day.day.mintemp_c,
        weather_code: mapWeatherCode(day.day.condition.code),
        uv_index: day.day.uv,
        precip: day.day.totalprecip_mm
      }));

      // Extract hourly forecast for specific times: 6:00 AM, 9:00 AM, 12:00 PM, 3:00 PM, 6:00 PM, 9:00 PM
      const targetHours = [6, 9, 12, 15, 18, 21];
      const todayHours = data.forecast.forecastday[0]?.hour || [];
      const hourlyForecast = targetHours.map((h) => {
        const hourData = todayHours[h] || { temp_c: 0, condition: { code: 1000 }, time: '' };
        return {
          time: hourData.time,
          temp: hourData.temp_c,
          weather_code: mapWeatherCode(hourData.condition.code)
        };
      });

      weatherData = {
        isRange: false,
        locationName,
        latitude,
        longitude,
        current: {
          temp: data.current.temp_c,
          humidity: data.current.humidity,
          feels_like: data.current.feelslike_c,
          is_day: data.current.is_day,
          weather_code: mapWeatherCode(data.current.condition.code),
          wind_speed: data.current.wind_kph,
          cloud_cover: data.current.cloud,
          pressure: data.current.pressure_mb,
          chance_of_rain: data.forecast.forecastday[0]?.day?.daily_chance_of_rain ?? 0,
          uv: data.current.uv,
          air_quality: data.current.air_quality ? data.current.air_quality['us-epa-index'] || 1 : 1,
          sunrise: data.forecast.forecastday[0]?.astro?.sunrise || 'N/A',
          sunset: data.forecast.forecastday[0]?.astro?.sunset || 'N/A'
        },
        forecast: dailyForecast,
        hourly: hourlyForecast
      };
    }

    return NextResponse.json(weatherData);
  } catch (error) {
    console.error('Weather API Error:', error);
    return NextResponse.json({ error: error.message || 'An error occurred while fetching weather data.' }, { status: 500 });
  }
}
