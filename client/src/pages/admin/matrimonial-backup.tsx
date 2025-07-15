import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Download, 
  FileText, 
  Trash2, 
  RefreshCw,
  Database,
  Calendar,
  Users,
  Heart,
  AlertTriangle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";

interface BackupFile {
  filename: string;
  size: number;
  created: string;
  type: string;
}

export default function MatrimonialBackup() {
  const [isCreating, setIsCreating] = useState(false);
  const { toast } = useToast();

  const { data: backups = [], isLoading } = useQuery({
    queryKey: ['/api/admin/backup/list'],
    queryFn: () => apiRequest('/api/admin/backup/list'),
  });

  const createBackupMutation = useMutation({
    mutationFn: () => apiRequest('/api/admin/backup/create', { 
      method: 'POST',
      body: JSON.stringify({ type: 'matrimonial' })
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/backup/list'] });
      toast({
        title: "Success",
        description: "Matrimonial backup created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create backup",
        variant: "destructive",
      });
    },
  });

  const deleteBackupMutation = useMutation({
    mutationFn: (filename: string) => apiRequest(`/api/admin/backup/delete/${filename}`, {
      method: 'DELETE'
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/backup/list'] });
      toast({
        title: "Success",
        description: "Backup deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete backup",
        variant: "destructive",
      });
    },
  });

  const handleCreateBackup = async () => {
    setIsCreating(true);
    try {
      await createBackupMutation.mutateAsync();
    } finally {
      setIsCreating(false);
    }
  };

  const handleDownload = (filename: string) => {
    const url = `/api/admin/backup/download/${filename}`;
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const matrimonialBackups = backups.filter((backup: BackupFile) => 
    backup.filename.includes('matrimonial')
  );

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2 flex items-center gap-2">
          <Heart className="h-6 w-6 text-pink-600" />
          Matrimonial Data Backup
        </h1>
        <p className="text-gray-600">
          Create and manage backups of matrimonial profile data, including user profiles, 
          payment records, and profile views.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" />
              Profile Data
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-2">
              Complete matrimonial profiles with personal details, family information, 
              and preferences.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="h-5 w-5 text-green-600" />
              Payment Records
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-2">
              Payment verification data and transaction records for profile activations.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Database className="h-5 w-5 text-purple-600" />
              Profile Views
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-2">
              Track profile interactions and view analytics for better matchmaking insights.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Create New Backup
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert className="mb-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              This will create a comprehensive backup of all matrimonial data including 
              profiles, payments, and view statistics in Excel format.
            </AlertDescription>
          </Alert>
          
          <Button 
            onClick={handleCreateBackup}
            disabled={isCreating || createBackupMutation.isPending}
            className="w-full sm:w-auto"
          >
            {isCreating || createBackupMutation.isPending ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Creating Backup...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Create Matrimonial Backup
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Available Backups
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin" />
              <span className="ml-2">Loading backups...</span>
            </div>
          ) : matrimonialBackups.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No matrimonial backups found</p>
              <p className="text-sm">Create your first backup to get started</p>
            </div>
          ) : (
            <div className="space-y-4">
              {matrimonialBackups.map((backup: BackupFile) => (
                <div key={backup.filename} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex-shrink-0">
                        <FileText className="h-8 w-8 text-green-600" />
                      </div>
                      <div>
                        <h3 className="font-medium">{backup.filename}</h3>
                        <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {format(new Date(backup.created), 'PPP')}
                          </span>
                          <span>{formatFileSize(backup.size)}</span>
                          <Badge variant="secondary" className="text-xs">
                            Matrimonial
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownload(backup.filename)}
                      >
                        <Download className="h-4 w-4 mr-1" />
                        Download
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteBackupMutation.mutate(backup.filename)}
                        disabled={deleteBackupMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}