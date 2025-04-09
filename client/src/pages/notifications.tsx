import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNotifications, type Notification } from "@/hooks/use-notifications";
import { formatDistanceToNow } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Check, AlertCircle, Info, CheckCircle2, Bell, Plus } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { toast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function NotificationsPage() {
  const { t } = useTranslation();
  const { notifications, isLoading, markAsRead, refetch, hasMoreNotifications } = useNotifications();
  const [activeTab, setActiveTab] = useState("all");
  const [isGeneratingTest, setIsGeneratingTest] = useState(false);
  
  // Function to generate test notifications
  const generateTestNotifications = async () => {
    try {
      setIsGeneratingTest(true);
      const response = await fetch("/api/test/notifications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include"
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        toast({
          title: "Success",
          description: "Test notifications generated successfully",
          variant: "default"
        });
        refetch();
      } else {
        throw new Error(data.error || "Failed to generate test notifications");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to generate test notifications",
        variant: "destructive"
      });
    } finally {
      setIsGeneratingTest(false);
    }
  };
  
  // Filter notifications based on active tab
  const filteredNotifications = notifications.filter(notification => {
    if (activeTab === "all") return true;
    if (activeTab === "unread") return !notification.isRead;
    if (activeTab === "read") return notification.isRead;
    return true;
  });

  // Handle notification click - mark as read and navigate if needed
  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
    
    // Handle navigation based on notification type and related entity
    if (notification.relatedEntityType === "matrimonial_profile" && notification.relatedEntityId) {
      // Navigate to the matrimonial profile
      window.location.href = `/matrimonial?profileId=${notification.relatedEntityId}`;
    }
  };

  // Get icon for notification type
  const getNotificationIcon = (type: string) => {
    switch(type) {
      case "matrimonial_profile_created":
        return <Check className="h-5 w-5 text-green-500" />;
      case "matrimonial_profile_approved":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case "matrimonial_profile_viewed":
        return <Info className="h-5 w-5 text-blue-500" />;
      case "matrimonial_payment_received":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case "matrimonial_profile_activated":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;  
      case "matrimonial_profile_rejected":
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      case "matrimonial_profile_updated":
        return <Check className="h-5 w-5 text-blue-500" />;  
      default:
        return <AlertCircle className="h-5 w-5 text-amber-500" />;
    }
  };

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center mb-6">
          <Skeleton className="h-8 w-44" />
        </div>
        <Skeleton className="h-12 w-full mb-4" />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 w-full mb-4" />
        ))}
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        <div className="flex items-center">
          <Bell className="h-6 w-6 mr-2" />
          <h1 className="text-2xl font-bold">{t("notifications.title")}</h1>
        </div>
        <div className="flex gap-2">
          <div className="relative animate-bounce">
            <div className="absolute -top-2 -right-2 text-xs bg-red-500 text-white px-2 py-1 rounded-full">
              Click Me!
            </div>
            <Button 
              variant="default" 
              size="sm"
              onClick={generateTestNotifications}
              disabled={isGeneratingTest}
              className="flex items-center gap-1 bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white font-semibold shadow-md"
            >
              <Plus className="h-4 w-4" />
              {isGeneratingTest ? "Creating..." : "Generate Test Notifications"}
            </Button>
          </div>
          <Link href="/">
            <Button variant="outline">{t("common.backToHome")}</Button>
          </Link>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="all">{t("notifications.all")}</TabsTrigger>
          <TabsTrigger value="unread">{t("notifications.unread")}</TabsTrigger>
          <TabsTrigger value="read">{t("notifications.markAsRead")}</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-4">
          {filteredNotifications.length === 0 ? (
            <Card>
              <CardContent className="py-6 text-center">
                <div className="flex flex-col items-center justify-center">
                  <Bell className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    {t("notifications.noNotifications")}
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              {filteredNotifications.map((notification) => (
                <Card 
                  key={notification.id} 
                  className={`cursor-pointer transition-colors hover:bg-accent/20 ${!notification.isRead ? 'border-l-4 border-l-primary' : ''}`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <div className="mt-1 flex-shrink-0">
                        {getNotificationIcon(notification.type)}
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-base">{notification.title}</CardTitle>
                        <CardDescription className="mt-1">
                          {notification.message}
                        </CardDescription>
                        <div className="text-xs text-muted-foreground mt-2">
                          {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              
              {hasMoreNotifications && (
                <Alert variant="default" className="bg-muted/50 border-muted">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle className="text-sm font-normal">Showing recent notifications only</AlertTitle>
                  <AlertDescription className="text-xs text-muted-foreground">
                    For performance reasons, only the 20 most recent notifications are displayed. Older notifications may not be shown.
                  </AlertDescription>
                </Alert>
              )}
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}