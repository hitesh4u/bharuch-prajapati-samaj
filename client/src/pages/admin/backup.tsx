import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  Download, 
  Database, 
  Users, 
  Trash2, 
  Calendar, 
  FileSpreadsheet,
  AlertCircle,
  CheckCircle,
  Loader2
} from "lucide-react";
import { format } from "date-fns";
import { apiRequest } from "@/lib/queryClient";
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

export default function BackupPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [deletingFile, setDeletingFile] = useState<string | null>(null);

  // Fetch backup list
  const { data: backups, isLoading, error } = useQuery({
    queryKey: ["/api/admin/backup/list"],
    queryFn: async () => {
      const response = await fetch("/api/admin/backup/list");
      if (!response.ok) {
        throw new Error("Failed to fetch backups");
      }
      return response.json();
    },
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Create full backup mutation
  const createFullBackupMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("/api/admin/backup/create", {
        method: "POST",
      });
    },
    onSuccess: (data) => {
      toast({
        title: "Backup Created",
        description: `Full database backup created successfully: ${data.fileName}`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/backup/list"] });
    },
    onError: (error: any) => {
      toast({
        title: "Backup Failed",
        description: error.message || "Failed to create backup",
        variant: "destructive",
      });
    },
  });

  // Create matrimonial backup mutation
  const createMatrimonialBackupMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("/api/admin/backup/create/matrimonial", {
        method: "POST",
      });
    },
    onSuccess: (data) => {
      toast({
        title: "Backup Created",
        description: `Matrimonial backup created successfully: ${data.fileName}`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/backup/list"] });
    },
    onError: (error: any) => {
      toast({
        title: "Backup Failed",
        description: error.message || "Failed to create matrimonial backup",
        variant: "destructive",
      });
    },
  });

  // Delete backup mutation
  const deleteBackupMutation = useMutation({
    mutationFn: async (fileName: string) => {
      return await apiRequest(`/api/admin/backup/${fileName}`, {
        method: "DELETE",
      });
    },
    onSuccess: (data, fileName) => {
      toast({
        title: "Backup Deleted",
        description: `Backup ${fileName} deleted successfully`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/backup/list"] });
      setDeletingFile(null);
    },
    onError: (error: any) => {
      toast({
        title: "Delete Failed",
        description: error.message || "Failed to delete backup",
        variant: "destructive",
      });
      setDeletingFile(null);
    },
  });

  const handleDownload = (fileName: string) => {
    const downloadUrl = `/api/admin/backup/download/${fileName}`;
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = fileName;
    link.click();
    
    toast({
      title: "Download Started",
      description: `Downloading ${fileName}...`,
    });
  };

  const handleDelete = (fileName: string) => {
    setDeletingFile(fileName);
    deleteBackupMutation.mutate(fileName);
  };

  const parseFileName = (fileName: string) => {
    const parts = fileName.replace('.xlsx', '').split('_');
    const type = parts[0] === 'database' ? 'Full Database' : 'Matrimonial';
    const datePart = parts[parts.length - 2];
    const timePart = parts[parts.length - 1];
    
    if (datePart && timePart) {
      try {
        const dateStr = `${datePart} ${timePart.replace(/-/g, ':')}`;
        const date = new Date(dateStr);
        return {
          type,
          date: format(date, 'PPP p'),
          rawDate: date
        };
      } catch (error) {
        return {
          type,
          date: fileName,
          rawDate: new Date()
        };
      }
    }
    
    return {
      type,
      date: fileName,
      rawDate: new Date()
    };
  };

  const getFileSize = (fileName: string) => {
    // This would need to be implemented on the backend to return file sizes
    // For now, we'll show a placeholder
    return "~2-5 MB";
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Loading backups...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <AlertCircle className="h-8 w-8 text-destructive mr-2" />
        <span>Failed to load backups</span>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Database Backup Management</h1>
          <p className="text-muted-foreground mt-2">
            Create, manage, and download database backups
          </p>
        </div>
      </div>

      {/* Backup Creation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Full Database Backup
            </CardTitle>
            <CardDescription>
              Create a complete backup of all data including users, profiles, donors, members, and all other tables.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => createFullBackupMutation.mutate()}
              disabled={createFullBackupMutation.isPending}
              className="w-full"
            >
              {createFullBackupMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating Backup...
                </>
              ) : (
                <>
                  <Database className="h-4 w-4 mr-2" />
                  Create Full Backup
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Matrimonial Backup
            </CardTitle>
            <CardDescription>
              Create a backup specifically for matrimonial data including profiles, payments, and profile views.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => createMatrimonialBackupMutation.mutate()}
              disabled={createMatrimonialBackupMutation.isPending}
              className="w-full"
              variant="outline"
            >
              {createMatrimonialBackupMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating Backup...
                </>
              ) : (
                <>
                  <Users className="h-4 w-4 mr-2" />
                  Create Matrimonial Backup
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Backup List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            Available Backups
          </CardTitle>
          <CardDescription>
            Download or delete existing backup files
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!backups || backups.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileSpreadsheet className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No backups available</p>
              <p className="text-sm">Create your first backup using the buttons above</p>
            </div>
          ) : (
            <div className="space-y-4">
              {backups
                .map(fileName => ({ fileName, ...parseFileName(fileName) }))
                .sort((a, b) => b.rawDate.getTime() - a.rawDate.getTime())
                .map(({ fileName, type, date }) => (
                  <div key={fileName} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <FileSpreadsheet className="h-8 w-8 text-green-600" />
                      <div>
                        <h3 className="font-medium">{fileName}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Badge variant={type === 'Full Database' ? 'default' : 'secondary'}>
                            {type}
                          </Badge>
                          <span>•</span>
                          <Calendar className="h-4 w-4" />
                          <span>{date}</span>
                          <span>•</span>
                          <span>{getFileSize(fileName)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownload(fileName)}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            disabled={deletingFile === fileName}
                          >
                            {deletingFile === fileName ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Backup</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete the backup "{fileName}"? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => handleDelete(fileName)}
                              className="bg-destructive hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Backup Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            Backup Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Badge variant="outline">Format</Badge>
              <span>Excel (.xlsx)</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline">Storage</Badge>
              <span>Server Local</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline">Access</Badge>
              <span>Admin Only</span>
            </div>
          </div>
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> Backups are stored locally on the server. For production use, consider setting up automated backups to cloud storage.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}