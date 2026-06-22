'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Plane, MapPin, Calendar, Wallet, Tag, ArrowLeft,
  ArrowRight, Sparkles, Loader2, CheckCircle2
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import api from '@/lib/api';
import { CreateTripPayload, BudgetTier, Trip } from '@/types';
import axios from 'axios';

const INTERESTS = [
  'Food & Dining', 'Culture & History', 'Adventure', 'Shopping',
  'Nature & Outdoors', 'Nightlife', 'Art & Museums', 'Photography',
  'Beaches', 'Hiking', 'Architecture', 'Local Experiences',
];

const BUDGET_OPTIONS: { value: BudgetTier; label: string; desc: string; color: string }[] = [
  { value: 'Low', label: 'Budget', desc: 'Hostels, street food, free attractions', color: 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400' },
  { value: 'Medium', label: 'Comfortable', desc: '3-star hotels, local restaurants, paid tours', color: 'border-amber-500/50 bg-amber-500/10 text-amber-400' },
  { value: 'High', label: 'Luxury', desc: '5-star hotels, fine dining, premium experiences', color: 'border-violet-500/50 bg-violet-500/10 text-violet-400' },
];

type Step = 1 | 2 | 3;

export default function NewTripPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [step, setStep] = useState<Step>(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState<CreateTripPayload>({
    destination: '',
    durationDays: 5,
    budgetTier: 'Medium',
    interests: [],
  });

  React.useEffect(() => {
    if (!isAuthenticated) router.push('/login');
  }, [isAuthenticated, router]);

  const toggleInterest = (interest: string) => {
    setForm((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }));
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError('');
    try {
      const { data } = await api.post<Trip>('/api/trips', form);
      router.push(`/trips/${data._id}`);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || 'Generation failed. Please try again.');
      } else {
        setError('An unexpected error occurred.');
      }
      setIsGenerating(false);
    }
  };

  const canProceedStep1 = form.destination.trim().length >= 2 && form.durationDays >= 1;
  const canProceedStep2 = !!form.budgetTier && form.interests.length >= 1;

  if (isGenerating) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-6 px-6">
        <div className="relative">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center animate-pulse-glow">
            <Sparkles className="w-10 h-10 text-white animate-spin" style={{ animationDuration: '3s' }} />
          </div>
        </div>
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold text-white mb-3">Crafting Your Itinerary</h2>
          <p className="text-slate-400 text-sm leading-relaxed">
            Gemini AI is designing your personalized {form.durationDays}-day adventure to{' '}
            <strong className="text-white">{form.destination}</strong>. This may take 15-30 seconds…
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <Loader2 className="w-3 h-3 animate-spin" />
          Generating itinerary, budget, hotels, and packing list…
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800/50 sticky top-0 z-50 bg-slate-950/90 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Dashboard
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Plane className="w-5 h-5 text-indigo-400" />
            <span className="font-semibold text-white">Plan a New Trip</span>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-10">
        {/* Step indicator */}
        <div className="flex items-center gap-3 mb-10">
          {([1, 2, 3] as Step[]).map((s) => (
            <React.Fragment key={s}>
              <div className={`flex items-center gap-2 ${s <= step ? 'text-white' : 'text-slate-600'}`}>
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                    s < step
                      ? 'bg-emerald-500 text-white'
                      : s === step
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/40'
                      : 'bg-slate-800 text-slate-600'
                  }`}
                >
                  {s < step ? <CheckCircle2 className="w-4 h-4" /> : s}
                </div>
                <span className="text-sm font-medium hidden sm:block">
                  {s === 1 ? 'Destination' : s === 2 ? 'Preferences' : 'Review'}
                </span>
              </div>
              {s < 3 && <div className={`flex-1 h-px ${s < step ? 'bg-indigo-500' : 'bg-slate-800'}`} />}
            </React.Fragment>
          ))}
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-6 text-red-400 text-sm">
            ⚠ {error}
          </div>
        )}

        {/* ── Step 1 ── */}
        {step === 1 && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-6 animate-fade-in-up">
            <div>
              <h2 className="text-xl font-bold text-white mb-1">Where are you headed?</h2>
              <p className="text-slate-500 text-sm">Tell us your destination and trip length</p>
            </div>

            <Input
              label="Destination"
              id="destination"
              placeholder="e.g. Tokyo, Japan or Barcelona, Spain"
              value={form.destination}
              onChange={(e) => setForm((p) => ({ ...p, destination: e.target.value }))}
              leftIcon={<MapPin className="w-4 h-4" />}
              required
            />

            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-300">
                <Calendar className="w-4 h-4 inline mr-1.5 text-slate-500" />
                Number of Days: <span className="text-indigo-400 font-bold">{form.durationDays}</span>
              </label>
              <input
                type="range"
                id="duration-slider"
                min={1}
                max={21}
                value={form.durationDays}
                onChange={(e) => setForm((p) => ({ ...p, durationDays: Number(e.target.value) }))}
                className="w-full h-2 bg-slate-800 rounded-full appearance-none cursor-pointer accent-indigo-500"
              />
              <div className="flex justify-between text-xs text-slate-600">
                <span>1 day</span><span>Week</span><span>2 Weeks</span><span>3 Weeks</span>
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full"
              disabled={!canProceedStep1}
              onClick={() => setStep(2)}
              rightIcon={<ArrowRight className="w-4 h-4" />}
              id="step1-next"
            >
              Continue
            </Button>
          </div>
        )}

        {/* ── Step 2 ── */}
        {step === 2 && (
          <div className="space-y-6 animate-fade-in-up">
            {/* Budget */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-5">
              <div>
                <h2 className="text-xl font-bold text-white mb-1">Budget & Interests</h2>
                <p className="text-slate-500 text-sm">This shapes your itinerary and recommendations</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">
                  <Wallet className="w-4 h-4 inline mr-1.5 text-slate-500" />
                  Budget Tier
                </label>
                <div className="space-y-3">
                  {BUDGET_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      id={`budget-${opt.value.toLowerCase()}`}
                      onClick={() => setForm((p) => ({ ...p, budgetTier: opt.value }))}
                      className={`w-full p-4 rounded-xl border text-left transition-all duration-200 ${
                        form.budgetTier === opt.value
                          ? opt.color
                          : 'border-slate-800 bg-slate-800/30 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="font-semibold text-sm mb-0.5">{opt.label}</div>
                      <div className="text-xs opacity-70">{opt.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">
                  <Tag className="w-4 h-4 inline mr-1.5 text-slate-500" />
                  Interests{' '}
                  <span className="text-slate-600 font-normal">
                    ({form.interests.length} selected)
                  </span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {INTERESTS.map((interest) => {
                    const selected = form.interests.includes(interest);
                    return (
                      <button
                        key={interest}
                        type="button"
                        id={`interest-${interest.replace(/\s+/g, '-').toLowerCase()}`}
                        onClick={() => toggleInterest(interest)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 ${
                          selected
                            ? 'bg-indigo-500/20 border-indigo-500/60 text-indigo-300'
                            : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                        }`}
                      >
                        {selected && <span className="mr-1">✓</span>}
                        {interest}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="secondary" size="lg" onClick={() => setStep(1)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button
                variant="primary"
                size="lg"
                className="flex-1"
                disabled={!canProceedStep2}
                onClick={() => setStep(3)}
                rightIcon={<ArrowRight className="w-4 h-4" />}
                id="step2-next"
              >
                Review Trip
              </Button>
            </div>
          </div>
        )}

        {/* ── Step 3 — Review ── */}
        {step === 3 && (
          <div className="space-y-6 animate-fade-in-up">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
              <h2 className="text-xl font-bold text-white mb-6">Review Your Trip</h2>

              <div className="space-y-4">
                {[
                  { icon: <MapPin className="w-4 h-4" />, label: 'Destination', value: form.destination },
                  { icon: <Calendar className="w-4 h-4" />, label: 'Duration', value: `${form.durationDays} days` },
                  { icon: <Wallet className="w-4 h-4" />, label: 'Budget', value: `${form.budgetTier} tier` },
                  {
                    icon: <Tag className="w-4 h-4" />,
                    label: 'Interests',
                    value: form.interests.join(', ') || 'None selected',
                  },
                ].map(({ icon, label, value }) => (
                  <div key={label} className="flex items-start gap-3 p-4 bg-slate-800/50 rounded-xl">
                    <span className="text-slate-500 mt-0.5 shrink-0">{icon}</span>
                    <div>
                      <div className="text-xs text-slate-500 mb-0.5">{label}</div>
                      <div className="text-sm font-medium text-white">{value}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
                <div className="flex items-center gap-2 text-indigo-400 text-sm">
                  <Sparkles className="w-4 h-4" />
                  <span className="font-medium">AI will generate:</span>
                </div>
                <ul className="mt-2 text-xs text-slate-400 space-y-1 ml-6 list-disc">
                  <li>Day-by-day itinerary with {form.durationDays * 3}-4 activities</li>
                  <li>Detailed budget breakdown</li>
                  <li>3 hotel recommendations (Budget, Mid-Range, Luxury)</li>
                  <li>Weather-aware packing checklist</li>
                </ul>
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="secondary" size="lg" onClick={() => setStep(2)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button
                variant="primary"
                size="lg"
                className="flex-1"
                onClick={handleGenerate}
                leftIcon={<Sparkles className="w-4 h-4" />}
                id="generate-trip-btn"
              >
                Generate with AI
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
