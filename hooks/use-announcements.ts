import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

interface Announcement {
  _id: string;
  title: string;
  content: string;
  priority: string;
  isPinned: boolean;
  createdAt: string;
  createdBy: { email: string };
}

interface CreateAnnouncementData {
  title: string;
  content: string;
  priority?: string;
  isPinned?: boolean;
}

export const announcementKeys = {
  all: ['announcements'] as const,
  list: () => [...announcementKeys.all, 'list'] as const,
};

export function useAnnouncements() {
  return useQuery<{ announcements: Announcement[] }>({
    queryKey: announcementKeys.list(),
    queryFn: async () => {
      const { data } = await api.get('/announcement');
      return data;
    },
  });
}

export function useCreateAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (announcementData: CreateAnnouncementData) => {
      const { data } = await api.post('/announcement', announcementData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: announcementKeys.list() });
    },
  });
}
