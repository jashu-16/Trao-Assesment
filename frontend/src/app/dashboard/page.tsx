'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Plane, Plus, MapPin, Calendar, Wallet, LogOut, Clock,
  AlertCircle, RefreshCw, Trash2, Loader2
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Badge, Card, SkeletonCard } from '@/components/ui/index';
import api from '@/lib/api';
import { Trip } from '@/types';
import axios from 'axios';

const budgetColors: Record<string, 'green' | 'yellow' | 'purple'> = {
  Low: 'green',
  Medium: 'yellow',
  High: 'purple',
};

const statusConfig = {
  ready: { label: 'Ready', color: 'green' as const },
  generating: { label: 'Generating…', color: 'blue' as const },
  error: { label: 'Failed', color: 'red' as const },
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading: authLoading, isAuthenticated, logout } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchTrips = useCallback(async () => {
    try {
      setError('');
      const { data } = await api.get<Trip[]>('/api/trips');
      setTrips(data);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || 'Failed to load trips.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else {
        fetchTrips();
      }
    }
  }, [authLoading, isAuthenticated, router, fetchTrips]);

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  const handleDelete = async (tripId: string) => {
    if (!confirm('Delete this trip? This cannot be undone.')) return;
    setDeletingId(tripId);
    try {
      await api.delete(`/api/trips/${tripId}`);
      setTrips((prev) => prev.filter((t) => t._id !== tripId));
    } catch {
      alert('Failed to delete trip. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950">
      {/* ── Header ── */}
      <header className="border-b border-slate-800/50 sticky top-0 z-50 bg-slate-950/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <Plane className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-bold text-white">Trao Travel</span>
              <p className="text-xs text-slate-500">Welcome back, {user?.name?.split(' ')[0]}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/trips/new">
              <Button variant="primary" size="sm" leftIcon={<Plus className="w-4 h-4" />} id="new-trip-btn">
                New Trip
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              leftIcon={<LogOut className="w-4 h-4" />}
              id="logout-btn"
            >
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        {/* ── Hero row ── */}
        <div className="mb-10">
          <h1 className="text-3xl font-extrabold text-white mb-1">My Trips</h1>
          <p className="text-slate-500">
            {trips.length === 0 ? 'No trips yet — start planning your next adventure.' : `${trips.length} trip${trips.length !== 1 ? 's' : ''} planned`}
          </p>
        </div>

        {/* ── Error ── */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-5 py-4 mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2 text-red-400 text-sm">
              <AlertCircle className="w-4 h-4" /> {error}
            </div>
            <button onClick={fetchTrips} className="text-red-400 hover:text-red-300">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ── Loading skeletons ── */}
        {isLoading && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        )}

        {/* ── Empty state ── */}
        {!isLoading && trips.length === 0 && !error && (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="w-24 h-24 bg-slate-900 border border-slate-800 rounded-3xl flex items-center justify-center mb-6 animate-float">
              <Plane className="w-12 h-12 text-slate-700" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">No trips yet</h2>
            <p className="text-slate-500 mb-8 max-w-sm">
              Let AI plan your perfect adventure. Just enter your destination and preferences.
            </p>
            <Link href="/trips/new">
              <Button variant="primary" size="lg" leftIcon={<Plus className="w-5 h-5" />}>
                Plan My First Trip
              </Button>
            </Link>
          </div>
        )}

        {/* ── Trip cards ── */}
        {!isLoading && trips.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {trips.map((trip) => {
              const status = statusConfig[trip.status];
              return (
                <Card key={trip._id} hover className="group flex flex-col">
                  {/* Card header gradient */}
                  <div className="h-2 w-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-t-2xl" />

                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1 min-w-0">
                        <h2 className="font-bold text-white text-lg leading-tight truncate mb-1">
                          {trip.destination}
                        </h2>
                        <div className="flex flex-wrap gap-2">
                          <Badge variant={status.color} size="sm">{status.label}</Badge>
                          <Badge variant={budgetColors[trip.budgetTier] || 'slate'} size="sm">
                            {trip.budgetTier} Budget
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5 mb-5 text-sm text-slate-400 flex-1">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-slate-600 shrink-0" />
                        {trip.durationDays} {trip.durationDays === 1 ? 'day' : 'days'}
                      </div>
                      {trip.estimatedBudget?.total > 0 && (
                        <div className="flex items-center gap-2">
                          <Wallet className="w-4 h-4 text-slate-600 shrink-0" />
                          Est. ${trip.estimatedBudget.total.toLocaleString()}
                        </div>
                      )}
                      {trip.interests.length > 0 && (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-slate-600 shrink-0" />
                          <span className="truncate">{trip.interests.slice(0, 3).join(', ')}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-600 shrink-0" />
                        {new Date(trip.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Link href={`/trips/${trip._id}`} className="flex-1">
                        <Button
                          variant="secondary"
                          size="sm"
                          className="w-full"
                          disabled={trip.status === 'generating'}
                        >
                          {trip.status === 'generating' ? 'Generating…' : 'View Itinerary'}
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(trip._id)}
                        isLoading={deletingId === trip._id}
                        className="text-slate-600 hover:text-red-400 px-3"
                        id={`delete-trip-${trip._id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}

            {/* Add new trip card */}
            <Link href="/trips/new">
              <div className="bg-slate-900 border border-dashed border-slate-700 rounded-2xl p-6 flex flex-col items-center justify-center min-h-[260px] hover:border-indigo-500/50 hover:bg-slate-900/80 transition-all duration-300 group cursor-pointer">
                <div className="w-14 h-14 bg-slate-800 group-hover:bg-indigo-500/10 rounded-2xl flex items-center justify-center mb-4 transition-colors">
                  <Plus className="w-7 h-7 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                </div>
                <span className="text-slate-500 group-hover:text-slate-300 font-medium text-sm transition-colors">
                  Plan New Trip
                </span>
              </div>
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
