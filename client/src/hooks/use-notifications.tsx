import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./use-auth";

// Types for notifications
export interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  relatedEntityId?: number;
  relatedEntityType?: string;
  metadata?: any;
}

export function useNotifications() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [unreadCount, setUnreadCount] = useState(0);
  const [hasMoreNotifications, setHasMoreNotifications] = useState(false);

  // Fetch notifications for the current user
  // Backend is limited to 20 notifications to prevent performance issues
  const { data: notifications = [], isLoading, error, refetch } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
    queryFn: async () => {
      if (!user) return [];
      const res = await fetch("/api/notifications");
      if (!res.ok) {
        throw new Error("Failed to fetch notifications");
      }
      const data = await res.json();
      
      // If we got exactly 20 notifications (the server limit), there's likely more
      if (Array.isArray(data) && data.length === 20) {
        setHasMoreNotifications(true);
      } else {
        setHasMoreNotifications(false);
      }
      
      return data;
    },
    enabled: !!user,
    refetchInterval: 60000, // Reduced to once per minute to lower server load
  });

  // Mark a notification as read
  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: number) => {
      return fetch(`/api/notifications/${notificationId}/read`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        }
      });
    },
    onSuccess: () => {
      // Invalidate the notifications query to refetch
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });

  // Mark a notification as read
  const markAsRead = useCallback((notificationId: number) => {
    markAsReadMutation.mutate(notificationId);
  }, [markAsReadMutation]);

  // Update unread count when notifications change
  useEffect(() => {
    if (notifications) {
      const count = notifications.filter(notification => !notification.isRead).length;
      setUnreadCount(count);
    }
  }, [notifications]);

  return {
    notifications,
    unreadCount,
    isLoading,
    error,
    markAsRead,
    refetch,
    hasMoreNotifications,
  };
}