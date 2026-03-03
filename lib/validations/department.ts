import { z } from 'zod';

export const createDepartmentSchema = z.object({
  name: z.string().min(1, 'Department name is required'),
  description: z.string().optional(),
});

export type CreateDepartmentFormData = z.infer<typeof createDepartmentSchema>;
