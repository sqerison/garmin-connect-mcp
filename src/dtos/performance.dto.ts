import { z } from 'zod';
import { dateString } from '../constants';

export type GetRacePredictionsDto = {
  startDate?: string;
  endDate?: string;
  type?: string;
};

export const getRacePredictionsSchema = z.object({
  startDate: dateString
    .optional()
    .describe('Start date in YYYY-MM-DD format. Omit for latest prediction only'),
  endDate: dateString
    .optional()
    .describe('End date in YYYY-MM-DD format. Required if startDate is provided'),
  type: z
    .enum(['daily', 'monthly'])
    .default('daily')
    .optional()
    .describe('Aggregation type: daily or monthly. Defaults to daily'),
});

export type GetLactateThresholdDto = {
  startDate?: string;
  endDate?: string;
  aggregation?: string;
};

export const getLactateThresholdSchema = z.object({
  startDate: dateString
    .optional()
    .describe('Start date in YYYY-MM-DD format. Omit for latest value only'),
  endDate: dateString
    .optional()
    .describe('End date in YYYY-MM-DD format. Required if startDate is provided'),
  aggregation: z
    .enum(['daily', 'weekly', 'monthly'])
    .default('daily')
    .optional()
    .describe('Aggregation type: daily, weekly, or monthly. Defaults to daily'),
});

export type GetScoreDto = {
  startDate: string;
  endDate?: string;
  aggregation?: string;
};

export const getScoreSchema = z.object({
  startDate: dateString
    .describe('Start date in YYYY-MM-DD format. If endDate is omitted, treated as single day'),
  endDate: dateString
    .optional()
    .describe('End date in YYYY-MM-DD format. Omit for single-day view'),
  aggregation: z
    .enum(['daily', 'weekly', 'monthly'])
    .optional()
    .describe('Aggregation for range mode: daily, weekly, or monthly. Only used when endDate is provided'),
});

export type GetTrainingPlanDto = {
  planId: string;
};

export const getTrainingPlanSchema = z.object({
  planId: z.string().describe('The training plan ID'),
});

export type GetScheduledWorkoutDto = {
  workoutId: string;
};

export const getScheduledWorkoutSchema = z.object({
  workoutId: z.string().describe('The scheduled workout ID'),
});

export type UpdateHeartRateZonesDto = {
  zones: Record<string, unknown>[];
};

export const updateHeartRateZonesSchema = z.object({
  zones: z
    .array(z.record(z.string(), z.unknown()))
    .min(1)
    .describe(
      'Per-sport zone objects as returned by get_heart_rate_zones, edited. Fields: sport (DEFAULT, RUNNING, ' +
        'CYCLING...), trainingMethod (HR_MAX, HR_RESERVE, LACTATE_THRESHOLD), maxHeartRateUsed, ' +
        'restingHeartRateUsed, lactateThresholdHeartRateUsed, zone1Floor..zone5Floor in bpm. ' +
        'Send only the sports you change',
    ),
});

export type GetRunningToleranceDto = {
  startDate: string;
  endDate: string;
  aggregation?: string;
};

export const getRunningToleranceSchema = z.object({
  startDate: dateString.describe('Start date in YYYY-MM-DD format'),
  endDate: dateString.describe('End date in YYYY-MM-DD format'),
  aggregation: z.enum(['daily', 'weekly']).optional().describe('daily or weekly (default weekly)'),
});

export type GetStaminaCurveDto = {
  date?: string;
  sportType?: string;
};

export const getStaminaCurveSchema = z.object({
  date: dateString.optional().describe('Date in YYYY-MM-DD format. Defaults to today if not provided'),
  sportType: z.enum(['running', 'cycling']).optional().describe('running or cycling (default running)'),
});

export type GetFastestSplitsDto = {
  startDate: string;
  endDate: string;
  activityType?: string;
  numberOfBests?: number;
};

export const getFastestSplitsSchema = z.object({
  startDate: dateString.describe('Start date in YYYY-MM-DD format'),
  endDate: dateString.describe('End date in YYYY-MM-DD format'),
  activityType: z.string().optional().describe('Activity type key, default running'),
  numberOfBests: z.number().int().min(1).max(10).optional().describe('Best efforts per distance, default 3'),
});

export type GetOneRepMaxDto = {
  date?: string;
  exerciseType?: string;
};

export const getOneRepMaxSchema = z.object({
  date: dateString.optional().describe('Date in YYYY-MM-DD format. Defaults to today if not provided'),
  exerciseType: z
    .string()
    .optional()
    .describe('Benchmark exercise key, e.g. BARBELL_BENCH_PRESS (see get_strength_benchmarks). Omit for all'),
});
