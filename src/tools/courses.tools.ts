import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { GarminClient } from '../client';
import {
  courseIdSchema,
  convertActivityToCourseSchema,
  createCourseSchema,
  importCourseSchema,
} from '../dtos';

export function registerCourseTools(server: McpServer, client: GarminClient): void {
  server.registerTool(
    'get_courses',
    {
      description:
        "List the user's saved courses (routes) with distance and elevation",
    },
    async () => {
      const data = await client.getCourses();
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'get_course',
    {
      description:
        'Get one course with its geo points',
      inputSchema: courseIdSchema.shape,
    },
    async ({ courseId }) => {
      const data = await client.getCourse(courseId);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'convert_activity_to_course',
    {
      description:
        "Build a course from an activity's track. Not saved yet: pass the result, with courseName edited, to create_course",
      inputSchema: convertActivityToCourseSchema.shape,
    },
    async ({ activityId }) => {
      const data = await client.convertActivityToCourse(activityId);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'create_course',
    {
      description:
        'Save a course so it can be sent to the watch and followed',
      inputSchema: createCourseSchema.shape,
    },
    async ({ course }) => {
      const data = await client.createCourse(course);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'import_course',
    {
      description:
        'Import a course from GPX or TCX text (e.g. a race route) and save it as a private course',
      inputSchema: importCourseSchema.shape,
    },
    async ({ fileName, content, courseName, activityTypePk }) => {
      const data = await client.importCourse(fileName, content, courseName, activityTypePk);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
      };
    },
  );

  server.registerTool(
    'delete_course',
    {
      description:
        'Delete a course. This action cannot be undone',
      inputSchema: courseIdSchema.shape,
    },
    async ({ courseId }) => {
      const data = await client.deleteCourse(courseId);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(data || 'Course deleted', null, 2) }],
      };
    },
  );
}
