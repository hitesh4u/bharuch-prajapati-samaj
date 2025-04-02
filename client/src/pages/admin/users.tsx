import { useQuery, useMutation } from "@tanstack/react-query";
import { User, UserRoles } from "@shared/schema";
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
import { 
  Shield, 
  UserCheck, 
  UserX, 
  Ban, 
  Loader2, 
  User as UserIcon,
  Heart
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import ProfileViewLimits from "@/components/admin/profile-view-limits";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

export default function AdminUsers() {
  const { toast } = useToast();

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
  
  const updateUserRole = useMutation({
    mutationFn: async ({ 
      userId, 
      role, 
      action 
    }: { 
      userId: number; 
      role: string;
      action: 'add' | 'remove'; 
    }) => {
      const res = await apiRequest("POST", `/api/admin/users/${userId}/role/${action}`, { role });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({
        title: "Success",
        description: "User role updated successfully",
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
                  <div className="flex flex-wrap gap-1">
                    {user.roles && JSON.parse(user.roles as string).map((role: string) => (
                      <Badge key={role} variant={role === UserRoles.ADMIN ? "default" : role === UserRoles.MATRIMONIAL ? "outline" : "secondary"}>
                        {role}
                      </Badge>
                    ))}
                  </div>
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
                  <ProfileViewLimits 
                    userId={user.id} 
                    currentLimit={user.profileViewLimit ?? undefined}
                  />
                </TableCell>
                <TableCell>
                  {user.createdAt ? format(new Date(user.createdAt), "MMM d, yyyy") : 'N/A'}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {/* Status management buttons */}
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
                    
                    {/* Block/Unblock buttons */}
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
                    
                    {/* Role management dropdown */}
                    {user.isApproved && !user.isBlocked && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button size="sm" variant="outline">
                            <Shield className="h-4 w-4 mr-1" />
                            Roles
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {/* Admin role toggle */}
                          <DropdownMenuItem 
                            onClick={() => {
                              const userRoles = JSON.parse(user.roles as string);
                              const hasRole = userRoles.includes(UserRoles.ADMIN);
                              updateUserRole.mutate({ 
                                userId: user.id, 
                                role: UserRoles.ADMIN, 
                                action: hasRole ? 'remove' : 'add' 
                              });
                            }}
                          >
                            <Shield className={`h-4 w-4 mr-2 ${JSON.parse(user.roles as string).includes(UserRoles.ADMIN) ? 'text-primary' : 'text-muted-foreground'}`} />
                            Admin Role
                          </DropdownMenuItem>
                          
                          {/* Matrimonial role toggle */}
                          <DropdownMenuItem 
                            onClick={() => {
                              const userRoles = JSON.parse(user.roles as string);
                              const hasRole = userRoles.includes(UserRoles.MATRIMONIAL);
                              updateUserRole.mutate({ 
                                userId: user.id, 
                                role: UserRoles.MATRIMONIAL, 
                                action: hasRole ? 'remove' : 'add' 
                              });
                            }}
                          >
                            <Heart className={`h-4 w-4 mr-2 ${JSON.parse(user.roles as string).includes(UserRoles.MATRIMONIAL) ? 'text-primary' : 'text-muted-foreground'}`} />
                            Matrimonial Role
                          </DropdownMenuItem>
                          
                          {/* User role toggle */}
                          <DropdownMenuItem 
                            onClick={() => {
                              const userRoles = JSON.parse(user.roles as string);
                              const hasRole = userRoles.includes(UserRoles.USER);
                              updateUserRole.mutate({ 
                                userId: user.id, 
                                role: UserRoles.USER, 
                                action: hasRole ? 'remove' : 'add' 
                              });
                            }}
                          >
                            <UserIcon className={`h-4 w-4 mr-2 ${JSON.parse(user.roles as string).includes(UserRoles.USER) ? 'text-primary' : 'text-muted-foreground'}`} />
                            Basic User Role
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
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