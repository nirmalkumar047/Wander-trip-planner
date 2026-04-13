// src/lib/firestore.js
import {
  collection, doc, addDoc, setDoc, getDoc, getDocs,
  updateDoc, deleteDoc, query, where, orderBy, serverTimestamp, onSnapshot
} from 'firebase/firestore';
import { db } from './firebase';

// ── TRIPS ────────────────────────────────────────────────────
export const createTrip = async (userId, tripData) => {
  const ref = await addDoc(collection(db, 'trips'), {
    ...tripData,
    userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    status: 'planning',
  });
  return ref.id;
};

export const getUserTrips = async (userId) => {
  const q = query(
    collection(db, 'trips'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const getTripById = async (tripId) => {
  const ref = doc(db, 'trips', tripId);
  const snap = await getDoc(ref);
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

export const updateTrip = async (tripId, data) => {
  const ref = doc(db, 'trips', tripId);
  await updateDoc(ref, { ...data, updatedAt: serverTimestamp() });
};

export const deleteTrip = async (tripId) => {
  await deleteDoc(doc(db, 'trips', tripId));
};

export const subscribeToTrips = (userId, callback) => {
  const q = query(
    collection(db, 'trips'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
};

// ── ITINERARY ─────────────────────────────────────────────────
export const saveItinerary = async (tripId, days) => {
  const ref = doc(db, 'itineraries', tripId);
  await setDoc(ref, { days, updatedAt: serverTimestamp() }, { merge: true });
};

export const getItinerary = async (tripId) => {
  const ref = doc(db, 'itineraries', tripId);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
};

// ── SAVED HOTELS ──────────────────────────────────────────────
export const saveHotel = async (userId, tripId, hotel) => {
  const ref = doc(db, 'savedHotels', `${userId}_${tripId}_${hotel.place_id}`);
  await setDoc(ref, { userId, tripId, hotel, savedAt: serverTimestamp() });
};

export const removeSavedHotel = async (userId, tripId, placeId) => {
  await deleteDoc(doc(db, 'savedHotels', `${userId}_${tripId}_${placeId}`));
};

export const getSavedHotels = async (userId, tripId) => {
  const q = query(
    collection(db, 'savedHotels'),
    where('userId', '==', userId),
    where('tripId', '==', tripId)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => d.data().hotel);
};

// ── USER PROFILE ──────────────────────────────────────────────
export const createUserProfile = async (userId, data) => {
  const ref = doc(db, 'users', userId);
  await setDoc(ref, {
    ...data,
    createdAt: serverTimestamp(),
    preferences: { currency: 'USD', unitSystem: 'metric' },
  }, { merge: true });
};

export const getUserProfile = async (userId) => {
  const ref = doc(db, 'users', userId);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
};

export const updateUserProfile = async (userId, data) => {
  const ref = doc(db, 'users', userId);
  await updateDoc(ref, { ...data, updatedAt: serverTimestamp() });
};

// ── REVIEWS ────────────────────────────────────────────────────
export const addReview = async (userId, tripId, review) => {
  await addDoc(collection(db, 'reviews'), {
    userId, tripId, ...review,
    createdAt: serverTimestamp(),
  });
};

export const getTripReviews = async (tripId) => {
  const q = query(collection(db, 'reviews'), where('tripId', '==', tripId));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

// ── PACKING LIST ──────────────────────────────────────────────
export const savePackingList = async (tripId, items) => {
  const ref = doc(db, 'packingLists', tripId);
  await setDoc(ref, { items, updatedAt: serverTimestamp() }, { merge: true });
};

export const getPackingList = async (tripId) => {
  const ref = doc(db, 'packingLists', tripId);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data().items : [];
};

// ── BUDGET TRACKER ────────────────────────────────────────────
export const saveBudgetEntries = async (tripId, entries) => {
  const ref = doc(db, 'budgets', tripId);
  await setDoc(ref, { entries, updatedAt: serverTimestamp() }, { merge: true });
};

export const getBudgetEntries = async (tripId) => {
  const ref = doc(db, 'budgets', tripId);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data().entries : [];
};
