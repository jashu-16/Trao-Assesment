'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, MapPin, Calendar, Wallet, Star, Package,
  Plus, Trash2, RefreshCw, Sun, Sunset, Moon,
  Hotel, X, ChevronDown, ChevronUp, Loader2, Check
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Badge, Spinner } from '@/components/ui/index';
import { Input } from '@/components/ui/Input';
import api from '@/lib/api';
import { Trip, Activity, PackingItem, PackingCategory } from '@/types';
import axios from 'axios';

type Tab = 'itinerary' | 'budget' | 'hotels' | 'packing';

const timeIcons: Record<string, React.ReactNode> = {
  Morning: <Sun className="w-3.5 h-3.5" />,
  Afternoon: <Sunset className="w-3.5 h-3.5" />,
  Evening: <Moon className="w-3.5 h-3.5" />,
};

const timeBadgeColors: Record<string, string> = {
  Morning: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  Afternoon: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  Evening: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
};

const categoryColors: Record<PackingCategory, string> = {
  Documents: 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
  Clothing: 'bg-pink-500/10 text-pink-400 border border-pink-500/20',
  Gear: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
  Toiletries: 'bg-teal-500/10 text-teal-400 border border-teal-500/20',
  Other: 'bg-slate-700/50 text-slate-400 border border-slate-600/20',
};

const hotelTierColors: Record<string, string> = {
  Budget: 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20',
  'Mid-Range': 'text-amber-400 bg-amber-500/10 border border-amber-500/20',
  Luxury: 'text-violet-400 bg-violet-500/10 border border-violet-500/20',
};

