// src/lib/api.js
// ─────────────────────────────────────────────────────────────
// All external API calls centralized here
// ─────────────────────────────────────────────────────────────

const OPENWEATHER_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const UNSPLASH_KEY = import.meta.env.VITE_UNSPLASH_ACCESS_KEY;
const GOOGLE_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

// ── WEATHER ───────────────────────────────────────────────────
export const fetchWeather = async (city) => {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${OPENWEATHER_KEY}&units=metric`
    );
    return await res.json();
  } catch (e) {
    console.error('Weather fetch failed:', e);
    return null;
  }
};

export const fetchForecast = async (city) => {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${OPENWEATHER_KEY}&units=metric&cnt=40`
    );
    return await res.json();
  } catch (e) {
    console.error('Forecast fetch failed:', e);
    return null;
  }
};

// ── DESTINATION IMAGES ────────────────────────────────────────
export const fetchDestinationImages = async (query, count = 6) => {
  try {
    const res = await fetch(
      `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=${count}&orientation=landscape`,
      { headers: { Authorization: `Client-ID ${UNSPLASH_KEY}` } }
    );
    const data = await res.json();
    return data.results || [];
  } catch (e) {
    console.error('Unsplash fetch failed:', e);
    return [];
  }
};

export const fetchRandomDestinationImage = async (query) => {
  try {
    const res = await fetch(
      `https://api.unsplash.com/photos/random?query=${encodeURIComponent(query)}&orientation=landscape`,
      { headers: { Authorization: `Client-ID ${UNSPLASH_KEY}` } }
    );
    return await res.json();
  } catch (e) {
    return null;
  }
};

// ── GOOGLE PLACES ─────────────────────────────────────────────
// Note: Google Places API requires server-side proxy in production
// to avoid exposing the API key. For development, use the JS SDK loader.

export const searchNearbyHotels = (map, location, radius = 5000) => {
  return new Promise((resolve, reject) => {
    const service = new window.google.maps.places.PlacesService(map);
    service.nearbySearch({
      location,
      radius,
      type: 'lodging',
    }, (results, status) => {
      if (status === window.google.maps.places.PlacesServiceStatus.OK) {
        resolve(results);
      } else {
        reject(status);
      }
    });
  });
};

export const searchNearbyRestaurants = (map, location, radius = 2000) => {
  return new Promise((resolve, reject) => {
    const service = new window.google.maps.places.PlacesService(map);
    service.nearbySearch({
      location,
      radius,
      type: 'restaurant',
    }, (results, status) => {
      if (status === window.google.maps.places.PlacesServiceStatus.OK) {
        resolve(results);
      } else {
        reject(status);
      }
    });
  });
};

export const searchNearbyAttractions = (map, location, radius = 5000) => {
  return new Promise((resolve, reject) => {
    const service = new window.google.maps.places.PlacesService(map);
    service.nearbySearch({
      location,
      radius,
      type: 'tourist_attraction',
    }, (results, status) => {
      if (status === window.google.maps.places.PlacesServiceStatus.OK) {
        resolve(results);
      } else {
        reject(status);
      }
    });
  });
};

export const getPlaceDetails = (map, placeId) => {
  return new Promise((resolve, reject) => {
    const service = new window.google.maps.places.PlacesService(map);
    service.getDetails({
      placeId,
      fields: ['name', 'rating', 'formatted_address', 'photos', 'price_level',
               'opening_hours', 'reviews', 'website', 'formatted_phone_number',
               'geometry', 'user_ratings_total', 'types'],
    }, (result, status) => {
      if (status === window.google.maps.places.PlacesServiceStatus.OK) {
        resolve(result);
      } else {
        reject(status);
      }
    });
  });
};

export const geocodeCity = async (cityName) => {
  try {
    const res = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(cityName)}&key=${GOOGLE_KEY}`
    );
    const data = await res.json();
    if (data.results && data.results.length > 0) {
      const loc = data.results[0].geometry.location;
      return { lat: loc.lat, lng: loc.lng, formattedAddress: data.results[0].formatted_address };
    }
    return null;
  } catch (e) {
    console.error('Geocode failed:', e);
    return null;
  }
};

// ── POPULAR DESTINATIONS (static fallback) ────────────────────
export const POPULAR_DESTINATIONS = [
  { name: 'Paris', country: 'France', emoji: '🗼', tag: 'Romance', color: '#f9edd8' },
  { name: 'Tokyo', country: 'Japan', emoji: '⛩️', tag: 'Culture', color: '#e8f4f8' },
  { name: 'Bali', country: 'Indonesia', emoji: '🌴', tag: 'Beach', color: '#e8f5e9' },
  { name: 'New York', country: 'USA', emoji: '🗽', tag: 'City', color: '#fce4ec' },
  { name: 'Santorini', country: 'Greece', emoji: '🏛️', tag: 'Island', color: '#e8eaf6' },
  { name: 'Dubai', country: 'UAE', emoji: '🏙️', tag: 'Luxury', color: '#fff8e1' },
  { name: 'Maldives', country: 'Maldives', emoji: '🐠', tag: 'Beach', color: '#e0f7fa' },
  { name: 'Rome', country: 'Italy', emoji: '🏛️', tag: 'History', color: '#fbe9e7' },
  { name: 'Bangkok', country: 'Thailand', emoji: '🐘', tag: 'Adventure', color: '#f3e5f5' },
  { name: 'Cape Town', country: 'South Africa', emoji: '🦁', tag: 'Nature', color: '#e8f5e9' },
  { name: 'Goa', country: 'India', emoji: '🌊', tag: 'Beach', color: '#fff3e0' },
  { name: 'Kyoto', country: 'Japan', emoji: '🌸', tag: 'Culture', color: '#fce4ec' },
];

// ── CURRENCY EXCHANGE (free: exchangerate-api) ─────────────────
export const fetchExchangeRates = async (base = 'USD') => {
  try {
    const res = await fetch(`https://open.er-api.com/v6/latest/${base}`);
    return await res.json();
  } catch (e) {
    return null;
  }
};
