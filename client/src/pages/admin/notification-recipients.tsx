import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AdminLayout from '@/components/admin/admin-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { AlertCircle, Trash, Phone } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

// Form validation schema
const formSchema = z.object({
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  phone: z.string()
    .min(10, { message: "Phone number must be at least 10 digits" })
    .max(15, { message: "Phone number must not exceed 15 digits" })
    .regex(/^[0-9+\-\s]+$/, { message: "Invalid phone number format" }),
  notificationType: z.string().default("matrimonial"),
  isActive: z.boolean().default(true),
});

type FormValues = z.infer<typeof formSchema>;

export default function NotificationRecipientsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [recipientToDelete, setRecipientToDelete] = useState<{ id: number, name: string } | null>(null);

  // Fetch all notification recipients
  const { data: recipients = [], isLoading } = useQuery({
    queryKey: ['/api/admin/notification-recipients'],
    enabled: true
  });

  // Create new recipient mutation
  const createMutation = useMutation({
    mutationFn: (data: FormValues) => 
      apiRequest('/api/admin/notification-recipients', { 
        method: 'POST', 
        data 
      } as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/notification-recipients'] });
      toast({
        title: "Recipient Added",
        description: "Notification recipient has been added successfully."
      });
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error Adding Recipient",
        description: error.message || "There was an error adding the recipient.",
        variant: "destructive"
      });
    }
  });

  // Update recipient status mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: number, isActive: boolean }) => 
      apiRequest(`/api/admin/notification-recipients/${id}`, { 
        method: 'PATCH', 
        data: { isActive } 
      } as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/notification-recipients'] });
      toast({
        title: "Recipient Updated",
        description: "Notification recipient status has been updated."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error Updating Recipient",
        description: error.message || "There was an error updating the recipient.",
        variant: "destructive"
      });
    }
  });

  // Delete recipient mutation
  const deleteMutation = useMutation({
    mutationFn: (id: number) => 
      apiRequest(`/api/admin/notification-recipients/${id}`, { 
        method: 'DELETE' 
      } as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/notification-recipients'] });
      toast({
        title: "Recipient Deleted",
        description: "Notification recipient has been deleted."
      });
      setRecipientToDelete(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error Deleting Recipient",
        description: error.message || "There was an error deleting the recipient.",
        variant: "destructive"
      });
    }
  });

  // Form handling
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      phone: "",
      notificationType: "matrimonial",
      isActive: true
    }
  });

  function onSubmit(data: FormValues) {
    createMutation.mutate(data);
  }

  function handleStatusChange(id: number, newStatus: boolean) {
    updateMutation.mutate({ id, isActive: newStatus });
  }

  function handleDelete(id: number) {
    deleteMutation.mutate(id);
  }

  return (
    <AdminLayout>
      <div className="p-4 md:p-6">
        <h1 className="text-2xl font-bold mb-6">Notification Recipients</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Add New Recipient Form */}
          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle>Add New Recipient</CardTitle>
              <CardDescription>
                Add a new phone number to receive notifications about new matrimonial profiles
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Recipient Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Matrimonial Admin" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. 9429427319" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="isActive"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                        <div className="space-y-0.5">
                          <FormLabel>Active</FormLabel>
                          <CardDescription>
                            Whether this recipient will receive notifications
                          </CardDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  
                  <Button 
                    type="submit" 
                    className="w-full"
                    disabled={createMutation.isPending}
                  >
                    {createMutation.isPending ? "Adding..." : "Add Recipient"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
          
          {/* Recipients List */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Current Recipients</CardTitle>
              <CardDescription>
                These phone numbers will receive notifications when new matrimonial profiles are created
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <p>Loading recipients...</p>
              ) : !Array.isArray(recipients) || recipients.length === 0 ? (
                <div className="text-center p-6 flex flex-col items-center justify-center text-muted-foreground">
                  <AlertCircle className="h-12 w-12 mb-2 opacity-50" />
                  <p>No notification recipients found.</p>
                  <p className="text-sm">Add a new recipient using the form.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Phone Number</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Array.isArray(recipients) && recipients.map((recipient: any) => (
                      <TableRow key={recipient.id}>
                        <TableCell className="font-medium">{recipient.name}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Phone className="h-4 w-4" />
                            <span>{recipient.phone}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={recipient.isActive}
                              onCheckedChange={(checked) => handleStatusChange(recipient.id, checked)}
                              disabled={updateMutation.isPending}
                            />
                            <Label>{recipient.isActive ? "Active" : "Inactive"}</Label>
                          </div>
                        </TableCell>
                        <TableCell>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setRecipientToDelete({ id: recipient.id, name: recipient.name })}
                                disabled={deleteMutation.isPending}
                              >
                                <Trash className="h-4 w-4 text-destructive" />
                              </Button>
                            </AlertDialogTrigger>
                            {recipientToDelete && (
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Recipient</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete the recipient "{recipientToDelete.name}"?
                                    This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel onClick={() => setRecipientToDelete(null)}>
                                    Cancel
                                  </AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDelete(recipientToDelete.id)}>
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            )}
                          </AlertDialog>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}