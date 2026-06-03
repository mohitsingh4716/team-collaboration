import { z } from 'zod';

export const createTaskSchema = z.object({
  body: z.object({
    project_id: z.string().uuid(),
    title: z.string().min(1).max(200),
    status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).default('TODO'),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
    assigned_to: z.string().uuid().optional().nullable(),
    due_date: z.string().datetime().optional().nullable()
  })
});

export const updateTaskSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(200).optional(),
    status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
    assigned_to: z.string().uuid().optional().nullable(),
    due_date: z.string().datetime().optional().nullable()
  })
});

export const getTasksSchema = z.object({
  query: z.object({
    status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
    assigned_to: z.string().uuid().optional(),
    search: z.string().optional(),
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(100).default(10)
  })
});
