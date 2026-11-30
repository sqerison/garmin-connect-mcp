import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { GarminClient } from '../client';
import {
  createWorkoutSchema,
  updateWorkoutSchema,
  deleteWorkoutSchema,
  scheduleWorkoutSchema,
  unscheduleWorkoutSchema,
  getCalendarMonthSchema,
  rescheduleWorkoutSchema,
} from '../dtos';

export function registerWorkoutTools(server: McpServer, client: GarminClient): void {
  server.registerTool(
    'create_workout',
    {
      description:
        'Create a structured workout (running, cycling, strength) in Garmin Connect. Returns the new workout with its workoutId. Use schedule_workout to put it on a date so it syncs to the watch',
      inputSchema: createWorkoutSchema.shape,
    },
    async ({ workout }) => {
      const data = await client.createWorkout(workout);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'update_workout',
    {
      description:
        'Replace an existing workout with a full new definition. Read it with get_workout first and send the whole edited object',
      inputSchema: updateWorkoutSchema.shape,
    },
    async ({ workoutId, workout }) => {
      const data = await client.updateWorkout(workoutId, workout);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data || 'Workout updated', null, 2) }],
      };
    },
  );

  server.registerTool(
    'delete_workout',
    {
      description: 'Delete a workout from the workout library. This action cannot be undone',
      inputSchema: deleteWorkoutSchema.shape,
    },
    async ({ workoutId }) => {
      const data = await client.deleteWorkout(workoutId);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data || 'Workout deleted', null, 2) }],
      };
    },
  );

  server.registerTool(
    'schedule_workout',
    {
      description:
        'Put a workout on the Garmin calendar for a date. It syncs to the watch as that day\'s workout',
      inputSchema: scheduleWorkoutSchema.shape,
    },
    async ({ workoutId, date }) => {
      const data = await client.scheduleWorkout(workoutId, date);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'unschedule_workout',
    {
      description:
        'Remove a scheduled workout from the Garmin calendar. The workout itself stays in the library',
      inputSchema: unscheduleWorkoutSchema.shape,
    },
    async ({ scheduleId }) => {
      const data = await client.unscheduleWorkout(scheduleId);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data || 'Workout unscheduled', null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_calendar_month',
    {
      description:
        'Get the Garmin calendar for a month: activities and scheduled workouts with their ids (use the id of a workout item with unschedule_workout)',
      inputSchema: getCalendarMonthSchema.shape,
    },
    async ({ year, month }) => {
      const data = await client.getCalendarMonth(year, month);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'reschedule_workout',
    {
      description:
        'Move a scheduled workout to another date. Keeps the same workout; use the calendar item id from get_calendar_month',
      inputSchema: rescheduleWorkoutSchema.shape,
    },
    async ({ scheduleId, date }) => {
      const data = await client.rescheduleWorkout(scheduleId, date);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data || 'Workout rescheduled', null, 2) }],
      };
    },
  );
}
