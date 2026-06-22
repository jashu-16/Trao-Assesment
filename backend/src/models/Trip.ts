import mongoose, { Schema, Document, Types } from 'mongoose';

export type BudgetTier = 'Low' | 'Medium' | 'High';
export type TimeOfDay = 'Morning' | 'Afternoon' | 'Evening';
export type HotelTier = 'Budget' | 'Mid-Range' | 'Luxury';
export type PackingCategory = 'Documents' | 'Clothing' | 'Gear' | 'Toiletries' | 'Other';
export type TripStatus = 'generating' | 'ready' | 'error';

export interface IActivity {
  _id?: Types.ObjectId;
  title: string;
  description: string;
  estimatedCostUSD: number;
  timeOfDay: TimeOfDay;
}

export interface IItineraryDay {
  dayNumber: number;
  activities: IActivity[];
}

export interface IHotel {
  _id?: Types.ObjectId;
  name: string;
  tier: HotelTier;
  estimatedCostNightUSD: number;
  rating: string;
  amenities: string[];
}

export interface IBudget {
  flights: number;
  accommodation: number;
  food: number;
  activities: number;
  total: number;
}

export interface IPackingItem {
  _id?: Types.ObjectId;
  item: string;
  category: PackingCategory;
  isPacked: boolean;
}

export interface ITrip extends Document {
  userId: Types.ObjectId;
  destination: string;
  durationDays: number;
  budgetTier: BudgetTier;
  interests: string[];
  status: TripStatus;
  itinerary: IItineraryDay[];
  hotels: IHotel[];
  estimatedBudget: IBudget;
  packingList: IPackingItem[];
  createdAt: Date;
  updatedAt: Date;
}

const ActivitySchema = new Schema<IActivity>({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  estimatedCostUSD: { type: Number, default: 0 },
  timeOfDay: {
    type: String,
    enum: ['Morning', 'Afternoon', 'Evening'],
    default: 'Morning',
  },
});

const ItineraryDaySchema = new Schema<IItineraryDay>({
  dayNumber: { type: Number, required: true },
  activities: { type: [ActivitySchema], default: [] },
});

const HotelSchema = new Schema<IHotel>({
  name: { type: String, required: true },
  tier: { type: String, enum: ['Budget', 'Mid-Range', 'Luxury'], required: true },
  estimatedCostNightUSD: { type: Number, default: 0 },
  rating: { type: String, default: '' },
  amenities: { type: [String], default: [] },
});

const BudgetSchema = new Schema<IBudget>({
  flights: { type: Number, default: 0 },
  accommodation: { type: Number, default: 0 },
  food: { type: Number, default: 0 },
  activities: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
});

const PackingItemSchema = new Schema<IPackingItem>({
  item: { type: String, required: true },
  category: {
    type: String,
    enum: ['Documents', 'Clothing', 'Gear', 'Toiletries', 'Other'],
    default: 'Other',
  },
  isPacked: { type: Boolean, default: false },
});

const TripSchema = new Schema<ITrip>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true, // Index for fast per-user queries
    },
    destination: { type: String, required: true, trim: true },
    durationDays: { type: Number, required: true, min: 1, max: 30 },
    budgetTier: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      required: true,
    },
    interests: { type: [String], default: [] },
    status: {
      type: String,
      enum: ['generating', 'ready', 'error'],
      default: 'generating',
    },
    itinerary: { type: [ItineraryDaySchema], default: [] },
    hotels: { type: [HotelSchema], default: [] },
    estimatedBudget: { type: BudgetSchema, default: () => ({}) },
    packingList: { type: [PackingItemSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model<ITrip>('Trip', TripSchema);
