import { z } from 'zod';

export type CourseIdDto = {
  courseId: number;
};

export const courseIdSchema = z.object({
  courseId: z.number().positive().describe('The course ID'),
});

export type ConvertActivityToCourseDto = {
  activityId: number;
};

export const convertActivityToCourseSchema = z.object({
  activityId: z.number().positive().describe('The activity ID whose track becomes the course'),
});

export type CreateCourseDto = {
  course: Record<string, unknown>;
};

export const createCourseSchema = z.object({
  course: z
    .record(z.string(), z.unknown())
    .describe(
      'Full course object, usually the result of convert_activity_to_course with courseName edited. ' +
        'Needs rulePK (2 private, 1 public) and activityTypePk',
    ),
});

export type ImportCourseDto = {
  fileName: string;
  content: string;
  courseName?: string;
  activityTypePk?: number;
};

export const importCourseSchema = z.object({
  fileName: z
    .string()
    .regex(/\.(gpx|tcx)$/i)
    .describe('File name ending in .gpx or .tcx; Garmin uses it to detect the format'),
  content: z.string().min(1).describe('The GPX or TCX file content as text'),
  courseName: z.string().optional().describe('Course name; defaults to the track name in the file'),
  activityTypePk: z
    .number()
    .int()
    .positive()
    .optional()
    .describe('Activity type ID from get_activity_types: 1 running (default), 2 cycling, 3 hiking'),
});
