import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Download, RefreshCw, Upload, AlertTriangle } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/protected-route";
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
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

interface BackupFile {
  filename: string;
  createdAt: string;
  size: number;
}

function BackupsManagement() {
  const { toast } = useToast();
  const [selectedBackup, setSelectedBackup] = useState<string | null>(null);

  const { data: backups, isLoading } = useQuery<BackupFile[]>({
    queryKey: ["/api/backups"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const createBackupMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/backups");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/backups"] });
      toast({
        title: "Success",
        description: "Manual backup created successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create backup",
        variant: "destructive",
      });
    },
  });

  const restoreBackupMutation = useMutation({
    mutationFn: async (filename: string) => {
      const res = await apiRequest("POST", `/api/backups/${filename}/restore`);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Database restored successfully",
      });
      setSelectedBackup(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to restore database",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">Database Backups</h1>
        <Card className="p-6 animate-pulse">
          <div className="space-y-4">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Database Backups</h1>
        <Button
          onClick={() => createBackupMutation.mutate()}
          disabled={createBackupMutation.isPending}
          className="bg-green-600 hover:bg-green-700"
        >
          {createBackupMutation.isPending ? (
            <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Download className="mr-2 h-4 w-4" />
          )}
          Create Backup
        </Button>
      </div>

      <Card className="p-6">
        <div className="mb-4">
          <h2 className="text-lg font-semibold mb-2">Available Backups</h2>
          <p className="text-sm text-muted-foreground">
            Automatic backups are created daily at midnight and every 6 hours. You can also create manual backups or restore from any existing backup.
          </p>
        </div>

        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-4">
            {backups?.map((backup, index) => (
              <motion.div
                key={backup.filename}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">{backup.filename}</h3>
                      <p className="text-sm text-muted-foreground">
                        Created: {new Date(backup.createdAt).toLocaleString()}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Size: {(backup.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" className="ml-4">
                          <Upload className="mr-2 h-4 w-4" />
                          Restore
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Restore Database</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to restore the database from this backup?
                            This will overwrite the current database with the data from {backup.filename}.
                            This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            className="bg-red-600 hover:bg-red-700"
                            onClick={() => restoreBackupMutation.mutate(backup.filename)}
                          >
                            <AlertTriangle className="mr-2 h-4 w-4" />
                            Yes, Restore Database
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </ScrollArea>
      </Card>
    </div>
  );
}

// Wrap the component with ProtectedRoute
export default function AdminBackups() {
  return (
    <ProtectedRoute allowSearch={false}>
      <BackupsManagement />
    </ProtectedRoute>
  );
}