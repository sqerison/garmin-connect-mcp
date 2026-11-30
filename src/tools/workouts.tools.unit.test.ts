import { describe, expect, it } from 'vitest';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { GarminClient } from '../client';
import { registerWorkoutTools } from './workouts.tools';

type ToolHandler = (args: Record<string, unknown>) => Promise<{ content: { type: string; text: string }[] }>;

function setup() {
  const calls: Array<{ method: string; args: unknown[] }> = [];
  const record =
    (method: string, result: unknown) =>
    async (...args: unknown[]) => {
      calls.push({ method, args });
      return result;
    };
  const client = {
    createWorkout: record('createWorkout', { workoutId: 42 }),
    updateWorkout: record('updateWorkout', undefined),
    deleteWorkout: record('deleteWorkout', undefined),
    scheduleWorkout: record('scheduleWorkout', { workoutScheduleId: 7 }),
    unscheduleWorkout: record('unscheduleWorkout', undefined),
    getCalendarMonth: record('getCalendarMonth', { calendarItems: [] }),
    rescheduleWorkout: record('rescheduleWorkout', undefined),
  } as unknown as GarminClient;
  const handlers = new Map<string, ToolHandler>();
  const server = {
    registerTool: (name: string, _config: unknown, handler: ToolHandler) => {
      handlers.set(name, handler);
    },
  } as unknown as McpServer;
  registerWorkoutTools(server, client);
  return { calls, handlers };
}

describe('workout tools', () => {
  it('registers all workout tools', () => {
    const { handlers } = setup();
    expect([...handlers.keys()].sort()).toEqual([
      'create_calendar_event',
      'create_workout',
      'delete_calendar_event',
      'delete_workout',
      'get_calendar_events',
      'get_calendar_month',
      'get_primary_event',
      'push_workout_to_device',
      'reschedule_workout',
      'schedule_workout',
      'send_scheduled_workouts_to_devices',
      'unschedule_workout',
      'update_calendar_event',
      'update_workout',
    ]);
  });

  it('passes the workout through to createWorkout', async () => {
    const { calls, handlers } = setup();
    const workout = { workoutName: 'Easy run' };
    const result = await handlers.get('create_workout')!({ workout });
    expect(calls).toEqual([{ method: 'createWorkout', args: [workout] }]);
    expect(result.content[0].text).toBe(JSON.stringify({ workoutId: 42 }, null, 2));
  });

  it('schedules a workout on a date', async () => {
    const { calls, handlers } = setup();
    await handlers.get('schedule_workout')!({ workoutId: 42, date: '2026-12-01' });
    expect(calls).toEqual([{ method: 'scheduleWorkout', args: [42, '2026-12-01'] }]);
  });

  it('reports empty responses from delete and unschedule', async () => {
    const { handlers } = setup();
    const deleted = await handlers.get('delete_workout')!({ workoutId: 42 });
    const unscheduled = await handlers.get('unschedule_workout')!({ scheduleId: 7 });
    expect(deleted.content[0].text).toBe(JSON.stringify('Workout deleted', null, 2));
    expect(unscheduled.content[0].text).toBe(JSON.stringify('Workout unscheduled', null, 2));
  });

  it('moves a scheduled workout to a new date', async () => {
    const { calls, handlers } = setup();
    const result = await handlers.get('reschedule_workout')!({ scheduleId: 7, date: '2026-12-03' });
    expect(calls).toEqual([{ method: 'rescheduleWorkout', args: [7, '2026-12-03'] }]);
    expect(result.content[0].text).toBe(JSON.stringify('Workout rescheduled', null, 2));
  });
});
