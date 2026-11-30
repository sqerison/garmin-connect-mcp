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
  pushWorkoutToDeviceSchema,
  createCalendarEventSchema,
  updateCalendarEventSchema,
  deleteCalendarEventSchema,
  dateRangeParamSchema,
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

  server.registerTool(
    'push_workout_to_device',
    {
      description:
        'Send a workout straight to the watch; it downloads on the next phone or Wi-Fi sync. Defaults to the primary training device',
      inputSchema: pushWorkoutToDeviceSchema.shape,
    },
    async ({ workoutId, deviceId }) => {
      const data = await client.pushWorkoutToDevice(workoutId, deviceId);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'send_scheduled_workouts_to_devices',
    {
      description:
        "Ask Garmin to send all scheduled workouts to the user's devices now",
    },
    async () => {
      const data = await client.sendScheduledWorkoutsToDevices();
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data || 'Scheduled workouts sent', null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_calendar_events',
    {
      description:
        'Get race and goal events (e.g. a marathon) between two dates',
      inputSchema: dateRangeParamSchema.shape,
    },
    async ({ startDate, endDate }) => {
      const data = await client.getCalendarEvents(startDate, endDate);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_primary_event',
    {
      description:
        'Get the primary (focus) race event that drives race widgets and training suggestions, or null when there is none',
    },
    async () => {
      const data = await client.getPrimaryEvent();
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'create_calendar_event',
    {
      description:
        'Create a race or goal event on the Garmin calendar; set eventCustomization.isPrimaryEvent to make it the primary race',
      inputSchema: createCalendarEventSchema.shape,
    },
    async ({ event }) => {
      const data = await client.createCalendarEvent(event);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'update_calendar_event',
    {
      description:
        'Replace a race or goal event with an edited full object (read it with get_calendar_events first)',
      inputSchema: updateCalendarEventSchema.shape,
    },
    async ({ eventId, event }) => {
      const data = await client.updateCalendarEvent(eventId, event);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data || 'Event updated', null, 2) }],
      };
    },
  );

  server.registerTool(
    'delete_calendar_event',
    {
      description:
        'Delete a race or goal event from the Garmin calendar',
      inputSchema: deleteCalendarEventSchema.shape,
    },
    async ({ eventId }) => {
      const data = await client.deleteCalendarEvent(eventId);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data || 'Event deleted', null, 2) }],
      };
    },
  );
}
