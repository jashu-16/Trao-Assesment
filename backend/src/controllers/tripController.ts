import { Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { Types } from 'mongoose';
import Trip, { IActivity, IItineraryDay } from '../models/Trip';
import { generateTripItinerary, regenerateSingleDay } from '../services/geminiService';
import { asyncHandler } from '../utils/asyncHandler';
import { createError } from '../middleware/errorHandler';

// Validation rules
export const createTripValidation = [
  body('destination').trim().isLength({ min: 2, max: 100 }).withMessage('Destination is required'),
  body('durationDays').isInt({ min: 1, max: 30 }).withMessage('Duration must be 1-30 days'),
  body('budgetTier').isIn(['Low', 'Medium', 'High']).withMessage('Budget tier must be Low, Medium, or High'),
  body('interests').isArray({ min: 1 }).withMessage('At least one interest is required'),
];

/**
 * GET /api/trips
 * Fetch all trips for the authenticated user
 */
export const getTrips = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const trips = await Trip.find({ userId: req.user!.id })
    .sort({ createdAt: -1 })
    .select('-__v');

  res.json(trips);
});

/**
 * GET /api/trips/:id
 * Fetch a single trip — enforces ownership
 */
export const getTripById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const trip = await Trip.findOne({ _id: req.params.id, userId: req.user!.id });

  if (!trip) {
    // Return 403 not 404 — prevents resource enumeration
    throw createError('Trip not found or access denied', 403);
  }

  res.json(trip);
});

/**
 * POST /api/trips
 * Generate a new trip via Gemini AI
 */
export const createTrip = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    return;
  }

  const { destination, durationDays, budgetTier, interests } = req.body as {
    destination: string;
    durationDays: number;
    budgetTier: string;
    interests: string[];
  };

  // Create trip record immediately with 'generating' status
  const trip = await Trip.create({
    userId: req.user!.id,
    destination,
    durationDays,
    budgetTier,
    interests,
    status: 'generating',
  });

  try {
    const generated = await generateTripItinerary({ destination, durationDays, budgetTier, interests });

    trip.itinerary = generated.itinerary;
    trip.hotels = generated.hotels;
    trip.estimatedBudget = generated.estimatedBudget;
    trip.packingList = generated.packingList;
    trip.status = 'ready';
    await trip.save();

    res.status(201).json(trip);
  } catch (error) {
    trip.status = 'error';
    await trip.save();
    console.error('[createTrip] AI generation failed:', error);
    throw createError('AI generation failed. Your trip was saved but could not be generated. Please try again.', 500);
  }
});

/**
 * PUT /api/trips/:id
 * Update trip (itinerary, packing list, etc.) — enforces ownership
 */
export const updateTrip = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const allowedFields = ['itinerary', 'packingList', 'hotels', 'estimatedBudget'];
  const updates: Record<string, unknown> = {};

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  const trip = await Trip.findOneAndUpdate(
    { _id: req.params.id, userId: req.user!.id },
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!trip) throw createError('Trip not found or access denied', 403);

  res.json(trip);
});

/**
 * DELETE /api/trips/:id
 * Delete trip — enforces ownership
 */
export const deleteTrip = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const trip = await Trip.findOneAndDelete({ _id: req.params.id, userId: req.user!.id });

  if (!trip) throw createError('Trip not found or access denied', 403);

  res.json({ message: 'Trip deleted successfully' });
});

/**
 * POST /api/trips/:id/regenerate-day
 * Regenerate a specific day with user's custom instructions
 */
export const regenerateDay = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { dayNumber, instruction } = req.body as { dayNumber: number; instruction: string };

  if (!dayNumber || !instruction?.trim()) {
    throw createError('dayNumber and instruction are required', 400);
  }

  const trip = await Trip.findOne({ _id: req.params.id, userId: req.user!.id });
  if (!trip) throw createError('Trip not found or access denied', 403);

  const regenerated = await regenerateSingleDay({
    destination: trip.destination,
    budgetTier: trip.budgetTier,
    dayNumber,
    totalDays: trip.durationDays,
    userInstruction: instruction,
    existingItinerary: trip.itinerary as IItineraryDay[],
  });

  trip.itinerary = trip.itinerary.map((day) =>
    day.dayNumber === dayNumber ? { dayNumber, activities: regenerated.activities } : day
  ) as IItineraryDay[];

  await trip.save();
  res.json(trip);
});

/**
 * POST /api/trips/:id/days/:day/activities
 * Add an activity to a specific day
 */
export const addActivity = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const dayNumber = parseInt(req.params.day, 10);
  const { title, description = '', estimatedCostUSD = 0, timeOfDay = 'Afternoon' } = req.body as Partial<IActivity>;

  if (!title?.trim()) throw createError('Activity title is required', 400);

  const trip = await Trip.findOne({ _id: req.params.id, userId: req.user!.id });
  if (!trip) throw createError('Trip not found or access denied', 403);

  const day = trip.itinerary.find((d) => d.dayNumber === dayNumber);
  if (!day) throw createError(`Day ${dayNumber} not found in this trip`, 404);

  day.activities.push({ title, description, estimatedCostUSD: estimatedCostUSD ?? 0, timeOfDay: timeOfDay ?? 'Afternoon' } as IActivity);
  await trip.save();

  res.status(201).json(trip);
});

/**
 * DELETE /api/trips/:id/days/:day/activities/:actId
 * Remove an activity from a specific day
 */
export const removeActivity = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const dayNumber = parseInt(req.params.day, 10);
  const { actId } = req.params;

  const trip = await Trip.findOne({ _id: req.params.id, userId: req.user!.id });
  if (!trip) throw createError('Trip not found or access denied', 403);

  const day = trip.itinerary.find((d) => d.dayNumber === dayNumber);
  if (!day) throw createError(`Day ${dayNumber} not found`, 404);

  const originalLength = day.activities.length;
  day.activities = day.activities.filter(
    (a) => String((a as IActivity & { _id: Types.ObjectId })._id) !== actId
  );

  if (day.activities.length === originalLength) {
    throw createError('Activity not found', 404);
  }

  await trip.save();
  res.json(trip);
});
