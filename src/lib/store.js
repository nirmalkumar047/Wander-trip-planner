// src/lib/store.js
import { create } from 'zustand';

export const useTripStore = create((set, get) => ({
  // Current trip being planned
  currentTrip: null,
  setCurrentTrip: (trip) => set({ currentTrip: trip }),
  updateCurrentTrip: (data) => set(s => ({ currentTrip: { ...s.currentTrip, ...data } })),

  // Trip form wizard state
  plannerStep: 0,
  setPlannerStep: (step) => set({ plannerStep: step }),

  // Hotels found
  hotels: [],
  setHotels: (hotels) => set({ hotels }),
  savedHotels: [],
  toggleSavedHotel: (hotel) => set(s => {
    const exists = s.savedHotels.find(h => h.place_id === hotel.place_id);
    return {
      savedHotels: exists
        ? s.savedHotels.filter(h => h.place_id !== hotel.place_id)
        : [...s.savedHotels, hotel]
    };
  }),

  // Attractions
  attractions: [],
  setAttractions: (attractions) => set({ attractions }),

  // Restaurants
  restaurants: [],
  setRestaurants: (restaurants) => set({ restaurants }),

  // Itinerary
  itinerary: [],
  setItinerary: (itinerary) => set({ itinerary }),
  updateItineraryDay: (dayIndex, data) => set(s => {
    const updated = [...s.itinerary];
    updated[dayIndex] = { ...updated[dayIndex], ...data };
    return { itinerary: updated };
  }),
  addActivityToDay: (dayIndex, activity) => set(s => {
    const updated = [...s.itinerary];
    updated[dayIndex] = {
      ...updated[dayIndex],
      activities: [...(updated[dayIndex].activities || []), activity]
    };
    return { itinerary: updated };
  }),
  removeActivityFromDay: (dayIndex, actIndex) => set(s => {
    const updated = [...s.itinerary];
    updated[dayIndex].activities.splice(actIndex, 1);
    return { itinerary: [...updated] };
  }),

  // Budget entries
  budgetEntries: [],
  setBudgetEntries: (entries) => set({ budgetEntries: entries }),
  addBudgetEntry: (entry) => set(s => ({ budgetEntries: [...s.budgetEntries, { ...entry, id: Date.now() }] })),
  removeBudgetEntry: (id) => set(s => ({ budgetEntries: s.budgetEntries.filter(e => e.id !== id) })),

  // Packing list
  packingItems: [],
  setPackingItems: (items) => set({ packingItems: items }),
  addPackingItem: (item) => set(s => ({ packingItems: [...s.packingItems, { ...item, id: Date.now(), checked: false }] })),
  togglePackingItem: (id) => set(s => ({
    packingItems: s.packingItems.map(i => i.id === id ? { ...i, checked: !i.checked } : i)
  })),
  removePackingItem: (id) => set(s => ({ packingItems: s.packingItems.filter(i => i.id !== id) })),

  // Weather
  weather: null,
  setWeather: (weather) => set({ weather }),
  forecast: null,
  setForecast: (forecast) => set({ forecast }),

  // Map
  mapCenter: null,
  setMapCenter: (center) => set({ mapCenter: center }),
  selectedPlace: null,
  setSelectedPlace: (place) => set({ selectedPlace: place }),

  // UI
  mapView: 'hotels', // hotels | restaurants | attractions
  setMapView: (view) => set({ mapView: view }),

  // Reset
  reset: () => set({
    currentTrip: null, plannerStep: 0, hotels: [], savedHotels: [],
    attractions: [], restaurants: [], itinerary: [], budgetEntries: [],
    packingItems: [], weather: null, forecast: null, mapCenter: null,
    selectedPlace: null, mapView: 'hotels'
  }),
}));
