/**
 * Central Configuration Module
 * Gracefully detects whether external services are configured
 * or if demo / mock / open-source fallbacks should be used.
 */

export interface AppConfig {
  googleMaps: {
    apiKey: string | null;
    isConfigured: boolean;
  };
  googleGeocoding: {
    apiKey: string | null;
    isConfigured: boolean;
  };
  googleRoads: {
    apiKey: string | null;
    isConfigured: boolean;
  };
  ai: {
    apiKey: string | null;
    isConfigured: boolean;
  };
  weather: {
    apiKey: string | null;
    isConfigured: boolean;
  };
  databaseUrl: string | null;
  appUrl: string;
}

export const config: AppConfig = {
  googleMaps: {
    apiKey: process.env.GOOGLE_MAPS_API_KEY || null,
    isConfigured: Boolean(process.env.GOOGLE_MAPS_API_KEY && process.env.GOOGLE_MAPS_API_KEY.trim() !== ''),
  },
  googleGeocoding: {
    apiKey: process.env.GOOGLE_GEOCODING_API_KEY || process.env.GOOGLE_MAPS_API_KEY || null,
    isConfigured: Boolean(
      (process.env.GOOGLE_GEOCODING_API_KEY && process.env.GOOGLE_GEOCODING_API_KEY.trim() !== '') ||
      (process.env.GOOGLE_MAPS_API_KEY && process.env.GOOGLE_MAPS_API_KEY.trim() !== '')
    ),
  },
  googleRoads: {
    apiKey: process.env.GOOGLE_ROADS_API_KEY || process.env.GOOGLE_MAPS_API_KEY || null,
    isConfigured: Boolean(
      (process.env.GOOGLE_ROADS_API_KEY && process.env.GOOGLE_ROADS_API_KEY.trim() !== '') ||
      (process.env.GOOGLE_MAPS_API_KEY && process.env.GOOGLE_MAPS_API_KEY.trim() !== '')
    ),
  },
  ai: {
    apiKey: process.env.AI_API_KEY || null,
    isConfigured: Boolean(process.env.AI_API_KEY && process.env.AI_API_KEY.trim() !== ''),
  },
  weather: {
    apiKey: process.env.WEATHER_API_KEY || null,
    isConfigured: Boolean(process.env.WEATHER_API_KEY && process.env.WEATHER_API_KEY.trim() !== ''),
  },
  databaseUrl: process.env.DATABASE_URL || null,
  appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
};

export default config;
