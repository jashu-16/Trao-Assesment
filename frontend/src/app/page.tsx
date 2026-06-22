'use client';

import React from 'react';
import Link from 'next/link';
import { Plane, Map, Wallet, Package, Star, ArrowRight, Sparkles, Globe, Shield } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';

const features = [
  {
    icon: <Sparkles className="w-6 h-6" />,
    title: 'AI-Powered Itineraries',
    description: 'Gemini AI generates personalized day-by-day travel plans tailored to your interests, budget, and destination.',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20',
  },
  {
    icon: <Wallet className="w-6 h-6" />,
    title: 'Smart Budget Estimation',
    description: 'Get realistic cost breakdowns for flights, accommodation, food, and activities based on real destination data.',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
  },
  {
    icon: <Star className="w-6 h-6" />,
    title: 'Hotel Recommendations',
    description: 'Curated hotel suggestions across Budget, Mid-Range, and Luxury tiers with ratings and amenities.',
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
  },
  {
    icon: <Package className="w-6 h-6" />,
    title: 'AI Packing Assistant',
    description: 'Weather-aware, activity-specific packing checklists so you never forget essential gear for your trip.',
    color: 'text-violet-400',
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/20',
  },
  {
    icon: <Map className="w-6 h-6" />,
    title: 'Editable Itineraries',
    description: 'Add activities, remove them, or ask AI to regenerate specific days with custom instructions.',
    color: 'text-pink-400',
    bg: 'bg-pink-500/10',
    border: 'border-pink-500/20',
  },
  {
    icon: <Shield className="w-6 h-6" />,
    title: 'Secure & Private',
    description: 'Your trips are completely private. Strict data isolation ensures only you can access your itineraries.',
    color: 'text-slate-400',
    bg: 'bg-slate-700/30',
    border: 'border-slate-600/20',
  },
];

const steps = [
  { step: '01', title: 'Enter Your Details', desc: 'Destination, days, budget, and interests.' },
  { step: '02', title: 'AI Generates Plan', desc: 'Gemini crafts your personalized itinerary in seconds.' },
  { step: '03', title: 'Customize & Explore', desc: 'Edit activities, check budget, pack smart.' },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 overflow-hidden">
      {/* ── Navbar ── */}
      <nav className="border-b border-slate-800/50 backdrop-blur-sm bg-slate-950/80 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <Plane className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg gradient-text">Trao Travel</span>
          </div>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link href="/dashboard">
                <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Go to Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">Sign In</Button>
                </Link>
                <Link href="/register">
                  <Button variant="primary" size="sm">Get Started Free</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative pt-24 pb-32 px-6">
        {/* Background glow orbs */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-20 right-1/4 w-72 h-72 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/2 w-80 h-80 bg-violet-600/8 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-1.5 mb-8">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span className="text-xs text-blue-400 font-medium">Powered by Google Gemini AI</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
            Plan Your Dream Trip{' '}
            <span className="gradient-text">with AI</span>
          </h1>

          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Describe where you want to go. Our AI builds a complete day-by-day itinerary,
            realistic budget breakdown, hotel picks, and a personalized packing list — in seconds.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href={isAuthenticated ? '/trips/new' : '/register'}>
              <Button
                variant="primary"
                size="lg"
                className="animate-pulse-glow"
                rightIcon={<ArrowRight className="w-5 h-5" />}
              >
                {isAuthenticated ? 'Plan a New Trip' : 'Start Planning for Free'}
              </Button>
            </Link>
            {!isAuthenticated && (
              <Link href="/login">
                <Button variant="outline" size="lg">
                  Sign In
                </Button>
              </Link>
            )}
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto">
            {[
              { val: 'AI', label: 'Powered' },
              { val: '∞', label: 'Destinations' },
              { val: '100%', label: 'Private' },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-3xl font-black gradient-text mb-1">{s.val}</div>
                <div className="text-xs text-slate-500 uppercase tracking-widest">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Floating globe */}
        <div className="mt-20 flex justify-center animate-float">
          <div className="relative w-80 h-80 md:w-96 md:h-96">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-indigo-600/20 rounded-full border border-blue-500/20 backdrop-blur-sm flex items-center justify-center">
              <Globe className="w-40 h-40 md:w-48 md:h-48 text-blue-400/60" strokeWidth={0.75} />
            </div>
            {/* Orbit dots */}
            {['top-4 right-16', 'bottom-8 left-8', 'top-1/2 -right-4', 'top-8 -left-4'].map((pos, i) => (
              <div
                key={i}
                className={`absolute ${pos} w-3 h-3 bg-indigo-400 rounded-full blur-sm`}
                style={{ animationDelay: `${i * 0.5}s` }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="py-24 px-6 border-t border-slate-800/50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-slate-400">Three steps to your perfect trip</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {steps.map((s, i) => (
              <div key={i} className="relative">
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-full w-full h-px bg-gradient-to-r from-slate-700 to-transparent z-10" />
                )}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 hover:border-slate-700 transition-colors">
                  <div className="text-4xl font-black gradient-text mb-4">{s.step}</div>
                  <h3 className="font-bold text-white mb-2">{s.title}</h3>
                  <p className="text-sm text-slate-400">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything You Need</h2>
            <p className="text-slate-400">Complete travel planning in one place</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div
                key={i}
                className={`bg-slate-900 border ${f.border} rounded-2xl p-6 hover:scale-[1.02] transition-all duration-300 hover:shadow-xl hover:shadow-black/30`}
              >
                <div className={`w-12 h-12 ${f.bg} ${f.border} border rounded-xl flex items-center justify-center ${f.color} mb-5`}>
                  {f.icon}
                </div>
                <h3 className="font-bold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-6 border-t border-slate-800/50">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-gradient-to-br from-slate-900 to-slate-900 border border-indigo-500/30 rounded-3xl p-12 glow-purple">
            <Plane className="w-12 h-12 text-indigo-400 mx-auto mb-6 animate-float" />
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to <span className="gradient-text">Explore?</span>
            </h2>
            <p className="text-slate-400 mb-8">
              Join thousands of travelers planning smarter with AI.
            </p>
            <Link href={isAuthenticated ? '/trips/new' : '/register'}>
              <Button variant="primary" size="lg" rightIcon={<ArrowRight className="w-5 h-5" />}>
                {isAuthenticated ? 'Plan My Next Trip' : 'Get Started — It\'s Free'}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-800/50 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-md flex items-center justify-center">
              <Plane className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-semibold text-slate-400">Trao Travel</span>
          </div>
          <p className="text-xs text-slate-600">
            Built for the Trao Engineering Assessment · Powered by Gemini 2.0 Flash
          </p>
        </div>
      </footer>
    </div>
  );
}
