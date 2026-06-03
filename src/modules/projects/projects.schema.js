import { z } from 'zod';

export const createProjectSchema = z.object({
  body: z.object({
    organization_id: z.string().uuid(),
    name: z.string().min(1).max(100)
  })
});

export const updateProjectSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(100).optional(),
    status: z.string().optional()
  })
});

export const getProjectsSchema = z.object({
  query: z.object({
    status: z.string().optional(),
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(100).default(10)
  })
});
