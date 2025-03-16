import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { User } from "@shared/schema";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, UserCheck, UserX, Ban, Loader2, Eye } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminUsers() {
  const { toast } = useToast();
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [viewLimit, setViewLimit] = useState<string>("");

  const { data: users, isLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
  });

  const updateUserStatus = useMutation({
    mutationFn: async ({ userId, action }: { userId: number; action: string }) => {
      const res = await apiRequest("POST", `/api/admin/users/${userId}/${action}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({
        title: "Success",
        description: "User status updated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateViewLimit = useMutation({
    mutationFn: async ({ userId, limit }: { userId: number; limit: number }) => {
      console.log('Making POST request to update view limit:', {
        endpoint: `/api/admin/users/${userId}/view-limit`,
        payload: { limit }
      });

      // Add headers and properly structure the request body
      const res = await fetch(`/api/admin/users/${userId}/view-limit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ limit }),
        credentials: 'include'
      });

      if (!res.ok) {
        const error = await res.json();
        console.error('Server response error:', {
          status: res.status,
          statusText: res.statusText,
          error
        });
        throw new Error(error.error || 'Failed to update view limit');
      }

      const data = await res.json();
      console.log('Server response success:', data);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      setSelectedUser(null);
      setViewLimit("");
      toast({
        title: "Success",
        description: "Profile view limit updated successfully",
      });
    },
    onError: (error: Error) => {
      console.error('Mutation error:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleViewLimitSubmit = () => {
    if (!selectedUser || !viewLimit) return;

    const limit = parseInt(viewLimit);
    if (isNaN(limit) || limit < 0) {
      toast({
        title: "Error",
        description: "Please enter a valid number",
        variant: "destructive",
      });
      return;
    }

    console.log('Submitting view limit update:', { userId: selectedUser.id, limit });
    updateViewLimit.mutate({ userId: selectedUser.id, limit });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container py-6">
      <div className="flex items-center gap-2 mb-6">
        <Shield className="h-5 w-5" />
        <h1 className="text-2xl font-bold">User Management</h1>
      </div>

      <Card className="p-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Username</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>View Limit</TableHead>
              <TableHead>Created At</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users?.map((user) => (
              <TableRow key={user.id}>
                <TableCell>{user.username}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                    {user.role}
                  </Badge>
                </TableCell>
                <TableCell>
                  {user.isBlocked ? (
                    <Badge variant="destructive">Blocked</Badge>
                  ) : user.isApproved ? (
                    <Badge variant="default">Approved</Badge>
                  ) : (
                    <Badge variant="secondary">Pending</Badge>
                  )}
                </TableCell>
                <TableCell>
                  {user.profileViewLimit ?? 'Global'}
                </TableCell>
                <TableCell>
                  {user.createdAt ? format(new Date(user.createdAt), "MMM d, yyyy") : 'N/A'}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedUser(user);
                            setViewLimit(user.profileViewLimit?.toString() ?? "");
                          }}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Set Limit
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Set Profile View Limit</DialogTitle>
                          <DialogDescription>
                            Set a custom profile view limit for {user.username}. Leave empty to use global limit.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="py-4">
                          <Label htmlFor="viewLimit">Profile View Limit</Label>
                          <Input
                            id="viewLimit"
                            type="number"
                            min="0"
                            value={viewLimit}
                            onChange={(e) => setViewLimit(e.target.value)}
                            placeholder="Enter limit (or leave empty for global)"
                          />
                        </div>
                        <DialogFooter>
                          <Button
                            variant="outline"
                            onClick={() => {
                              setSelectedUser(null);
                              setViewLimit("");
                            }}
                          >
                            Cancel
                          </Button>
                          <Button
                            onClick={handleViewLimitSubmit}
                            disabled={updateViewLimit.isPending}
                          >
                            {updateViewLimit.isPending && (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            )}
                            Save
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                    {!user.isApproved && !user.isBlocked && (
                      <>
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() =>
                            updateUserStatus.mutate({ userId: user.id, action: "approve" })
                          }
                          disabled={updateUserStatus.isPending}
                        >
                          <UserCheck className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() =>
                            updateUserStatus.mutate({ userId: user.id, action: "reject" })
                          }
                          disabled={updateUserStatus.isPending}
                        >
                          <UserX className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </>
                    )}
                    {!user.isBlocked && (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() =>
                          updateUserStatus.mutate({ userId: user.id, action: "block" })
                        }
                        disabled={updateUserStatus.isPending}
                      >
                        <Ban className="h-4 w-4 mr-1" />
                        Block
                      </Button>
                    )}
                    {user.isBlocked && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          updateUserStatus.mutate({ userId: user.id, action: "unblock" })
                        }
                        disabled={updateUserStatus.isPending}
                      >
                        <UserCheck className="h-4 w-4 mr-1" />
                        Unblock
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}