export default function TripDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('itinerary');

  // Activity management
  const [addingToDay, setAddingToDay] = useState<number | null>(null);
  const [newActivity, setNewActivity] = useState('');
  const [removingActivity, setRemovingActivity] = useState<string | null>(null);

  // Regenerate day
  const [regeneratingDay, setRegeneratingDay] = useState<number | null>(null);
  const [regenInstruction, setRegenInstruction] = useState('');
  const [isRegenerating, setIsRegenerating] = useState(false);

  // Packing
  const [togglingPack, setTogglingPack] = useState<string | null>(null);

  // Collapsed days
  const [collapsedDays, setCollapsedDays] = useState<Set<number>>(new Set());

  const fetchTrip = useCallback(async () => {
    try {
      const { data } = await api.get<Trip>(`/api/trips/${id}`);
      setTrip(data);
    } catch {
      router.push('/dashboard');
    } finally {
      setIsLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) router.push('/login');
      else fetchTrip();
    }
  }, [authLoading, isAuthenticated, fetchTrip, router]);

  const handleAddActivity = async (dayNumber: number) => {
    if (!newActivity.trim() || !trip) return;
    try {
      const { data } = await api.post<Trip>(`/api/trips/${id}/days/${dayNumber}/activities`, {
        title: newActivity.trim(),
        description: 'Added by traveler',
        estimatedCostUSD: 0,
        timeOfDay: 'Afternoon',
      });
      setTrip(data);
      setNewActivity('');
      setAddingToDay(null);
    } catch (err) {
      console.error(err);
      alert('Failed to add activity.');
    }
  };

  const handleRemoveActivity = async (dayNumber: number, actId: string) => {
    if (!trip) return;
    setRemovingActivity(actId);
    try {
      const { data } = await api.delete<Trip>(`/api/trips/${id}/days/${dayNumber}/activities/${actId}`);
      setTrip(data);
    } catch {
      alert('Failed to remove activity.');
    } finally {
      setRemovingActivity(null);
    }
  };

  const handleRegenerateDay = async (dayNumber: number) => {
    if (!regenInstruction.trim()) return;
    setIsRegenerating(true);
    try {
      const { data } = await api.post<Trip>(`/api/trips/${id}/regenerate-day`, {
        dayNumber,
        instruction: regenInstruction,
      });
      setTrip(data);
      setRegeneratingDay(null);
      setRegenInstruction('');
    } catch (err) {
      if (axios.isAxiosError(err)) {
        alert(err.response?.data?.message || 'Regeneration failed.');
      }
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleTogglePacking = async (itemId: string) => {
    if (!trip) return;
    setTogglingPack(itemId);
    const updatedList = trip.packingList.map((item) =>
      item._id === itemId ? { ...item, isPacked: !item.isPacked } : item
    );
    try {
      const { data } = await api.put<Trip>(`/api/trips/${id}`, { packingList: updatedList });
      setTrip(data);
    } catch {
      alert('Failed to update packing list.');
    } finally {
      setTogglingPack(null);
    }
  };

  const toggleDay = (dayNum: number) => {
    setCollapsedDays((prev) => {
      const next = new Set(prev);
      if (next.has(dayNum)) next.delete(dayNum);
      else next.add(dayNum);
      return next;
    });
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!trip) return null;

  const packedCount = trip.packingList.filter((i) => i.isPacked).length;
  const packingPct = trip.packingList.length > 0 ? Math.round((packedCount / trip.packingList.length) * 100) : 0;

  // Group packing list by category
  const packingByCategory = trip.packingList.reduce<Record<string, PackingItem[]>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'itinerary', label: 'Itinerary', icon: <Calendar className="w-4 h-4" /> },
    { key: 'budget', label: 'Budget', icon: <Wallet className="w-4 h-4" /> },
    { key: 'hotels', label: 'Hotels', icon: <Hotel className="w-4 h-4" /> },
    { key: 'packing', label: 'Packing', icon: <Package className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800/50 sticky top-0 z-50 bg-slate-950/90 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
            </Link>
            <div className="min-w-0">
              <h1 className="font-bold text-white truncate">{trip.destination}</h1>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <MapPin className="w-3 h-3" /> {trip.durationDays} days ·
                <span className="capitalize">{trip.budgetTier} budget</span>
              </div>
            </div>
          </div>
          <Badge variant={trip.status === 'ready' ? 'green' : trip.status === 'error' ? 'red' : 'blue'}>
            {trip.status}
          </Badge>
        </div>

        {/* Tabs */}
        <div className="max-w-5xl mx-auto px-6 flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              id={`tab-${tab.key}`}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium border-b-2 transition-all ${
                activeTab === tab.key
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">

        {/* ═══ ITINERARY TAB ═══ */}
        {activeTab === 'itinerary' && (
          <div className="space-y-4">
            {trip.itinerary.map((day) => {
              const isCollapsed = collapsedDays.has(day.dayNumber);
              return (
                <div key={day.dayNumber} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                  {/* Day header */}
                  <div className="flex items-center justify-between px-6 py-4 cursor-pointer hover:bg-slate-800/30 transition-colors"
                    onClick={() => toggleDay(day.dayNumber)}>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-sm font-black text-white shrink-0">
                        {day.dayNumber}
                      </div>
                      <div>
                        <div className="font-bold text-white text-sm">Day {day.dayNumber}</div>
                        <div className="text-xs text-slate-500">{day.activities.length} activities</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        id={`regen-day-${day.dayNumber}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setRegeneratingDay(day.dayNumber);
                          setRegenInstruction('');
                        }}
                        className="p-1.5 text-slate-600 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-all"
                        title="Regenerate this day"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                      {isCollapsed ? <ChevronDown className="w-4 h-4 text-slate-600" /> : <ChevronUp className="w-4 h-4 text-slate-600" />}
                    </div>
                  </div>

                  {/* Regenerate modal inline */}
                  {regeneratingDay === day.dayNumber && (
                    <div className="px-6 pb-4 bg-indigo-500/5 border-t border-indigo-500/20" onClick={(e) => e.stopPropagation()}>
                      <p className="text-xs text-indigo-400 mb-3 pt-3 font-medium">
                        Regenerate Day {day.dayNumber} with AI
                      </p>
                      <div className="flex gap-2">
                        <Input
                          id={`regen-input-day-${day.dayNumber}`}
                          placeholder={`e.g. "More outdoor activities" or "Focus on food experiences"`}
                          value={regenInstruction}
                          onChange={(e) => setRegenInstruction(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleRegenerateDay(day.dayNumber)}
                        />
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleRegenerateDay(day.dayNumber)}
                          isLoading={isRegenerating}
                          disabled={!regenInstruction.trim()}
                          id={`regen-submit-day-${day.dayNumber}`}
                        >
                          Generate
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setRegeneratingDay(null)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Activities */}
                  {!isCollapsed && (
                    <div className="px-6 pb-4 space-y-3 border-t border-slate-800">
                      <div className="pt-4 space-y-3">
                        {day.activities.map((activity: Activity) => (
                          <div
                            key={activity._id}
                            className="group flex items-start gap-3 p-3.5 bg-slate-800/50 rounded-xl border border-slate-700/50 hover:border-slate-700 transition-colors"
                          >
                            <div className={`shrink-0 flex items-center gap-1 px-2 py-1 rounded-lg border text-xs font-medium ${timeBadgeColors[activity.timeOfDay]}`}>
                              {timeIcons[activity.timeOfDay]}
                              {activity.timeOfDay}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-white text-sm">{activity.title}</p>
                              {activity.description && (
                                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{activity.description}</p>
                              )}
                              {activity.estimatedCostUSD > 0 && (
                                <span className="text-xs text-emerald-400 mt-1 block">~${activity.estimatedCostUSD}</span>
                              )}
                            </div>
                            <button
                              id={`remove-activity-${activity._id}`}
                              onClick={() => activity._id && handleRemoveActivity(day.dayNumber, activity._id)}
                              className="shrink-0 p-1 text-slate-700 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all rounded-lg hover:bg-red-500/10"
                              disabled={removingActivity === activity._id}
                            >
                              {removingActivity === activity._id
                                ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                : <Trash2 className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Add activity */}
                      {addingToDay === day.dayNumber ? (
                        <div className="flex gap-2 mt-2">
                          <Input
                            id={`add-activity-input-day-${day.dayNumber}`}
                            placeholder="New activity title…"
                            value={newActivity}
                            onChange={(e) => setNewActivity(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddActivity(day.dayNumber)}
                          />
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handleAddActivity(day.dayNumber)}
                            disabled={!newActivity.trim()}
                            id={`add-activity-submit-day-${day.dayNumber}`}
                          >
                            Add
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => { setAddingToDay(null); setNewActivity(''); }}>
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <button
                          id={`add-activity-btn-day-${day.dayNumber}`}
                          onClick={() => { setAddingToDay(day.dayNumber); setNewActivity(''); }}
                          className="flex items-center gap-2 text-xs text-slate-600 hover:text-indigo-400 transition-colors py-1"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add activity to Day {day.dayNumber}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ═══ BUDGET TAB ═══ */}
        {activeTab === 'budget' && (
          <div className="max-w-lg mx-auto space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
              <h2 className="text-lg font-bold text-white mb-6">Estimated Trip Cost</h2>
              <div className="space-y-4">
                {[
                  { label: 'Flights', key: 'flights', color: 'bg-blue-500' },
                  { label: 'Accommodation', key: 'accommodation', color: 'bg-indigo-500' },
                  { label: 'Food & Dining', key: 'food', color: 'bg-emerald-500' },
                  { label: 'Activities', key: 'activities', color: 'bg-amber-500' },
                ].map(({ label, key, color }) => {
                  const val = trip.estimatedBudget[key as keyof typeof trip.estimatedBudget] as number;
                  const pct = trip.estimatedBudget.total > 0 ? (val / trip.estimatedBudget.total) * 100 : 0;
                  return (
                    <div key={key} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">{label}</span>
                        <span className="font-semibold text-white">${val.toLocaleString()}</span>
                      </div>
                      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${color} rounded-full transition-all duration-700`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 pt-6 border-t border-slate-800 flex justify-between items-center">
                <span className="font-bold text-white">Total Estimated</span>
                <span className="text-2xl font-black gradient-text">
                  ${trip.estimatedBudget.total.toLocaleString()}
                </span>
              </div>

              <p className="text-xs text-slate-600 mt-3">
                * Estimates based on {trip.budgetTier.toLowerCase()} travel tier for {trip.durationDays} days in {trip.destination}.
                Actual costs may vary.
              </p>
            </div>
          </div>
        )}

        {/* ═══ HOTELS TAB ═══ */}
        {activeTab === 'hotels' && (
          <div className="space-y-4">
            {trip.hotels.map((hotel, i) => (
              <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-colors">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center shrink-0">
                      <Hotel className="w-5 h-5 text-slate-500" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white">{hotel.name}</h3>
                      <div className="flex items-center gap-1 mt-1">
                        <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                        <span className="text-xs text-slate-400">{hotel.rating}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${hotelTierColors[hotel.tier]}`}>
                      {hotel.tier}
                    </span>
                    <p className="text-sm font-bold text-white mt-1.5">
                      ${hotel.estimatedCostNightUSD}<span className="text-xs font-normal text-slate-500">/night</span>
                    </p>
                    <p className="text-xs text-slate-500">
                      ~${(hotel.estimatedCostNightUSD * trip.durationDays).toLocaleString()} total
                    </p>
                  </div>
                </div>

                {hotel.amenities?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {hotel.amenities.map((a, j) => (
                      <span key={j} className="text-xs px-2.5 py-1 bg-slate-800 rounded-full text-slate-400">
                        {a}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ═══ PACKING TAB ═══ */}
        {activeTab === 'packing' && (
          <div className="space-y-6">
            {/* Progress bar */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="font-bold text-white">AI Weather-Aware Packing List</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tailored to {trip.destination}'s climate and your planned activities
                  </p>
                </div>
                <span className="text-2xl font-black gradient-text">{packingPct}%</span>
              </div>
              <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${packingPct}%` }}
                />
              </div>
              <p className="text-xs text-slate-600 mt-2">
                {packedCount} of {trip.packingList.length} items packed
              </p>
            </div>

            {/* By category */}
            {(Object.keys(packingByCategory) as PackingCategory[]).map((category) => (
              <div key={category} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-800 flex items-center gap-2">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${categoryColors[category]}`}>
                    {category}
                  </span>
                  <span className="text-xs text-slate-600">
                    {packingByCategory[category].filter((i) => i.isPacked).length}/{packingByCategory[category].length}
                  </span>
                </div>
                <div className="divide-y divide-slate-800/50">
                  {packingByCategory[category].map((item) => (
                    <button
                      key={item._id}
                      id={`pack-item-${item._id}`}
                      onClick={() => item._id && handleTogglePacking(item._id)}
                      disabled={togglingPack === item._id}
                      className="w-full flex items-center gap-3 px-5 py-3.5 hover:bg-slate-800/30 transition-colors text-left group"
                    >
                      <div
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                          item.isPacked
                            ? 'bg-emerald-500 border-emerald-500'
                            : 'border-slate-700 group-hover:border-slate-600'
                        }`}
                      >
                        {togglingPack === item._id
                          ? <Loader2 className="w-3 h-3 animate-spin text-white" />
                          : item.isPacked && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <span className={`text-sm transition-colors ${item.isPacked ? 'line-through text-slate-600' : 'text-slate-300'}`}>
                        {item.item}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
