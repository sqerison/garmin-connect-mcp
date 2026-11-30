import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { GarminClient } from '../client';
import {
  dateParamSchema,
  getRacePredictionsSchema,
  getLactateThresholdSchema,
  getScoreSchema,
  updateHeartRateZonesSchema,
  getRunningToleranceSchema,
  getStaminaCurveSchema,
  getFastestSplitsSchema,
  getOneRepMaxSchema,
} from '../dtos';

export function registerPerformanceTools(server: McpServer, client: GarminClient): void {
  server.registerTool(
    'get_vo2max',
    {
      description:
        'Get VO2 Max estimate for a date (running and cycling). Data may not be available for today, use yesterday. For ranges use get_vo2max_range',
      inputSchema: dateParamSchema.shape,
    },
    async ({ date }) => {
      const data = await client.getVO2Max(date);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_training_readiness',
    {
      description:
        'Get Training Readiness score: combines sleep, recovery, training load and HRV. Data may not be available for today, use yesterday. For ranges use get_training_readiness_range',
      inputSchema: dateParamSchema.shape,
    },
    async ({ date }) => {
      const data = await client.getTrainingReadiness(date);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_training_status',
    {
      description:
        'Get Training Status: productive, maintaining, detraining, peaking, recovery, overreaching. Includes training load. Data may not be available for today',
      inputSchema: dateParamSchema.shape,
    },
    async ({ date }) => {
      const data = await client.getTrainingStatus(date);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_hrv',
    {
      description:
        'Get Heart Rate Variability (HRV) data. Key recovery indicator. Data may not be available for today, use yesterday. For ranges use get_hrv_range',
      inputSchema: dateParamSchema.shape,
    },
    async ({ date }) => {
      const data = await client.getHRV(date);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_endurance_score',
    {
      description:
        'Get Endurance Score. Single date: omit endDate. Date range: provide both with optional aggregation (daily/weekly/monthly)',
      inputSchema: getScoreSchema.shape,
    },
    async ({ startDate, endDate, aggregation }) => {
      const data = await client.getEnduranceScore(startDate, endDate, aggregation);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_hill_score',
    {
      description:
        'Get Hill Score. Single date: omit endDate. Date range: provide both with optional aggregation (daily/weekly/monthly)',
      inputSchema: getScoreSchema.shape,
    },
    async ({ startDate, endDate, aggregation }) => {
      const data = await client.getHillScore(startDate, endDate, aggregation);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_race_predictions',
    {
      description:
        'Get race time predictions for 5K, 10K, half marathon, and marathon. Omit dates for latest. Provide dates for historical (daily/monthly)',
      inputSchema: getRacePredictionsSchema.shape,
    },
    async ({ startDate, endDate, type }) => {
      const data = await client.getRacePredictions(startDate, endDate, type ?? 'daily');
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_fitness_age',
    {
      description: 'Get Garmin Fitness Age estimate based on fitness level, activity, and body metrics',
      inputSchema: dateParamSchema.shape,
    },
    async ({ date }) => {
      const data = await client.getFitnessAge(date);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_personal_records',
    {
      description: 'Get personal records: longest run, fastest 5K/10K/half/full marathon, longest ride',
    },
    async () => {
      const data = await client.getPersonalRecords();
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_lactate_threshold',
    {
      description:
        'Get lactate threshold data: HR and pace. Omit dates for latest. Provide dates for historical trend with aggregation (daily/weekly/monthly)',
      inputSchema: getLactateThresholdSchema.shape,
    },
    async ({ startDate, endDate, aggregation }) => {
      const data = await client.getLactateThreshold(startDate, endDate, aggregation ?? 'daily');
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_cycling_ftp',
    {
      description: 'Get latest Functional Threshold Power (FTP) for cycling',
    },
    async () => {
      const data = await client.getCyclingFTP();
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_heart_rate_zones',
    {
      description:
        'Get the heart rate zones configured per sport (DEFAULT, RUNNING, CYCLING...): training method, max/resting/lactate threshold HR used, and zone floors in bpm',
    },
    async () => {
      const data = await client.getHeartRateZones();
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'update_heart_rate_zones',
    {
      description:
        'Write heart rate zones for one or more sports, e.g. lab thresholds. Read get_heart_rate_zones first, edit the sport objects and send only the changed ones. Syncs to the watch',
      inputSchema: updateHeartRateZonesSchema.shape,
    },
    async ({ zones }) => {
      const data = await client.updateHeartRateZones(zones);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data || 'Heart rate zones updated', null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_running_tolerance',
    {
      description:
        'Get Garmin running tolerance: the running load the body is estimated to tolerate versus the load actually run, per day or week. Use it to spot running volume spikes. Only newer watches (e.g. Forerunner 570/970) compute it; others return an empty list',
      inputSchema: getRunningToleranceSchema.shape,
    },
    async ({ startDate, endDate, aggregation }) => {
      const data = await client.getRunningTolerance(startDate, endDate, aggregation);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_training_load_balance',
    {
      description:
        'Get the 4-week training load balance (load focus): low aerobic, high aerobic and anaerobic load against their target ranges, ending on the date',
      inputSchema: dateParamSchema.shape,
    },
    async ({ date }) => {
      const data = await client.getTrainingLoadBalance(date);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_running_economy',
    {
      description:
        'Get the latest Running Economy score as of a date. Needs a compatible HR strap (HRM-Pro, HRM 600); only newer watches (e.g. Forerunner 570/970) compute it; empty otherwise',
      inputSchema: dateParamSchema.shape,
    },
    async ({ date }) => {
      const data = await client.getRunningEconomy(date);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_stamina_curve',
    {
      description:
        'Get the latest stamina curve for running or cycling: how long each intensity can be held. Empty on watches that do not compute it',
      inputSchema: getStaminaCurveSchema.shape,
    },
    async ({ date, sportType }) => {
      const data = await client.getStaminaCurve(date, sportType);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_heat_altitude_acclimation',
    {
      description:
        'Get heat and altitude acclimation percentages and trends as of a date',
      inputSchema: dateParamSchema.shape,
    },
    async ({ date }) => {
      const data = await client.getHeatAltitudeAcclimation(date);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_fastest_splits',
    {
      description:
        'Get the fastest splits (best times for 1 km, 1 mile, 5 km, 10 km, half, marathon...) with their activity ids in a date range',
      inputSchema: getFastestSplitsSchema.shape,
    },
    async ({ startDate, endDate, activityType, numberOfBests }) => {
      const data = await client.getFastestSplits(startDate, endDate, activityType, numberOfBests);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_personal_record_candidates',
    {
      description:
        'Get personal record candidates waiting for confirmation',
    },
    async () => {
      const data = await client.getPersonalRecordCandidates();
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_one_rep_max',
    {
      description:
        'Get estimated one-rep-max values for strength exercises. Only watches with velocity-based strength training compute it; empty otherwise',
      inputSchema: getOneRepMaxSchema.shape,
    },
    async ({ date, exerciseType }) => {
      const data = await client.getOneRepMax(date, exerciseType);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_strength_benchmarks',
    {
      description:
        'List the strength benchmark exercises Garmin tracks one-rep-max for',
    },
    async () => {
      const data = await client.getStrengthBenchmarks();
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_jetlag_status',
    {
      description:
        'Get the jet lag status for a date (empty when there is no trip)',
      inputSchema: dateParamSchema.shape,
    },
    async ({ date }) => {
      const data = await client.getJetlagStatus(date);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data || 'No jet lag data', null, 2) }],
      };
    },
  );
}
