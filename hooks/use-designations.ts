import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

interface Designation {
  _id: string;
  name: string;
  description?: string;
  departmentId?: {
    _id: string;
    name: string;
  };
  isActive: boolean;
}

interface CreateDesignationData {
  name: string;
  description?: string;
  departmentId?: string;
}

export const designationKeys = {
  all: ['designations'] as const,
  list: (departmentId?: string) =>
    [...designationKeys.all, 'list', departmentId ?? 'all'] as const,
};

export function useDesignations(departmentId?: string) {
  return useQuery<{ designations: Designation[] }>({
    queryKey: designationKeys.list(departmentId),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (departmentId) params.set('departmentId', departmentId);
      const { data } = await api.get(`/designation?${params.toString()}`);
      return data;
    },
  });
}

export function useCreateDesignation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateDesignationData) => {
      const { data: res } = await api.post('/designation', data);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: designationKeys.all });
    },
  });
}

export function useUpdateDesignation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...updateData
    }: CreateDesignationData & { id: string }) => {
      const { data } = await api.put(`/designation/${id}`, updateData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: designationKeys.all });
    },
  });
}

export function useDeleteDesignation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete(`/designation/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: designationKeys.all });
    },
  });
}
