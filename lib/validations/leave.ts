import { z } from 'zod';

export const applyLeaveSchema = z.object({
  leaveType: z.string().min(1, 'Leave type is required'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  reason: z.string().min(1, 'Reason is required'),
  isHalfDay: z.boolean(),
});

export type ApplyLeaveFormData = z.infer<typeof applyLeaveSchema>;
