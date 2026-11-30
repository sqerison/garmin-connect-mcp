import { z } from 'zod';
import { dateString } from '../constants';

const workoutPayload = z
  .record(z.string(), z.unknown())
  .describe(
    'Garmin workout JSON as returned by get_workout. Required: workoutName, sportType ' +
      '{sportTypeId, sportTypeKey} (1 running, 2 cycling, 5 strength_training), and ' +
      'workoutSegments [{segmentOrder: 1, sportType, workoutSteps}]. Steps are ExecutableStepDTO ' +
      '(stepOrder, stepType {stepTypeId: 1 warmup, 2 cooldown, 3 interval, 4 recovery, 5 rest}, ' +
      'endCondition {conditionTypeId: 1 lap.button, 2 time, 3 distance, 10 reps}, endConditionValue ' +
      'in seconds or meters, targetType {workoutTargetTypeId: 1 no.target, 4 heart.rate.zone} with ' +
      'zoneNumber or targetValueOne/targetValueTwo in bpm; strength steps add category, exerciseName, ' +
      'weightValue and weightUnit {unitKey: kilogram}) or RepeatGroupDTO (stepType {stepTypeId: 6}, ' +
      'numberOfIterations, workoutSteps). Copying an existing workout from get_workout and editing it is ' +
      'the safest way to build one; drop workoutId and stepId fields when creating',
  );

export type CreateWorkoutDto = {
  workout: Record<string, unknown>;
};

export const createWorkoutSchema = z.object({
  workout: workoutPayload,
});

export type UpdateWorkoutDto = {
  workoutId: number;
  workout: Record<string, unknown>;
};

export const updateWorkoutSchema = z.object({
  workoutId: z.number().positive().describe('The workout ID to replace'),
  workout: workoutPayload,
});

export type DeleteWorkoutDto = {
  workoutId: number;
};

export const deleteWorkoutSchema = z.object({
  workoutId: z.number().positive().describe('The workout ID to delete'),
});

export type ScheduleWorkoutDto = {
  workoutId: number;
  date: string;
};

export const scheduleWorkoutSchema = z.object({
  workoutId: z.number().positive().describe('The workout ID to put on the calendar'),
  date: dateString.describe('Date in YYYY-MM-DD format'),
});

export type UnscheduleWorkoutDto = {
  scheduleId: number;
};

export const unscheduleWorkoutSchema = z.object({
  scheduleId: z
    .number()
    .positive()
    .describe('The calendar item ID of the scheduled workout (the id field from get_calendar_month)'),
});

export type GetCalendarMonthDto = {
  year: number;
  month: number;
};

export const getCalendarMonthSchema = z.object({
  year: z.number().int().min(2000).max(2100).describe('Year, e.g. 2026'),
  month: z.number().int().min(1).max(12).describe('Month 1-12'),
});

export type RescheduleWorkoutDto = {
  scheduleId: number;
  date: string;
};

export const rescheduleWorkoutSchema = z.object({
  scheduleId: z
    .number()
    .positive()
    .describe('The calendar item ID of the scheduled workout (the id field from get_calendar_month)'),
  date: dateString.describe('New date in YYYY-MM-DD format'),
});
