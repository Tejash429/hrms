import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

interface LeaveRequest {
  _id: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: string;
  isHalfDay: boolean;
  createdAt: string;
  approverRemarks?: string;
  employeeId: {
    _id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
  };
}

interface LeaveBalance {
  casual: { total: number; used: number };
  sick: { total: number; used: number };
  earned: { total: number; used: number };
  unpaid: { used: number };
}

interface LeaveListResponse {
  leaves: LeaveRequest[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

interface LeaveFilters {
  page?: number;
  limit?: number;
  status?: string;
  employeeId?: string;
}

interface ApplyLeaveData {
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  isHalfDay?: boolean;
}

export const leaveKeys = {
  all: ['leaves'] as const,
  lists: () => [...leaveKeys.all, 'list'] as const,
  list: (filters: LeaveFilters) => [...leaveKeys.lists(), filters] as const,
  balance: () => [...leaveKeys.all, 'balance'] as const,
};

export function useLeaves(filters: LeaveFilters = {}) {
  const { page = 1, limit = 10, status } = filters;

  return useQuery<LeaveListResponse>({
    queryKey: leaveKeys.list(filters),
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set('page', page.toString());
      params.set('limit', limit.toString());
      if (status) params.set('status', status);
      const { data } = await api.get(`/leave?${params.toString()}`);
      return data;
    },
  });
}

export function useLeaveBalance() {
  return useQuery<{ balance: LeaveBalance }>({
    queryKey: leaveKeys.balance(),
    queryFn: async () => {
      const { data } = await api.get('/leave/balance');
      return data;
    },
  });
}

export function useApplyLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (leaveData: ApplyLeaveData) => {
      const { data } = await api.post('/leave', leaveData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: leaveKeys.lists() });
      queryClient.invalidateQueries({ queryKey: leaveKeys.balance() });
    },
  });
}

export function useUpdateLeaveStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: 'APPROVED' | 'REJECTED' }) => {
      const { data } = await api.put(`/leave/${id}`, { status });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: leaveKeys.lists() });
      queryClient.invalidateQueries({ queryKey: leaveKeys.balance() });
    },
  });
}
