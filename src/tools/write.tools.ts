import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { GarminClient } from '../client';
import {
  setActivityNameSchema,
  createManualActivitySchema,
  deleteActivitySchema,
  addWeighInSchema,
  setHydrationSchema,
  setBloodPressureSchema,
  gearActivitySchema,
  setActivityExerciseSetsSchema,
  setActivityDescriptionSchema,
  setActivityTypeSchema,
  gearUuidSchema,
  createGearSchema,
  updateGearSchema,
  setGearStatusSchema,
} from '../dtos';

function toGearActivityTypes(keys?: string[]): Record<string, unknown>[] {
  return (keys ?? []).map((activityTypeKey) => ({ activityTypeKey, defaultGear: true, preferredGear: false }));
}

export function registerWriteTools(server: McpServer, client: GarminClient): void {
  server.registerTool(
    'set_activity_name',
    {
      description: 'Rename an activity',
      inputSchema: setActivityNameSchema.shape,
    },
    async ({ activityId, name }) => {
      const data = await client.setActivityName(activityId, name);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'create_manual_activity',
    {
      description:
        'Create a manual activity entry. Use get_activity_types to find valid activityTypeKey values',
      inputSchema: createManualActivitySchema.shape,
    },
    async ({ activityName, activityTypeKey, startTimeInGMT, elapsedDurationInSecs, distanceInMeters }) => {
      const data = await client.createManualActivity({
        activityName,
        activityTypeKey,
        startTimeInGMT,
        elapsedDurationInSecs,
        distanceInMeters,
      });
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'delete_activity',
    {
      description: 'Delete an activity permanently. This action cannot be undone',
      inputSchema: deleteActivitySchema.shape,
    },
    async ({ activityId }) => {
      const data = await client.deleteActivity(activityId);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data ?? 'Activity deleted', null, 2) }],
      };
    },
  );

  server.registerTool(
    'add_weigh_in',
    {
      description: 'Record a weight measurement',
      inputSchema: addWeighInSchema.shape,
    },
    async ({ weight, unitKey, date }) => {
      const data = await client.addWeighIn(weight, unitKey ?? 'kg', date);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'set_hydration',
    {
      description: 'Set daily hydration intake in milliliters',
      inputSchema: setHydrationSchema.shape,
    },
    async ({ valueMl, date }) => {
      const data = await client.setHydration(valueMl, date);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'set_blood_pressure',
    {
      description: 'Record a blood pressure measurement with systolic, diastolic, and pulse',
      inputSchema: setBloodPressureSchema.shape,
    },
    async ({ systolic, diastolic, pulse, timestamp, notes }) => {
      const data = await client.setBloodPressure(systolic, diastolic, pulse, timestamp, notes);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'add_gear_to_activity',
    {
      description: 'Link a gear item (shoes, bike) to an activity',
      inputSchema: gearActivitySchema.shape,
    },
    async ({ gearUuid, activityId }) => {
      const data = await client.addGearToActivity(gearUuid, activityId);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data ?? 'Gear linked', null, 2) }],
      };
    },
  );

  server.registerTool(
    'remove_gear_from_activity',
    {
      description: 'Unlink a gear item from an activity',
      inputSchema: gearActivitySchema.shape,
    },
    async ({ gearUuid, activityId }) => {
      const data = await client.removeGearFromActivity(gearUuid, activityId);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data ?? 'Gear unlinked', null, 2) }],
      };
    },
  );

  server.registerTool(
    'set_activity_exercise_sets',
    {
      description:
        'Replace the exercise sets of a strength activity (fix reps, weights, exercise names after the workout). Read them with get_activity_exercise_sets, edit, and send the whole object back; all existing sets are overwritten',
      inputSchema: setActivityExerciseSetsSchema.shape,
    },
    async ({ activityId, exerciseSets }) => {
      const data = await client.setActivityExerciseSets(activityId, exerciseSets);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data || 'Exercise sets updated', null, 2) }],
      };
    },
  );

  server.registerTool(
    'set_activity_description',
    {
      description:
        'Set the description (notes) of an activity',
      inputSchema: setActivityDescriptionSchema.shape,
    },
    async ({ activityId, description }) => {
      const data = await client.setActivityDescription(activityId, description);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data || 'Description updated', null, 2) }],
      };
    },
  );

  server.registerTool(
    'set_activity_type',
    {
      description:
        'Change the type of an activity, e.g. a treadmill walk logged as a run. Get the ids from get_activity_types',
      inputSchema: setActivityTypeSchema.shape,
    },
    async ({ activityId, typeId, typeKey, parentTypeId }) => {
      const data = await client.setActivityType(activityId, { typeId, typeKey, parentTypeId });
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data || 'Activity type updated', null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_gear_details',
    {
      description:
        'Get one gear item with its type, dates, retirement threshold and default activity types',
      inputSchema: gearUuidSchema.shape,
    },
    async ({ gearUuid }) => {
      const data = await client.getGearDetails(gearUuid);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'create_gear',
    {
      description:
        'Register new gear (e.g. a pair of running shoes) to track its mileage. Set activityTypeKeys ["running"] to make it the default for runs',
      inputSchema: createGearSchema.shape,
    },
    async ({ gearType, brand, model, name, firstUseDate, maxUsageDistanceKm, notes, activityTypeKeys }) => {
      const data = await client.createGear({
        gearType: gearType.toUpperCase(),
        brand,
        model,
        name,
        firstUseDate,
        maxUsageDistanceMeters: maxUsageDistanceKm ? Math.round(maxUsageDistanceKm * 1000) : 0,
        notes: notes || null,
        associatedActivityTypes: toGearActivityTypes(activityTypeKeys),
      });
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'update_gear',
    {
      description:
        'Edit a gear item: only the given fields change. activityTypeKeys sets which activity types it is the default for',
      inputSchema: updateGearSchema.shape,
    },
    async ({ gearUuid, name, brand, model, firstUseDate, maxUsageDistanceKm, notes, activityTypeKeys }) => {
      const changes: Record<string, unknown> = {};
      if (name !== undefined) changes.name = name;
      if (brand !== undefined) changes.brand = brand;
      if (model !== undefined) changes.model = model;
      if (firstUseDate !== undefined) changes.firstUseDate = firstUseDate;
      if (maxUsageDistanceKm !== undefined) changes.maxUsageDistanceMeters = Math.round(maxUsageDistanceKm * 1000);
      if (notes !== undefined) changes.notes = notes || null;
      if (activityTypeKeys !== undefined) changes.associatedActivityTypes = toGearActivityTypes(activityTypeKeys);
      const data = await client.updateGear(gearUuid, changes);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'set_gear_status',
    {
      description:
        'Retire gear or make it active again',
      inputSchema: setGearStatusSchema.shape,
    },
    async ({ gearUuid, status }) => {
      const data = await client.setGearStatus(gearUuid, status);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data || 'Gear status updated', null, 2) }],
      };
    },
  );

  server.registerTool(
    'delete_gear',
    {
      description:
        'Delete a gear item. This action cannot be undone; prefer set_gear_status RETIRED to keep its history',
      inputSchema: gearUuidSchema.shape,
    },
    async ({ gearUuid }) => {
      const data = await client.deleteGear(gearUuid);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data || 'Gear deleted', null, 2) }],
      };
    },
  );
}
