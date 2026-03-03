import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

interface AttendanceRecord {
  _id: string;
  employeeId: {
    _id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
  };
  date: string;
  clockIn: string | null;
  clockOut: string | null;
  totalHours: number;
  overtime: number;
  status: string;
}

export const attendanceKeys = {
  all: ['attendance'] as const,
  list: (date: string) => [...attendanceKeys.all, 'list', date] as const,
};

export function useAttendance(date: string) {
  return useQuery<{ attendance: AttendanceRecord[] }>({
    queryKey: attendanceKeys.list(date),
    queryFn: async () => {
      const { data } = await api.get(`/attendance?date=${date}`);
      return data;
    },
  });
}

export function useClockIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post('/attendance', { action: 'clock-in' });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: attendanceKeys.all });
    },
  });
}

export function useClockOut() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post('/attendance', { action: 'clock-out' });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: attendanceKeys.all });
    },
  });
}
