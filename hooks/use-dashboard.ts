import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

interface DashboardStats {
  stats: {
    totalEmployees: number;
    activeEmployees: number;
    presentToday: number;
    pendingLeaves: number;
    departmentCount: number;
  };
  recentEmployees: Array<{
    _id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
    joiningDate: string;
    status: string;
  }>;
  recentLeaves: Array<{
    _id: string;
    leaveType: string;
    startDate: string;
    endDate: string;
    status: string;
    totalDays: number;
    employeeId: {
      firstName: string;
      lastName: string;
    };
  }>;
  weeklyAttendance: Array<{
    _id: string;
    count: number;
    avgHours: number;
  }>;
  departmentStats: Array<{
    _id: string | null;
    count: number;
  }>;
}

export const dashboardKeys = {
  all: ['dashboard'] as const,
  stats: () => [...dashboardKeys.all, 'stats'] as const,
};

export function useDashboardStats() {
  return useQuery<DashboardStats>({
    queryKey: dashboardKeys.stats(),
    queryFn: async () => {
      const { data } = await api.get('/dashboard/stats');
      return data;
    },
    staleTime: 30 * 1000, // 30 seconds — dashboard data can be slightly stale
  });
}
