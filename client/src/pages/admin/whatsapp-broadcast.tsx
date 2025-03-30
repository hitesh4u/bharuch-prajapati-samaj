import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useTranslation } from "react-i18next";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { format } from "date-fns";
import { Check, ChevronRight, ExternalLink, Plus, Send, Trash2, DraftingCompass, CalendarClock, CheckCircle, XCircle, RefreshCw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import AdminLayout from "@/components/admin/admin-layout";

// Form schema for creating/editing broadcasts
const broadcastFormSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  message: z.string().min(10, "Message must be at least 10 characters"),
  recipientType: z.enum(["all", "filtered"]),
  filterCriteria: z.object({
    village: z.string().optional(),
    taluka: z.string().optional(),
    district: z.string().optional(),
  }).optional().nullable(),
  scheduledFor: z.string().optional(),
});

type WhatsappBroadcast = {
  id: number;
  title: string;
  message: string;
  recipientType: "all" | "filtered";
  filterCriteria?: {
    village?: string;
    taluka?: string;
    district?: string;
  } | null;
  status: "draft" | "scheduled" | "sent" | "failed";
  createdAt: string;
  scheduledFor?: string | null;
  sentAt?: string | null;
  totalRecipients: number;
  successCount: number;
  failureCount: number;
};

export default function WhatsappBroadcastPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [location, setLocation] = useLocation();
  const [selectedBroadcast, setSelectedBroadcast] = useState<WhatsappBroadcast | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSending, setIsSending] = useState(false);

  // Fetch broadcasts
  const { data: broadcasts, isLoading } = useQuery({
    queryKey: ['/api/whatsapp/broadcasts'],
    enabled: true,
  });

  // Form for creating/editing broadcasts
  const form = useForm<z.infer<typeof broadcastFormSchema>>({
    resolver: zodResolver(broadcastFormSchema),
    defaultValues: {
      title: "",
      message: "",
      recipientType: "all",
      filterCriteria: null,
      scheduledFor: "",
    },
  });

  // Create a new broadcast
  const createBroadcastMutation = useMutation({
    mutationFn: (values: z.infer<typeof broadcastFormSchema>) => 
      apiRequest('POST', '/api/whatsapp/broadcasts', values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/whatsapp/broadcasts'] });
      toast({
        title: "Broadcast created",
        description: "Your broadcast has been created successfully.",
      });
      setIsCreating(false);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Failed to create broadcast",
        description: error.message || "An error occurred while creating the broadcast.",
        variant: "destructive",
      });
    }
  });

  // Update an existing broadcast
  const updateBroadcastMutation = useMutation({
    mutationFn: (values: { id: number, data: z.infer<typeof broadcastFormSchema> }) => 
      apiRequest('PATCH', `/api/whatsapp/broadcasts/${values.id}`, values.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/whatsapp/broadcasts'] });
      toast({
        title: "Broadcast updated",
        description: "Your broadcast has been updated successfully.",
      });
      setIsEditing(false);
      setSelectedBroadcast(null);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Failed to update broadcast",
        description: error.message || "An error occurred while updating the broadcast.",
        variant: "destructive",
      });
    }
  });

  // Delete a broadcast
  const deleteBroadcastMutation = useMutation({
    mutationFn: (id: number) => 
      apiRequest('DELETE', `/api/whatsapp/broadcasts/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/whatsapp/broadcasts'] });
      toast({
        title: "Broadcast deleted",
        description: "The broadcast has been deleted successfully.",
      });
      setIsDeleting(false);
      setSelectedBroadcast(null);
    },
    onError: (error: any) => {
      toast({
        title: "Failed to delete broadcast",
        description: error.message || "An error occurred while deleting the broadcast.",
        variant: "destructive",
      });
    }
  });

  // Send a broadcast
  const sendBroadcastMutation = useMutation({
    mutationFn: (id: number) => 
      apiRequest('POST', `/api/whatsapp/broadcasts/${id}/send`),
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/whatsapp/broadcasts'] });
      toast({
        title: "Broadcast sent",
        description: data?.message || "Your broadcast has been sent successfully.",
      });
      setIsSending(false);
      setSelectedBroadcast(null);
    },
    onError: (error: any) => {
      toast({
        title: "Failed to send broadcast",
        description: error.message || "An error occurred while sending the broadcast.",
        variant: "destructive",
      });
      setIsSending(false);
    }
  });

  const onSubmit = (values: z.infer<typeof broadcastFormSchema>) => {
    // Format the date properly if provided
    if (values.scheduledFor) {
      try {
        // Ensure it's a valid date
        const scheduledDate = new Date(values.scheduledFor);
        values.scheduledFor = scheduledDate.toISOString();
      } catch (error) {
        // If date parsing fails, remove it
        delete values.scheduledFor;
      }
    }

    // Handle recipient type and filter criteria
    if (values.recipientType === 'all') {
      // If all recipients, remove any filter criteria
      values.filterCriteria = null;
    } else if (values.recipientType === 'filtered') {
      // Ensure filter criteria exists and at least one filter is set
      if (!values.filterCriteria || 
          (!values.filterCriteria.village && !values.filterCriteria.taluka && !values.filterCriteria.district)) {
        toast({
          title: "Filter criteria required",
          description: "Please specify at least one filter criterion when using filtered recipients.",
          variant: "destructive",
        });
        return;
      }
    }

    if (isEditing && selectedBroadcast) {
      updateBroadcastMutation.mutate({ id: selectedBroadcast.id, data: values });
    } else if (isCreating) {
      createBroadcastMutation.mutate(values);
    }
  };

  const handleEditBroadcast = (broadcast: WhatsappBroadcast) => {
    setSelectedBroadcast(broadcast);
    setIsEditing(true);
    
    // Set form values
    form.reset({
      title: broadcast.title,
      message: broadcast.message,
      recipientType: broadcast.recipientType,
      filterCriteria: broadcast.filterCriteria || null,
      scheduledFor: broadcast.scheduledFor ? new Date(broadcast.scheduledFor).toISOString().split('T')[0] : "",
    });
  };

  const handleDeleteBroadcast = (broadcast: WhatsappBroadcast) => {
    setSelectedBroadcast(broadcast);
    setIsDeleting(true);
  };

  const handleSendBroadcast = (broadcast: WhatsappBroadcast) => {
    setSelectedBroadcast(broadcast);
    setIsSending(true);
  };

  const confirmDelete = () => {
    if (selectedBroadcast) {
      deleteBroadcastMutation.mutate(selectedBroadcast.id);
    }
  };

  const confirmSend = () => {
    if (selectedBroadcast) {
      sendBroadcastMutation.mutate(selectedBroadcast.id);
    }
  };

  const handleCreateNew = () => {
    setIsCreating(true);
    setIsEditing(false);
    setSelectedBroadcast(null);
    form.reset({
      title: "",
      message: "",
      recipientType: "all",
      filterCriteria: null,
      scheduledFor: "",
    });
  };

  const cancelForm = () => {
    setIsCreating(false);
    setIsEditing(false);
    setSelectedBroadcast(null);
    form.reset();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft':
        return <Badge variant="outline" className="flex items-center"><DraftingCompass className="w-3 h-3 mr-1" /> Draft</Badge>;
      case 'scheduled':
        return <Badge variant="secondary" className="flex items-center"><CalendarClock className="w-3 h-3 mr-1" /> Scheduled</Badge>;
      case 'sent':
        return <Badge variant="default" className="flex items-center bg-green-500 hover:bg-green-600"><CheckCircle className="w-3 h-3 mr-1" /> Sent</Badge>;
      case 'failed':
        return <Badge variant="destructive" className="flex items-center"><XCircle className="w-3 h-3 mr-1" /> Failed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const renderBroadcastList = () => {
    if (isLoading) {
      return (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3 w-1/4" />
              </CardHeader>
              <CardContent className="pb-2">
                <Skeleton className="h-16 w-full" />
              </CardContent>
              <CardFooter>
                <Skeleton className="h-8 w-24" />
              </CardFooter>
            </Card>
          ))}
        </div>
      );
    }

    if (!broadcasts || broadcasts.length === 0) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>{t("No broadcasts found")}</CardTitle>
            <CardDescription>{t("Create your first WhatsApp broadcast to get started.")}</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button onClick={handleCreateNew}>{t("Create Broadcast")}</Button>
          </CardFooter>
        </Card>
      );
    }

    return (
      <div className="space-y-4">
        {broadcasts.map((broadcast: WhatsappBroadcast) => (
          <Card key={broadcast.id} className={selectedBroadcast?.id === broadcast.id ? "border-primary" : ""}>
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{broadcast.title}</CardTitle>
                  <CardDescription>
                    {t("Created")}: {format(new Date(broadcast.createdAt), "PPP")}
                  </CardDescription>
                </div>
                <div>{getStatusBadge(broadcast.status)}</div>
              </div>
            </CardHeader>
            <CardContent className="pb-2">
              <div className="text-sm mb-2 whitespace-pre-wrap">{broadcast.message}</div>
              <div className="text-xs text-muted-foreground mt-2">
                <div className="flex items-center space-x-2">
                  <span>Recipients: {broadcast.recipientType === 'all' ? 'All Members' : 'Filtered'}</span>
                  <span>•</span>
                  <span>Count: {broadcast.totalRecipients}</span>
                </div>
                {broadcast.status === 'sent' && (
                  <div className="flex items-center space-x-2 mt-1">
                    <span>Success: {broadcast.successCount}</span>
                    <span>•</span>
                    <span>Failed: {broadcast.failureCount}</span>
                  </div>
                )}
                {broadcast.scheduledFor && (
                  <div className="mt-1">
                    Scheduled: {format(new Date(broadcast.scheduledFor), "PPP p")}
                  </div>
                )}
                {broadcast.sentAt && (
                  <div className="mt-1">
                    Sent: {format(new Date(broadcast.sentAt), "PPP p")}
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter className="pt-2 flex justify-between">
              <div className="flex space-x-2">
                {broadcast.status === 'draft' && (
                  <>
                    <Button variant="outline" size="sm" onClick={() => handleEditBroadcast(broadcast)}>
                      Edit
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => handleDeleteBroadcast(broadcast)}>
                      <Trash2 className="w-4 h-4 mr-1" /> Delete
                    </Button>
                  </>
                )}
                {broadcast.status === 'scheduled' && (
                  <>
                    <Button variant="outline" size="sm" onClick={() => handleEditBroadcast(broadcast)}>
                      Edit
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => handleDeleteBroadcast(broadcast)}>
                      <Trash2 className="w-4 h-4 mr-1" /> Cancel
                    </Button>
                  </>
                )}
                {broadcast.status === 'failed' && (
                  <Button variant="outline" size="sm" onClick={() => handleSendBroadcast(broadcast)}>
                    <RefreshCw className="w-4 h-4 mr-1" /> Retry
                  </Button>
                )}
              </div>
              {(broadcast.status === 'draft') && (
                <Button variant="default" size="sm" onClick={() => handleSendBroadcast(broadcast)}>
                  <Send className="w-4 h-4 mr-1" /> Send Now
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
    );
  };

  const renderBroadcastForm = () => {
    return (
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Broadcast Title</FormLabel>
                <FormControl>
                  <Input placeholder="Enter a title for this broadcast" {...field} />
                </FormControl>
                <FormDescription>
                  A descriptive title for internal reference.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="message"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Message Content</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Type your message here..."
                    className="min-h-[120px]" 
                    {...field} 
                  />
                </FormControl>
                <FormDescription>
                  The message that will be sent to recipients. Keep it concise.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="recipientType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Recipients</FormLabel>
                <Select 
                  onValueChange={field.onChange} 
                  defaultValue={field.value}
                  value={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select recipient type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="all">All Members</SelectItem>
                    <SelectItem value="filtered">Filtered Members</SelectItem>
                  </SelectContent>
                </Select>
                <FormDescription>
                  Choose who should receive this message.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {form.watch("recipientType") === "filtered" && (
            <div className="space-y-4 border p-4 rounded-md">
              <h3 className="text-sm font-medium">Filter Criteria</h3>
              
              <FormField
                control={form.control}
                name="filterCriteria.village"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Village</FormLabel>
                    <FormControl>
                      <Input placeholder="Filter by village" {...field} value={field.value || ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="filterCriteria.taluka"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Taluka</FormLabel>
                    <FormControl>
                      <Input placeholder="Filter by taluka" {...field} value={field.value || ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="filterCriteria.district"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>District</FormLabel>
                    <FormControl>
                      <Input placeholder="Filter by district" {...field} value={field.value || ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <p className="text-xs text-muted-foreground">
                Specify at least one filter to target specific members.
              </p>
            </div>
          )}

          <FormField
            control={form.control}
            name="scheduledFor"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Schedule for Later (Optional)</FormLabel>
                <FormControl>
                  <Input type="datetime-local" {...field} />
                </FormControl>
                <FormDescription>
                  Leave empty to save as draft or to send immediately.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={cancelForm}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createBroadcastMutation.isPending || updateBroadcastMutation.isPending}
            >
              {createBroadcastMutation.isPending || updateBroadcastMutation.isPending ? (
                <span className="flex items-center">
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </span>
              ) : (
                <span>{isEditing ? "Update" : "Create"} Broadcast</span>
              )}
            </Button>
          </div>
        </form>
      </Form>
    );
  };

  return (
    <AdminLayout>
      <div className="container mx-auto p-4">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold">{t("WhatsApp Broadcasts")}</h1>
            <p className="text-muted-foreground">{t("Manage and send messages to members via WhatsApp")}</p>
          </div>
          {!isCreating && !isEditing && (
            <Button onClick={handleCreateNew}>
              <Plus className="w-4 h-4 mr-2" /> {t("New Broadcast")}
            </Button>
          )}
        </div>

        {/* Main content */}
        <div className="grid grid-cols-1 gap-6">
          {(isCreating || isEditing) ? (
            <Card>
              <CardHeader>
                <CardTitle>{isEditing ? "Edit Broadcast" : "Create New Broadcast"}</CardTitle>
                <CardDescription>
                  {isEditing 
                    ? "Update your broadcast message and settings" 
                    : "Compose a new message to send to your members"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {renderBroadcastForm()}
              </CardContent>
            </Card>
          ) : (
            <ScrollArea className="h-[calc(100vh-200px)]">
              {renderBroadcastList()}
            </ScrollArea>
          )}
        </div>

        {/* Delete confirmation dialog */}
        <AlertDialog open={isDeleting} onOpenChange={setIsDeleting}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the broadcast
                "{selectedBroadcast?.title}".
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={confirmDelete}
                className="bg-destructive text-destructive-foreground"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Send confirmation dialog */}
        <AlertDialog open={isSending} onOpenChange={setIsSending}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Send this broadcast?</AlertDialogTitle>
              <AlertDialogDescription>
                You are about to send "{selectedBroadcast?.title}" to {selectedBroadcast?.totalRecipients} recipients. 
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={confirmSend}
                className="bg-primary text-primary-foreground"
              >
                Send Now
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AdminLayout>
  );
}