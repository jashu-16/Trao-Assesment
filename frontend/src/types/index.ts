export type BudgetTier = 'Low' | 'Medium' | 'High';
export type TimeOfDay = 'Morning' | 'Afternoon' | 'Evening';
export type HotelTier = 'Budget' | 'Mid-Range' | 'Luxury';
export type PackingCategory = 'Documents' | 'Clothing' | 'Gear' | 'Toiletries' | 'Other';
export type TripStatus = 'generating' | 'ready' | 'error';

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Activity {
  _id?: string;
  title: string;
  description: string;
  estimatedCostUSD: number;
  timeOfDay: TimeOfDay;
}

export interface ItineraryDay {
  dayNumber: number;
  activities: Activity[];
}

export interface Hotel {
  _id?: string;
  name: string;
  tier: HotelTier;
  estimatedCostNightUSD: number;
  rating: string;
  amenities: string[];
}

export interface Budget {
  flights: number;
  accommodation: number;
  food: number;
  activities: number;
  total: number;
}

export interface PackingItem {
  _id?: string;
  item: string;
  category: PackingCategory;
  isPacked: boolean;
}

export interface Trip {
  _id: string;
  userId: string;
  destination: string;
  durationDays: number;
  budgetTier: BudgetTier;
  interests: string[];
  status: TripStatus;
  itinerary: ItineraryDay[];
  hotels: Hotel[];
  estimatedBudget: Budget;
  packingList: PackingItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateTripPayload {
  destination: string;
  durationDays: number;
  budgetTier: BudgetTier;
  interests: string[];
}

export interface AuthResponse {
  message: string;
  accessToken: string;
  user: User;
}
