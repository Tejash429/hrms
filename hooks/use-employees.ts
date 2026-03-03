import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

interface Employee {
  _id: string;
  firstName: string;
  lastName: string;
  employeeCode: string;
  phone?: string;
  gender?: string;
  dob?: string;
  address?: string;
  status: string;
  employmentType: string;
  joiningDate: string;
  departmentId?: { _id: string; name: string };
  designationId?: { _id: string; name: string };
}

interface EmployeeListResponse {
  employees: Employee[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

interface EmployeeFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  department?: string;
  employmentType?: string;
}

interface CreateEmployeeData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  gender?: string;
  employmentType?: string;
  departmentId?: string;
  password?: string;
}

interface UpdateEmployeeData {
  firstName?: string;
  lastName?: string;
  phone?: string;
  gender?: string;
  address?: string;
  employmentType?: string;
  status?: string;
}

export const employeeKeys = {
  all: ['employees'] as const,
  lists: () => [...employeeKeys.all, 'list'] as const,
  list: (filters: EmployeeFilters) => [...employeeKeys.lists(), filters] as const,
  details: () => [...employeeKeys.all, 'detail'] as const,
  detail: (id: string) => [...employeeKeys.details(), id] as const,
};

export function useEmployees(filters: EmployeeFilters = {}) {
  const { page = 1, limit = 10, search, status, department, employmentType } = filters;

  return useQuery<EmployeeListResponse>({
    queryKey: employeeKeys.list(filters),
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set('page', page.toString());
      params.set('limit', limit.toString());
      if (search) params.set('search', search);
      if (status) params.set('status', status);
      if (department) params.set('department', department);
      if (employmentType) params.set('employmentType', employmentType);
      const { data } = await api.get(`/employee?${params.toString()}`);
      return data;
    },
  });
}

export function useEmployee(id: string) {
  return useQuery<{ employee: Employee }>({
    queryKey: employeeKeys.detail(id),
    queryFn: async () => {
      const { data } = await api.get(`/employee/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (employeeData: CreateEmployeeData) => {
      const { data } = await api.post('/employee', employeeData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.lists() });
    },
  });
}

export function useUpdateEmployee(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updateData: UpdateEmployeeData) => {
      const { data } = await api.put(`/employee/${id}`, updateData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: employeeKeys.lists() });
    },
  });
}

export function useDeleteEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete(`/employee/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.lists() });
    },
  });
}
