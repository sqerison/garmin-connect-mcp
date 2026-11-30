import { describe, expect, it } from 'vitest';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { GarminClient } from '../client';
import { registerPerformanceTools } from './performance.tools';
import { registerWriteTools } from './write.tools';
import { registerCourseTools } from './courses.tools';
import { registerWorkoutTools } from './workouts.tools';

type ToolHandler = (args: Record<string, unknown>) => Promise<{ content: { type: string; text: string }[] }>;

function setup() {
  const calls: Array<{ method: string; args: unknown[] }> = [];
  const client = new Proxy(
    {},
    {
      get: (_target, method: string) =>
        async (...args: unknown[]) => {
          calls.push({ method, args });
          return undefined;
        },
    },
  ) as unknown as GarminClient;
  const handlers = new Map<string, ToolHandler>();
  const server = {
    registerTool: (name: string, _config: unknown, handler: ToolHandler) => {
      handlers.set(name, handler);
    },
  } as unknown as McpServer;
  registerPerformanceTools(server, client);
  registerWriteTools(server, client);
  registerCourseTools(server, client);
  registerWorkoutTools(server, client);
  return { calls, handlers };
}

describe('coaching tools', () => {
  it('replaces exercise sets of an activity', async () => {
    const { calls, handlers } = setup();
    const exerciseSets = { activityId: 1, exerciseSets: [] };
    const result = await handlers.get('set_activity_exercise_sets')!({ activityId: 1, exerciseSets });
    expect(calls).toEqual([{ method: 'setActivityExerciseSets', args: [1, exerciseSets] }]);
    expect(result.content[0].text).toBe(JSON.stringify('Exercise sets updated', null, 2));
  });

  it('writes heart rate zones as a list', async () => {
    const { calls, handlers } = setup();
    const zones = [{ sport: 'RUNNING', zone1Floor: 110 }];
    await handlers.get('update_heart_rate_zones')!({ zones });
    expect(calls).toEqual([{ method: 'updateHeartRateZones', args: [zones] }]);
  });

  it('passes date ranges and options to the metric reads', async () => {
    const { calls, handlers } = setup();
    await handlers.get('get_running_tolerance')!({ startDate: '2026-11-01', endDate: '2026-11-30', aggregation: 'daily' });
    await handlers.get('get_stamina_curve')!({ date: '2026-11-30', sportType: 'cycling' });
    await handlers.get('get_heart_rate_zones')!({});
    expect(calls).toEqual([
      { method: 'getRunningTolerance', args: ['2026-11-01', '2026-11-30', 'daily'] },
      { method: 'getStaminaCurve', args: ['2026-11-30', 'cycling'] },
      { method: 'getHeartRateZones', args: [] },
    ]);
  });

  it('creates gear with distance in meters and default activity types', async () => {
    const { calls, handlers } = setup();
    await handlers.get('create_gear')!({
      gearType: 'shoes',
      brand: 'Under Armour',
      model: 'Phantom 4',
      name: 'Phantom',
      firstUseDate: '2026-11-01',
      maxUsageDistanceKm: 700,
      activityTypeKeys: ['running'],
    });
    expect(calls).toEqual([
      {
        method: 'createGear',
        args: [
          {
            gearType: 'SHOES',
            brand: 'Under Armour',
            model: 'Phantom 4',
            name: 'Phantom',
            firstUseDate: '2026-11-01',
            maxUsageDistanceMeters: 700000,
            notes: null,
            associatedActivityTypes: [{ activityTypeKey: 'running', defaultGear: true, preferredGear: false }],
          },
        ],
      },
    ]);
  });

  it('sends only the changed gear fields', async () => {
    const { calls, handlers } = setup();
    const gearUuid = '0b6a5a52-6f2a-4c1e-9b8e-2f1c3d4e5f60';
    await handlers.get('update_gear')!({ gearUuid, notes: '', maxUsageDistanceKm: 0 });
    expect(calls).toEqual([{ method: 'updateGear', args: [gearUuid, { notes: null, maxUsageDistanceMeters: 0 }] }]);
  });

  it('imports a course from file content and pushes a workout', async () => {
    const { calls, handlers } = setup();
    await handlers.get('import_course')!({ fileName: 'route.gpx', content: '<gpx/>' });
    await handlers.get('push_workout_to_device')!({ workoutId: 42 });
    await handlers.get('set_activity_type')!({ activityId: 5, typeId: 9, typeKey: 'walking', parentTypeId: 17 });
    expect(calls).toEqual([
      { method: 'importCourse', args: ['route.gpx', '<gpx/>', undefined, undefined] },
      { method: 'pushWorkoutToDevice', args: [42, undefined] },
      { method: 'setActivityType', args: [5, { typeId: 9, typeKey: 'walking', parentTypeId: 17 }] },
    ]);
  });
});
