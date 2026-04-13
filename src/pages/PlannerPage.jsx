// src/pages/PlannerPage.jsx
import { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { createTrip, updateTrip, getTripById } from '../lib/firestore';
import { useTripStore } from '../lib/store';
import { POPULAR_DESTINATIONS } from '../lib/api';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import {
  MapPin, Calendar, Users, DollarSign, Compass, Heart,
  Briefcase, User, Baby, Check, ChevronRight, ChevronLeft,
  Mountain, Sun, Camera, Wine, Palmtree, Building, Search
} from 'lucide-react';
import toast from 'react-hot-toast';
import { addDays, differenceInDays } from 'date-fns';

const STEPS = [
  { id: 'destination', label: 'Destination', icon: MapPin },
  { id: 'dates', label: 'Dates', icon: Calendar },
  { id: 'group', label: 'Group', icon: Users },
  { id: 'journey', label: 'Journey', icon: Compass },
  { id: 'budget', label: 'Budget', icon: DollarSign },
  { id: 'review', label: 'Review', icon: Check },
];

const GROUP_TYPES = [
  { value: 'solo', label: 'Solo', icon: User, desc: 'Just me, myself and I', emoji: '🧳' },
  { value: 'couple', label: 'Couple', icon: Heart, desc: 'Romantic getaway', emoji: '💑' },
  { value: 'friends', label: 'Friends', icon: Users, desc: 'Squad goals', emoji: '👫' },
  { value: 'family', label: 'Family', icon: Baby, desc: 'Family fun trip', emoji: '👨‍👩‍👧‍👦' },
  { value: 'business', label: 'Business', icon: Briefcase, desc: 'Work & explore', emoji: '💼' },
];

const JOURNEY_TYPES = [
  { value: 'adventure', label: 'Adventure', emoji: '🏔️', desc: 'Hiking, extreme sports, outdoor thrills', color: 'from-forest-600 to-forest-800' },
  { value: 'relaxation', label: 'Relaxation', emoji: '🌴', desc: 'Beaches, spas, rest & recharge', color: 'from-ocean-600 to-ocean-800' },
  { value: 'cultural', label: 'Cultural', emoji: '🏛️', desc: 'Museums, history, local experiences', color: 'from-sand-600 to-sand-800' },
  { value: 'honeymoon', label: 'Honeymoon', emoji: '💑', desc: 'Romantic, intimate, luxurious', color: 'from-dusk-600 to-dusk-800' },
  { value: 'foodie', label: 'Foodie', emoji: '🍜', desc: 'Culinary tours, street food, dining', color: 'from-red-600 to-red-800' },
  { value: 'wildlife', label: 'Wildlife', emoji: '🦁', desc: 'Safaris, nature, wildlife spotting', color: 'from-yellow-600 to-yellow-800' },
  { value: 'city', label: 'City Break', emoji: '🏙️', desc: 'Urban exploration, nightlife, shopping', color: 'from-slate-600 to-slate-800' },
  { value: 'luxury', label: 'Luxury', emoji: '✨', desc: '5-star hotels, exclusive experiences', color: 'from-amber-600 to-amber-800' },
];

const BUDGET_RANGES = [
  { value: 'budget', label: 'Budget', range: '$0 – $1,000', icon: '🎒', desc: 'Hostels, street food, free activities', defaultBudget: 500 },
  { value: 'moderate', label: 'Moderate', range: '$1,000 – $3,000', icon: '🏨', desc: '3-star hotels, local restaurants', defaultBudget: 2000 },
  { value: 'comfort', label: 'Comfort', range: '$3,000 – $7,000', icon: '⭐', desc: '4-star hotels, quality dining', defaultBudget: 5000 },
  { value: 'luxury', label: 'Luxury', range: '$7,000+', icon: '👑', desc: '5-star resorts, fine dining, VIP', defaultBudget: 10000 },
];

export default function PlannerPage() {
  const { tripId } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { plannerStep, setPlannerStep } = useTripStore();

  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [destSearch, setDestSearch] = useState('');
  const [form, setForm] = useState({
    destination: searchParams.get('dest') || '',
    country: '',
    startDate: null,
    endDate: null,
    days: 0,
    groupType: '',
    groupSize: 2,
    journeyType: '',
    budgetType: '',
    budget: '',
    currency: 'USD',
    notes: '',
    coverImage: '',
  });

  useEffect(() => {
    if (tripId) {
      getTripById(tripId).then(trip => {
        if (trip) {
          setForm({
            ...trip,
            startDate: trip.startDate ? new Date(trip.startDate) : null,
            endDate: trip.endDate ? new Date(trip.endDate) : null,
          });
        }
      });
    }
  }, [tripId]);

  useEffect(() => {
    if (form.startDate && form.endDate) {
      const days = differenceInDays(form.endDate, form.startDate);
      setForm(f => ({ ...f, days: Math.max(days, 1) }));
    }
  }, [form.startDate, form.endDate]);

  const update = (field) => (value) => setForm(f => ({ ...f, [field]: value }));

  const filteredDests = POPULAR_DESTINATIONS.filter(d =>
    d.name.toLowerCase().includes(destSearch.toLowerCase()) ||
    d.country.toLowerCase().includes(destSearch.toLowerCase())
  );

  const handleNext = () => {
    if (!validateStep()) return;
    setStep(s => Math.min(s + 1, STEPS.length - 1));
  };

  const handleBack = () => setStep(s => Math.max(s - 1, 0));

  const validateStep = () => {
    if (step === 0 && !form.destination.trim()) { toast.error('Please select a destination'); return false; }
    if (step === 1 && (!form.startDate || !form.endDate)) { toast.error('Please select travel dates'); return false; }
    if (step === 2 && !form.groupType) { toast.error('Please select your group type'); return false; }
    if (step === 3 && !form.journeyType) { toast.error('Please select a journey type'); return false; }
    if (step === 4 && !form.budget) { toast.error('Please enter your budget'); return false; }
    return true;
  };

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const tripData = {
        ...form,
        startDate: form.startDate?.toISOString(),
        endDate: form.endDate?.toISOString(),
        status: 'planning',
      };
      let id = tripId;
      if (tripId) {
        await updateTrip(tripId, tripData);
        toast.success('Trip updated! ✈️');
      } else {
        id = await createTrip(user.uid, tripData);
        toast.success('Trip created! Let\'s plan! 🗺️');
      }
      navigate(`/trip/${id}`);
    } catch (err) {
      toast.error('Failed to save trip: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen pt-16 bg-[#0d0d1a]">
      <div className="noise-overlay" />

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="font-display text-4xl font-bold text-white mb-2">
            {tripId ? 'Edit Your Trip' : 'Plan Your Trip'}
          </h1>
          <p className="text-white/50">Fill in the details below to get started</p>
        </div>

        {/* Stepper */}
        <div className="flex items-center mb-10 px-2">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center flex-1 last:flex-none">
              <button
                onClick={() => i < step && setStep(i)}
                className={`flex flex-col items-center gap-1 group ${i <= step ? 'cursor-pointer' : 'cursor-default'}`}
              >
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  i < step ? 'bg-sand-500 text-white' :
                  i === step ? 'bg-sand-500/20 text-sand-400 ring-2 ring-sand-500' :
                  'bg-white/5 text-white/30'
                }`}>
                  {i < step ? <Check className="w-4 h-4" /> : <s.icon className="w-4 h-4" />}
                </div>
                <span className={`hidden sm:block text-xs transition-colors ${i === step ? 'text-sand-400 font-semibold' : 'text-white/30'}`}>
                  {s.label}
                </span>
              </button>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 transition-all ${i < step ? 'bg-sand-500' : 'bg-white/10'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="glass rounded-3xl border border-white/5 p-6 sm:p-8 min-h-[400px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.25 }}
            >
              {/* Step 0 — Destination */}
              {step === 0 && (
                <div>
                  <h2 className="font-display text-2xl font-bold text-white mb-1">Where to?</h2>
                  <p className="text-white/50 text-sm mb-6">Search or pick from popular destinations</p>

                  <div className="relative mb-6">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                    <input
                      value={form.destination || destSearch}
                      onChange={e => { setDestSearch(e.target.value); update('destination')(e.target.value); }}
                      placeholder="Search destinations..."
                      className="input-field pl-10"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {filteredDests.map(dest => (
                      <button
                        key={dest.name}
                        onClick={() => {
                          update('destination')(dest.name);
                          update('country')(dest.country);
                          setDestSearch('');
                        }}
                        className={`journey-card rounded-2xl p-4 text-left glass border ${
                          form.destination === dest.name ? 'selected' : 'border-white/5'
                        }`}
                      >
                        <div className="text-3xl mb-2">{dest.emoji}</div>
                        <div className="font-semibold text-white text-sm">{dest.name}</div>
                        <div className="text-white/40 text-xs">{dest.country}</div>
                        <div className="mt-1.5 text-xs text-sand-400">{dest.tag}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 1 — Dates */}
              {step === 1 && (
                <div>
                  <h2 className="font-display text-2xl font-bold text-white mb-1">When are you going?</h2>
                  <p className="text-white/50 text-sm mb-6">Select your travel dates</p>

                  <div className="grid sm:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="block text-white/60 text-sm mb-2">Departure Date</label>
                      <DatePicker
                        selected={form.startDate}
                        onChange={date => {
                          update('startDate')(date);
                          if (form.endDate && date > form.endDate) update('endDate')(null);
                        }}
                        minDate={new Date()}
                        placeholderText="Select start date"
                        className="input-field w-full"
                        dateFormat="MMM d, yyyy"
                      />
                    </div>
                    <div>
                      <label className="block text-white/60 text-sm mb-2">Return Date</label>
                      <DatePicker
                        selected={form.endDate}
                        onChange={update('endDate')}
                        minDate={form.startDate ? addDays(form.startDate, 1) : new Date()}
                        placeholderText="Select end date"
                        className="input-field w-full"
                        dateFormat="MMM d, yyyy"
                        disabled={!form.startDate}
                      />
                    </div>
                  </div>

                  {form.days > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="glass-warm rounded-2xl p-4 border border-sand-500/20 text-center"
                    >
                      <div className="font-display text-4xl font-bold gradient-text">{form.days}</div>
                      <div className="text-white/60 text-sm mt-1">Night{form.days !== 1 ? 's' : ''} of adventure</div>
                    </motion.div>
                  )}
                </div>
              )}

              {/* Step 2 — Group */}
              {step === 2 && (
                <div>
                  <h2 className="font-display text-2xl font-bold text-white mb-1">Who's coming?</h2>
                  <p className="text-white/50 text-sm mb-6">Tell us about your travel group</p>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
                    {GROUP_TYPES.map(g => (
                      <button
                        key={g.value}
                        onClick={() => update('groupType')(g.value)}
                        className={`journey-card rounded-2xl p-4 text-left glass border ${
                          form.groupType === g.value ? 'selected' : 'border-white/5'
                        }`}
                      >
                        <div className="text-3xl mb-2">{g.emoji}</div>
                        <div className="font-semibold text-white text-sm">{g.label}</div>
                        <div className="text-white/40 text-xs mt-0.5">{g.desc}</div>
                      </button>
                    ))}
                  </div>

                  {form.groupType && form.groupType !== 'solo' && (
                    <div>
                      <label className="block text-white/60 text-sm mb-2">
                        Number of Travellers: <span className="text-sand-400 font-semibold">{form.groupSize}</span>
                      </label>
                      <input
                        type="range"
                        min="2"
                        max="20"
                        value={form.groupSize}
                        onChange={e => update('groupSize')(Number(e.target.value))}
                        className="w-full accent-sand-500"
                      />
                      <div className="flex justify-between text-white/30 text-xs mt-1">
                        <span>2</span><span>10</span><span>20</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Step 3 — Journey Type */}
              {step === 3 && (
                <div>
                  <h2 className="font-display text-2xl font-bold text-white mb-1">What's your vibe?</h2>
                  <p className="text-white/50 text-sm mb-6">Choose the type of experience you're after</p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {JOURNEY_TYPES.map(j => (
                      <button
                        key={j.value}
                        onClick={() => update('journeyType')(j.value)}
                        className={`journey-card rounded-2xl p-4 text-center glass border ${
                          form.journeyType === j.value ? 'selected' : 'border-white/5'
                        }`}
                      >
                        <div className="text-3xl mb-2">{j.emoji}</div>
                        <div className="font-semibold text-white text-sm">{j.label}</div>
                        <div className="text-white/40 text-xs mt-1 leading-snug">{j.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 4 — Budget */}
              {step === 4 && (
                <div>
                  <h2 className="font-display text-2xl font-bold text-white mb-1">What's your budget?</h2>
                  <p className="text-white/50 text-sm mb-6">Set your spending plan for the whole trip</p>

                  <div className="grid sm:grid-cols-2 gap-3 mb-6">
                    {BUDGET_RANGES.map(b => (
                      <button
                        key={b.value}
                        onClick={() => {
                          update('budgetType')(b.value);
                          update('budget')(b.defaultBudget.toString());
                        }}
                        className={`journey-card rounded-2xl p-4 text-left glass border ${
                          form.budgetType === b.value ? 'selected' : 'border-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-2xl">{b.icon}</span>
                          <div>
                            <div className="font-semibold text-white text-sm">{b.label}</div>
                            <div className="text-sand-400 text-xs">{b.range}</div>
                          </div>
                        </div>
                        <div className="text-white/40 text-xs">{b.desc}</div>
                      </button>
                    ))}
                  </div>

                  <div>
                    <label className="block text-white/60 text-sm mb-2">Exact Budget (optional)</label>
                    <div className="flex gap-3">
                      <select
                        value={form.currency}
                        onChange={e => update('currency')(e.target.value)}
                        className="input-field w-24 flex-shrink-0"
                      >
                        {['USD', 'EUR', 'GBP', 'INR', 'JPY', 'AUD', 'CAD', 'SGD'].map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        placeholder="Enter amount"
                        value={form.budget}
                        onChange={e => update('budget')(e.target.value)}
                        className="input-field flex-1"
                        min="0"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 5 — Review */}
              {step === 5 && (
                <div>
                  <h2 className="font-display text-2xl font-bold text-white mb-1">Review Your Trip</h2>
                  <p className="text-white/50 text-sm mb-6">Everything look good? Let's go!</p>

                  <div className="glass-warm rounded-2xl p-6 border border-sand-500/20 mb-6">
                    <div className="flex items-start gap-4">
                      <div className="text-5xl">
                        {POPULAR_DESTINATIONS.find(d => d.name === form.destination)?.emoji || '✈️'}
                      </div>
                      <div>
                        <h3 className="font-display text-2xl font-bold text-white">{form.destination}</h3>
                        <p className="text-white/50">{form.country}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-6">
                      {[
                        { label: 'Duration', value: `${form.days} days` },
                        { label: 'Group', value: `${form.groupType}${form.groupType !== 'solo' ? ` · ${form.groupSize} people` : ''}` },
                        { label: 'Journey', value: form.journeyType },
                        { label: 'Budget', value: form.budget ? `${form.currency} ${Number(form.budget).toLocaleString()}` : form.budgetType },
                      ].map(({ label, value }) => (
                        <div key={label}>
                          <div className="text-white/40 text-xs uppercase tracking-wider">{label}</div>
                          <div className="text-white font-semibold capitalize mt-0.5">{value || '—'}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-white/60 text-sm mb-2">Any special notes or requirements?</label>
                    <textarea
                      value={form.notes}
                      onChange={e => update('notes')(e.target.value)}
                      placeholder="e.g. Vegetarian meals, wheelchair access, celebrating anniversary..."
                      rows={3}
                      className="input-field resize-none"
                    />
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Nav buttons */}
        <div className="flex items-center justify-between mt-6">
          <button
            onClick={handleBack}
            disabled={step === 0}
            className="flex items-center gap-2 px-5 py-3 glass rounded-xl text-white/60 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all border border-white/5"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </button>

          <div className="text-white/30 text-sm">
            {step + 1} / {STEPS.length}
          </div>

          {step < STEPS.length - 1 ? (
            <button
              onClick={handleNext}
              className="flex items-center gap-2 bg-sand-500 hover:bg-sand-600 text-white px-6 py-3 rounded-xl font-semibold transition-all hover:scale-105"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={saving}
              className="flex items-center gap-2 bg-sand-500 hover:bg-sand-600 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-semibold transition-all hover:scale-105 animate-pulse-glow"
            >
              {saving ? 'Saving...' : '🚀 Start Planning!'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
