// src/pages/LandingPage.jsx
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, Search, Star, ArrowRight, ChevronDown, Globe, Map, Shield, Zap } from 'lucide-react';
import { POPULAR_DESTINATIONS } from '../lib/api';

const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=1920&q=80',
  'https://images.unsplash.com/photo-1503917988258-f87a78e3c995?w=1920&q=80',
  'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1920&q=80',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80',
];

const STATS = [
  { value: '50K+', label: 'Trips Planned' },
  { value: '120+', label: 'Destinations' },
  { value: '4.9★', label: 'User Rating' },
  { value: '200+', label: 'Hotels Listed' },
];

const FEATURES = [
  {
    icon: Map,
    title: 'Smart Itinerary Builder',
    desc: 'AI-powered day-by-day planning with local insights, optimal routing, and time management.',
    color: 'from-sand-400 to-sand-600',
  },
  {
    icon: Globe,
    title: 'Live Hotel & Place Data',
    desc: 'Real-time hotel ratings, prices, and availability powered by Google Places API.',
    color: 'from-ocean-400 to-ocean-600',
  },
  {
    icon: Shield,
    title: 'Budget Tracker',
    desc: 'Set your budget and track every expense. Never overspend on your dream vacation.',
    color: 'from-forest-400 to-forest-600',
  },
  {
    icon: Zap,
    title: 'Packing Assistant',
    desc: 'Smart packing lists tailored to your destination, weather, and trip duration.',
    color: 'from-dusk-400 to-dusk-600',
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [heroIdx, setHeroIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    const timer = setInterval(() => setHeroIdx(i => (i + 1) % HERO_IMAGES.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/auth?redirect=/plan&dest=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0d1a]">
      <div className="noise-overlay" />

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Background slideshow */}
        <AnimatePresence mode="sync">
          <motion.div
            key={heroIdx}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5 }}
            className="absolute inset-0 z-0"
          >
            <img
              src={HERO_IMAGES[heroIdx]}
              alt=""
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-[#0d0d1a]" />
          </motion.div>
        </AnimatePresence>

        {/* Navbar overlay */}
        <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-8 py-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sand-400 to-sand-600 flex items-center justify-center">
              <Compass className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl text-white">Wanderlust</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/explore" className="text-white/70 hover:text-white text-sm font-medium transition-colors">
              Explore
            </Link>
            <Link to="/auth" className="text-white/70 hover:text-white text-sm font-medium transition-colors">
              Sign In
            </Link>
            <Link
              to="/auth?mode=signup"
              className="bg-sand-500 hover:bg-sand-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:scale-105"
            >
              Start Planning
            </Link>
          </div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : 30 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full mb-6 text-sm text-sand-300">
              <Star className="w-4 h-4 fill-sand-400 text-sand-400" />
              <span>Trusted by 50,000+ travellers worldwide</span>
            </div>

            <h1 className="font-display text-6xl md:text-8xl font-bold text-white mb-6 leading-tight">
              Your Perfect
              <br />
              <span className="gradient-text italic">Journey</span> Awaits
            </h1>

            <p className="text-white/70 text-xl md:text-2xl mb-10 max-w-2xl mx-auto font-light">
              Plan every detail — hotels, itineraries, budget, and more —
              all in one beautiful app.
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="flex items-center gap-3 glass rounded-2xl p-2 max-w-2xl mx-auto mb-8 border border-white/10">
              <Search className="w-5 h-5 text-white/40 ml-3 flex-shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Where do you want to go?"
                className="flex-1 bg-transparent text-white placeholder-white/40 outline-none text-lg py-2"
              />
              <button
                type="submit"
                className="bg-sand-500 hover:bg-sand-600 text-white px-6 py-3 rounded-xl font-semibold transition-all hover:scale-105 flex items-center gap-2 flex-shrink-0"
              >
                Plan Trip <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Popular Destinations */}
            <div className="flex flex-wrap justify-center gap-2">
              {POPULAR_DESTINATIONS.slice(0, 6).map(dest => (
                <button
                  key={dest.name}
                  onClick={() => navigate(`/auth?redirect=/plan&dest=${dest.name}`)}
                  className="glass hover:glass-warm px-4 py-2 rounded-full text-sm text-white/70 hover:text-sand-300 transition-all border border-white/10 hover:border-sand-500/30"
                >
                  {dest.emoji} {dest.name}
                </button>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <ChevronDown className="w-6 h-6 text-white/40" />
        </motion.div>

        {/* Hero image dots */}
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-10 flex gap-2">
          {HERO_IMAGES.map((_, i) => (
            <button
              key={i}
              onClick={() => setHeroIdx(i)}
              className={`w-2 h-2 rounded-full transition-all ${i === heroIdx ? 'bg-sand-400 w-6' : 'bg-white/30'}`}
            />
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 border-y border-white/5">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="font-display text-4xl font-bold gradient-text mb-1">{stat.value}</div>
                <div className="text-white/50 text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-display text-5xl font-bold text-white mb-4">
              Everything You Need
            </h2>
            <p className="text-white/50 text-lg max-w-2xl mx-auto">
              From planning to packing, we've got every part of your journey covered.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((feat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="glass rounded-2xl p-6 card-hover border border-white/5"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feat.color} flex items-center justify-center mb-4`}>
                  <feat.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-white text-lg mb-2">{feat.title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Destinations showcase */}
      <section className="py-24 px-6 bg-gradient-to-b from-transparent to-black/20">
        <div className="max-w-6xl mx-auto">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="font-display text-5xl font-bold text-white text-center mb-4"
          >
            Popular Destinations
          </motion.h2>
          <p className="text-white/50 text-center mb-12">Discover where others are exploring</p>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {POPULAR_DESTINATIONS.map((dest, i) => (
              <motion.button
                key={dest.name}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                viewport={{ once: true }}
                onClick={() => navigate(`/auth?mode=signup`)}
                className="group glass rounded-2xl p-5 text-left hover:glass-warm border border-white/5 hover:border-sand-500/30 transition-all card-hover"
              >
                <div className="text-4xl mb-3">{dest.emoji}</div>
                <div className="font-semibold text-white">{dest.name}</div>
                <div className="text-white/40 text-sm">{dest.country}</div>
                <div className="mt-2 inline-block px-2 py-0.5 rounded-full bg-sand-500/20 text-sand-300 text-xs">
                  {dest.tag}
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto glass-warm rounded-3xl p-12 text-center border border-sand-500/20"
        >
          <h2 className="font-display text-5xl font-bold text-white mb-4">
            Ready to Explore?
          </h2>
          <p className="text-white/60 text-lg mb-8 max-w-xl mx-auto">
            Join thousands of travellers who plan smarter, spend wiser, and experience more.
          </p>
          <Link
            to="/auth?mode=signup"
            className="inline-flex items-center gap-2 bg-sand-500 hover:bg-sand-600 text-white px-8 py-4 rounded-2xl text-lg font-semibold transition-all hover:scale-105 animate-pulse-glow"
          >
            Start Planning for Free <ArrowRight className="w-5 h-5" />
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6 text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Compass className="w-5 h-5 text-sand-400" />
          <span className="font-display font-bold text-white">Wanderlust</span>
        </div>
        <p className="text-white/30 text-sm">
          © 2025 Wanderlust. Built for explorers, by explorers.
        </p>
      </footer>
    </div>
  );
}
