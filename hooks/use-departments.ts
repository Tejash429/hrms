import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

interface Department {
  _id: string;
  name: string;
  description?: string;
  employeeCount: number;
  managerId?: {
    firstName: string;
    lastName: string;
  };
  isActive: boolean;
}

interface CreateDepartmentData {
  name: string;
  description?: string;
}

export const departmentKeys = {
  all: ['departments'] as const,
  list: () => [...departmentKeys.all, 'list'] as const,
};

export function useDepartments() {
  return useQuery<{ departments: Department[] }>({
    queryKey: departmentKeys.list(),
    queryFn: async () => {
      const { data } = await api.get('/department');
      return data;
    },
  });
}

export function useCreateDepartment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (deptData: CreateDepartmentData) => {
      const { data } = await api.post('/department', deptData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.list() });
    },
  });
}

export function useUpdateDepartment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updateData }: CreateDepartmentData & { id: string }) => {
      const { data } = await api.put(`/department/${id}`, updateData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.list() });
    },
  });
}

export function useDeleteDepartment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete(`/department/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.list() });
    },
  });
}
