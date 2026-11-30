import { z } from 'zod';
import { dateString } from '../constants';

export type SetActivityNameDto = {
  activityId: number;
  name: string;
};

export const setActivityNameSchema = z.object({
  activityId: z.number().positive().describe('The Garmin activity ID'),
  name: z.string().describe('New name for the activity'),
});

export type CreateManualActivityDto = {
  activityName: string;
  activityTypeKey: string;
  startTimeInGMT: string;
  elapsedDurationInSecs: number;
  distanceInMeters?: number;
};

export const createManualActivitySchema = z.object({
  activityName: z.string().describe('Name for the activity (e.g. "Morning Run")'),
  activityTypeKey: z.string().describe('Activity type key (e.g. running, cycling, swimming). Use get_activity_types to see all options'),
  startTimeInGMT: z
    .string()
    .describe('Start time in ISO 8601 format in GMT (e.g. "2024-01-15T08:30:00.000")'),
  elapsedDurationInSecs: z.number().positive().describe('Duration in seconds'),
  distanceInMeters: z.number().min(0).optional().describe('Distance in meters. Optional'),
});

export type DeleteActivityDto = {
  activityId: number;
};

export const deleteActivitySchema = z.object({
  activityId: z.number().positive().describe('The Garmin activity ID to delete'),
});

export type AddWeighInDto = {
  weight: number;
  unitKey?: string;
  date?: string;
};

export const addWeighInSchema = z.object({
  weight: z.number().positive().max(700).describe('Weight value'),
  unitKey: z
    .enum(['kg', 'lbs'])
    .default('kg')
    .optional()
    .describe('Weight unit: kg or lbs. Defaults to kg'),
  date: dateString.optional().describe('Date in YYYY-MM-DD format. Defaults to today'),
});

export type SetHydrationDto = {
  date?: string;
  valueMl: number;
};

export const setHydrationSchema = z.object({
  date: dateString.optional().describe('Date in YYYY-MM-DD format. Defaults to today'),
  valueMl: z.number().min(0).max(20000).describe('Hydration value in milliliters'),
});

export type SetBloodPressureDto = {
  systolic: number;
  diastolic: number;
  pulse: number;
  timestamp?: string;
  notes?: string;
};

export const setBloodPressureSchema = z.object({
  systolic: z.number().positive().max(300).describe('Systolic pressure (mmHg)'),
  diastolic: z.number().positive().max(200).describe('Diastolic pressure (mmHg)'),
  pulse: z.number().positive().max(300).describe('Pulse rate (bpm)'),
  timestamp: z
    .string()
    .optional()
    .describe('Measurement timestamp in ISO 8601 format. Defaults to now'),
  notes: z.string().optional().describe('Optional notes about the measurement'),
});

export type GearActivityDto = {
  gearUuid: string;
  activityId: number;
};

export const gearActivitySchema = z.object({
  gearUuid: z.string().uuid().describe('The UUID of the gear item'),
  activityId: z.number().positive().describe('The Garmin activity ID'),
});

export type SetActivityExerciseSetsDto = {
  activityId: number;
  exerciseSets: Record<string, unknown>;
};

export const setActivityExerciseSetsSchema = z.object({
  activityId: z.number().positive().describe('The Garmin strength activity ID'),
  exerciseSets: z
    .record(z.string(), z.unknown())
    .describe(
      'Full exercise sets object as returned by get_activity_exercise_sets, edited. Replaces all sets. ' +
        'Each set has setType (ACTIVE or REST), duration in seconds, repetitionCount, weight in grams ' +
        '(60 kg = 60000), startTime, and exercises [{category, name}] where category/name come from the ' +
        'Garmin exercise catalog; an unknown name returns 400, name null is accepted under a valid category',
    ),
});

export type SetActivityDescriptionDto = {
  activityId: number;
  description: string;
};

export const setActivityDescriptionSchema = z.object({
  activityId: z.number().positive().describe('The Garmin activity ID'),
  description: z.string().describe('Description text; an empty string clears it'),
});

export type SetActivityTypeDto = {
  activityId: number;
  typeId: number;
  typeKey: string;
  parentTypeId: number;
};

export const setActivityTypeSchema = z.object({
  activityId: z.number().positive().describe('The Garmin activity ID'),
  typeId: z.number().int().positive().describe('Activity type ID from get_activity_types'),
  typeKey: z.string().describe('Activity type key from get_activity_types, e.g. walking'),
  parentTypeId: z.number().int().positive().describe('Parent type ID from get_activity_types'),
});

export type GearUuidDto = {
  gearUuid: string;
};

export const gearUuidSchema = z.object({
  gearUuid: z.string().uuid().describe('The dashed UUID of the gear item'),
});

const gearActivityTypes = z
  .array(z.string())
  .optional()
  .describe('Lowercase activity type keys this gear is the default for, e.g. ["running"]. Replaces the list');

export type CreateGearDto = {
  gearType: string;
  brand: string;
  model: string;
  name: string;
  firstUseDate: string;
  maxUsageDistanceKm?: number;
  notes?: string;
  activityTypeKeys?: string[];
};

export const createGearSchema = z.object({
  gearType: z.string().describe('Gear type, e.g. SHOES or BIKE'),
  brand: z.string().min(1).describe('Brand, e.g. Under Armour'),
  model: z.string().min(1).describe('Model, e.g. Phantom 4'),
  name: z.string().min(1).describe('Nickname shown in Garmin Connect'),
  firstUseDate: dateString.describe('First use date in YYYY-MM-DD format'),
  maxUsageDistanceKm: z.number().positive().optional().describe('Retirement threshold in km, e.g. 700'),
  notes: z.string().optional().describe('Free-text notes'),
  activityTypeKeys: gearActivityTypes,
});

export type UpdateGearDto = {
  gearUuid: string;
  name?: string;
  brand?: string;
  model?: string;
  firstUseDate?: string;
  maxUsageDistanceKm?: number;
  notes?: string;
  activityTypeKeys?: string[];
};

export const updateGearSchema = z.object({
  gearUuid: z.string().uuid().describe('The dashed UUID of the gear item'),
  name: z.string().min(1).optional().describe('New nickname'),
  brand: z.string().min(1).optional().describe('New brand'),
  model: z.string().min(1).optional().describe('New model'),
  firstUseDate: dateString.optional().describe('First use date in YYYY-MM-DD format'),
  maxUsageDistanceKm: z.number().min(0).optional().describe('Retirement threshold in km; 0 removes it'),
  notes: z.string().optional().describe('Notes; an empty string clears them'),
  activityTypeKeys: gearActivityTypes,
});

export type SetGearStatusDto = {
  gearUuid: string;
  status: string;
};

export const setGearStatusSchema = z.object({
  gearUuid: z.string().uuid().describe('The dashed UUID of the gear item'),
  status: z.enum(['ACTIVE', 'RETIRED']).describe('ACTIVE or RETIRED'),
});
