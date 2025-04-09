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
  const [notifications] = useState<Notification[]>([]);

  // TEMPORARILY DISABLED: API calls have been commented out as requested
  // Will be re-enabled in a future update

  // Empty implementation while API calls are disabled
  const markAsRead = useCallback((notificationId: number) => {
    console.log('Notification API calls are temporarily disabled');
  }, []);

  // Update unread count when notifications change (will always be 0 while disabled)
  useEffect(() => {
    setUnreadCount(0);
  }, []);

  return {
    notifications,
    unreadCount,
    isLoading: false,
    error: null,
    markAsRead,
    refetch: () => {},
    hasMoreNotifications,
  };
}