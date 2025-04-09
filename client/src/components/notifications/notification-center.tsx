import { useState } from "react";
import { 
  Bell,
  BellRing,
  Check,
  AlertCircle,
  Info,
  CheckCircle2,
  UserPlus,
  Heart
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useNotifications, type Notification } from "@/hooks/use-notifications";
import { formatDistanceToNow } from "date-fns";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";

export function NotificationCenter() {
  const { t } = useTranslation();
  const { notifications, unreadCount, markAsRead, hasMoreNotifications } = useNotifications();
  const [open, setOpen] = useState(false);

  // Handle notification click - mark as read and navigate if needed
  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
    
    // Close the dropdown
    setOpen(false);
    
    // Handle navigation based on notification type and related entity
    if (notification.relatedEntityType === "matrimonial_profile" && notification.relatedEntityId) {
      // Navigate to the matrimonial profile
      window.location.href = `/matrimonial?profileId=${notification.relatedEntityId}`;
    } else if (notification.type === "new_user_registered" && notification.relatedEntityId) {
      // Navigate to the user admin page
      window.location.href = `/admin/users?userId=${notification.relatedEntityId}`;
    } else if (notification.type === "new_matrimonial_profile" && notification.relatedEntityId) {
      // Navigate to the matrimonial admin page
      window.location.href = `/admin/matrimonial?profileId=${notification.relatedEntityId}`;
    }
  };

  // Get icon for notification type
  const getNotificationIcon = (type: string) => {
    switch(type) {
      case "matrimonial_profile_created":
        return <Check className="h-4 w-4 text-green-500" />;
      case "matrimonial_profile_approved":
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case "matrimonial_profile_viewed":
        return <Info className="h-4 w-4 text-blue-500" />;
      case "matrimonial_payment_received":
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case "matrimonial_profile_activated":
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;  
      case "matrimonial_profile_rejected":
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case "matrimonial_profile_updated":
        return <Check className="h-4 w-4 text-blue-500" />;
      case "new_user_registered":
        return <UserPlus className="h-4 w-4 text-blue-500" />;
      case "new_matrimonial_profile":
        return <Heart className="h-4 w-4 text-pink-500" />;  
      default:
        return <AlertCircle className="h-4 w-4 text-amber-500" />;
    }
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          {unreadCount > 0 ? (
            <>
              <BellRing className="h-5 w-5" />
              <Badge 
                className="absolute -top-1 -right-1 px-1.5 h-5 min-w-5 flex items-center justify-center"
                variant="destructive"
              >
                {unreadCount > 99 ? "99+" : unreadCount}
              </Badge>
            </>
          ) : (
            <Bell className="h-5 w-5" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="font-semibold px-2 py-2">
          {t("notifications.title")}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {notifications.length === 0 ? (
          <div className="py-4 px-4 text-center text-sm text-muted-foreground">
            {t("notifications.noNotifications")}
          </div>
        ) : (
          <ScrollArea className="h-[300px]">
            {notifications.map((notification) => (
              <DropdownMenuItem
                key={notification.id}
                className={`p-3 cursor-pointer ${!notification.isRead ? 'bg-accent/50' : ''}`}
                onClick={() => handleNotificationClick(notification)}
              >
                <div className="flex items-start gap-2 w-full">
                  <div className="mt-0.5">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm">{notification.title}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{notification.message}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                    </div>
                  </div>
                </div>
              </DropdownMenuItem>
            ))}
            
            {hasMoreNotifications && (
              <div className="px-3 py-2 text-xs text-muted-foreground border-t">
                {t("notifications.showingLimited")}
              </div>
            )}
          </ScrollArea>
        )}
        
        {notifications.length > 0 && (
          <div className="p-2 border-t">
            <Link href="/notifications">
              <Button 
                variant="secondary" 
                size="sm" 
                className="w-full text-xs" 
                onClick={() => setOpen(false)}
              >
                {t("notifications.viewAll")}
              </Button>
            </Link>
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}