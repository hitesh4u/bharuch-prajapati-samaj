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
  Heart,
  Trash2,
  Search,
  X,
  Filter,
  Key,
  Trophy
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem
} from "@/components/ui/dropdown-menu";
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
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import PasswordResetDialog from "@/components/admin/password-reset-dialog";

export default function AdminUsers() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [passwordResetDialog, setPasswordResetDialog] = useState<{
    isOpen: boolean;
    userId: number;
    username: string;
  }>({
    isOpen: false,
    userId: 0,
    username: "",
  });

  const { data: users, isLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
  });

  const updateUserStatus = useMutation({
    mutationFn: async ({ userId, action }: { userId: number; action: string }) => {
      const res = await apiRequest("POST", `/api/admin/users/${userId}/${action}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ["/api/admin/users"]
      });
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
  
  const deleteUser = useMutation({
    mutationFn: async (userId: number) => {
      const res = await apiRequest("POST", `/api/admin/users/${userId}/delete`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ["/api/admin/users"] 
      });
      toast({
        title: "Success",
        description: "User deleted successfully",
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
      role 
    }: { 
      userId: number; 
      role: string;
    }) => {
      const res = await apiRequest("POST", `/api/admin/users/${userId}/role/set`, { role });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ["/api/admin/users"] 
      });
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

  // Apply filters to users
  useEffect(() => {
    if (!users) return;
    
    let result = [...users];
    
    // Apply search term filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      result = result.filter(user => 
        user.username?.toLowerCase().includes(searchLower) || 
        user.email?.toLowerCase().includes(searchLower)
      );
    }
    
    // Apply role filter
    if (roleFilter.length > 0) {
      result = result.filter(user => roleFilter.includes(user.role));
    }
    
    // Apply status filter
    if (statusFilter.length > 0) {
      result = result.filter(user => {
        if (user.isBlocked && statusFilter.includes('blocked')) return true;
        if (user.isApproved && !user.isBlocked && statusFilter.includes('approved')) return true;
        if (!user.isApproved && !user.isBlocked && statusFilter.includes('pending')) return true;
        return false;
      });
    }
    
    setFilteredUsers(result);
  }, [users, searchTerm, roleFilter, statusFilter]);

  // Handle role filter toggle
  const toggleRoleFilter = (role: string) => {
    setRoleFilter(prev => 
      prev.includes(role)
        ? prev.filter(r => r !== role)
        : [...prev, role]
    );
  };
  
  // Handle status filter toggle
  const toggleStatusFilter = (status: string) => {
    setStatusFilter(prev => 
      prev.includes(status)
        ? prev.filter(s => s !== status)
        : [...prev, status]
    );
  };
  
  // Clear all filters
  const clearFilters = () => {
    setSearchTerm("");
    setRoleFilter([]);
    setStatusFilter([]);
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
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          <h1 className="text-2xl font-bold">User Management</h1>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="relative w-64">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search users..."
              className="pl-8"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <Button
                variant="ghost"
                className="absolute right-0 top-0 h-full px-3"
                onClick={() => setSearchTerm("")}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-1">
                <Filter className="h-4 w-4" />
                Filter
                {(roleFilter.length > 0 || statusFilter.length > 0) && (
                  <Badge className="ml-1 h-5 w-5 p-0 flex items-center justify-center">
                    {roleFilter.length + statusFilter.length}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem disabled className="font-semibold">
                Role
              </DropdownMenuItem>
              <DropdownMenuCheckboxItem
                checked={roleFilter.includes(UserRoles.ADMIN)}
                onCheckedChange={() => toggleRoleFilter(UserRoles.ADMIN)}
              >
                Admin
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={roleFilter.includes(UserRoles.MATRIMONIAL)}
                onCheckedChange={() => toggleRoleFilter(UserRoles.MATRIMONIAL)}
              >
                Matrimonial
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={roleFilter.includes(UserRoles.CRICKET_ADMIN)}
                onCheckedChange={() => toggleRoleFilter(UserRoles.CRICKET_ADMIN)}
              >
                Cricket Admin
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={roleFilter.includes(UserRoles.USER)}
                onCheckedChange={() => toggleRoleFilter(UserRoles.USER)}
              >
                User
              </DropdownMenuCheckboxItem>
              
              <DropdownMenuSeparator />
              
              <DropdownMenuItem disabled className="font-semibold">
                Status
              </DropdownMenuItem>
              <DropdownMenuCheckboxItem
                checked={statusFilter.includes('approved')}
                onCheckedChange={() => toggleStatusFilter('approved')}
              >
                Approved
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={statusFilter.includes('pending')}
                onCheckedChange={() => toggleStatusFilter('pending')}
              >
                Pending
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={statusFilter.includes('blocked')}
                onCheckedChange={() => toggleStatusFilter('blocked')}
              >
                Blocked
              </DropdownMenuCheckboxItem>
              
              <DropdownMenuSeparator />
              
              <DropdownMenuItem 
                onClick={clearFilters}
                className="justify-center font-medium"
              >
                Clear Filters
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Card className="p-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Username</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created At</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>{user.username}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      <Badge 
                        variant={
                          user.role === UserRoles.ADMIN ? "default" : 
                          user.role === UserRoles.MATRIMONIAL ? "outline" : 
                          user.role === UserRoles.CRICKET_ADMIN ? "outline" :
                          "secondary"
                        }
                        className={user.role === UserRoles.CRICKET_ADMIN ? "border-orange-500 text-orange-600" : ""}
                      >
                        {user.role === UserRoles.CRICKET_ADMIN ? "cricketadmin" : user.role}
                      </Badge>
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
                                updateUserRole.mutate({ 
                                  userId: user.id, 
                                  role: UserRoles.ADMIN
                                });
                              }}
                            >
                              <Shield className={`h-4 w-4 mr-2 ${user.role === UserRoles.ADMIN ? 'text-primary' : 'text-muted-foreground'}`} />
                              Admin Role
                            </DropdownMenuItem>
                            
                            {/* Matrimonial role toggle */}
                            <DropdownMenuItem 
                              onClick={() => {
                                updateUserRole.mutate({ 
                                  userId: user.id, 
                                  role: UserRoles.MATRIMONIAL
                                });
                              }}
                            >
                              <Heart className={`h-4 w-4 mr-2 ${user.role === UserRoles.MATRIMONIAL ? 'text-primary' : 'text-muted-foreground'}`} />
                              Matrimonial Role
                            </DropdownMenuItem>
                            
                            {/* Cricket Admin role toggle */}
                            <DropdownMenuItem 
                              onClick={() => {
                                updateUserRole.mutate({ 
                                  userId: user.id, 
                                  role: UserRoles.CRICKET_ADMIN
                                });
                              }}
                            >
                              <Trophy className={`h-4 w-4 mr-2 ${user.role === UserRoles.CRICKET_ADMIN ? 'text-primary' : 'text-muted-foreground'}`} />
                              Cricket Admin Role
                            </DropdownMenuItem>
                            
                            {/* User role toggle */}
                            <DropdownMenuItem 
                              onClick={() => {
                                updateUserRole.mutate({ 
                                  userId: user.id, 
                                  role: UserRoles.USER
                                });
                              }}
                            >
                              <UserIcon className={`h-4 w-4 mr-2 ${user.role === UserRoles.USER ? 'text-primary' : 'text-muted-foreground'}`} />
                              Basic User Role
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                      
                      {/* Password reset button */}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setPasswordResetDialog({
                          isOpen: true,
                          userId: user.id,
                          username: user.username || user.email,
                        })}
                        className="bg-orange-50 border-orange-200 text-orange-600 hover:bg-orange-100 hover:text-orange-700"
                      >
                        <Key className="h-4 w-4 mr-1" />
                        Reset Password
                      </Button>
                      
                      {/* Delete user button */}
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            size="sm"
                            variant="outline"
                            className="bg-red-50 border-red-200 text-red-600 hover:bg-red-100 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4 mr-1" />
                            Delete
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete User</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete {user.username}? This action cannot be undone and will remove all user data from the system.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => deleteUser.mutate(user.id)}
                              className="bg-red-600 hover:bg-red-700"
                              disabled={deleteUser.isPending}
                            >
                              {deleteUser.isPending ? (
                                <>
                                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                  Deleting...
                                </>
                              ) : (
                                'Delete User'
                              )}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  <div className="flex flex-col items-center justify-center text-muted-foreground">
                    <UserX className="h-8 w-8 mb-2" />
                    <p>No users found</p>
                    {(searchTerm || roleFilter.length > 0 || statusFilter.length > 0) && (
                      <Button 
                        variant="link" 
                        onClick={clearFilters}
                        className="mt-2"
                      >
                        Clear all filters
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Password Reset Dialog */}
      <PasswordResetDialog
        isOpen={passwordResetDialog.isOpen}
        onOpenChange={(open) => setPasswordResetDialog(prev => ({ ...prev, isOpen: open }))}
        userId={passwordResetDialog.userId}
        username={passwordResetDialog.username}
      />
    </div>
  );
}