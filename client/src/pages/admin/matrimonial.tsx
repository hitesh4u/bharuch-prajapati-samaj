import { useTranslation } from "react-i18next";
import { useQuery, useMutation } from "@tanstack/react-query";
import { MatrimonialProfile } from "@shared/schema";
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
import { UserCheck, UserX, Ban, Loader2, Shield, Eye, EyeOff } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function AdminMatrimonial() {
  const { toast } = useToast();
  const { data: profiles, isLoading } = useQuery<MatrimonialProfile[]>({
    queryKey: ["/api/matrimonial/profiles/admin/all"],
  });

  const updateProfileStatus = useMutation({
    mutationFn: async ({ profileId, action }: { profileId: number; action: 'approve' | 'reject' | 'block' | 'unblock' | 'toggleVisibility' }) => {
      let endpoint = '';
      if (action === 'toggleVisibility') {
        endpoint = `/api/matrimonial/profiles/${profileId}/visibility`;
        const res = await apiRequest("POST", endpoint, { isVisible: !profiles?.find(p => p.id === profileId)?.isVisible });
        return res.json();
      } else {
        endpoint = `/api/matrimonial/profiles/${profileId}/${action}`;
        const res = await apiRequest("POST", endpoint);
        return res.json();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matrimonial/profiles/admin/all"] });
      toast({
        title: "Success",
        description: "Profile status updated successfully",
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
        <h1 className="text-2xl font-bold">Matrimonial Profile Management</h1>
      </div>

      <Card className="p-6">
        <ScrollArea className="h-[600px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Photo</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Gender</TableHead>
                <TableHead>Age</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Visibility</TableHead>
                <TableHead>Created At</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {profiles?.map((profile) => {
                const age = profile.birthDate ? 
                  Math.floor((new Date().getTime() - new Date(profile.birthDate).getTime()) / 31557600000) : 
                  'N/A';

                return (
                  <TableRow key={profile.id}>
                    <TableCell>
                      <Avatar>
                        <AvatarImage src={profile.profilePhoto || undefined} alt={profile.name} />
                        <AvatarFallback>{profile.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                    </TableCell>
                    <TableCell>{profile.name}</TableCell>
                    <TableCell>{profile.gender}</TableCell>
                    <TableCell>{age}</TableCell>
                    <TableCell>{profile.location}</TableCell>
                    <TableCell>
                      {profile.isBlocked ? (
                        <Badge variant="destructive">Blocked</Badge>
                      ) : profile.isApproved ? (
                        <Badge variant="success">Approved</Badge>
                      ) : profile.isRejected ? (
                        <Badge variant="destructive">Rejected</Badge>
                      ) : (
                        <Badge variant="warning">Pending</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={profile.isVisible ? "default" : "secondary"}>
                        {profile.isVisible ? "Visible" : "Hidden"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {format(new Date(profile.createdAt), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {!profile.isApproved && !profile.isBlocked && !profile.isRejected && (
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() =>
                              updateProfileStatus.mutate({ profileId: profile.id, action: "approve" })
                            }
                            disabled={updateProfileStatus.isPending}
                          >
                            <UserCheck className="h-4 w-4 mr-1" />
                            Approve
                          </Button>
                        )}
                        {!profile.isApproved && !profile.isBlocked && !profile.isRejected && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() =>
                              updateProfileStatus.mutate({ profileId: profile.id, action: "reject" })
                            }
                            disabled={updateProfileStatus.isPending}
                          >
                            <UserX className="h-4 w-4 mr-1" />
                            Reject
                          </Button>
                        )}
                        {!profile.isBlocked && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() =>
                              updateProfileStatus.mutate({ profileId: profile.id, action: "block" })
                            }
                            disabled={updateProfileStatus.isPending}
                          >
                            <Ban className="h-4 w-4 mr-1" />
                            Block
                          </Button>
                        )}
                        {profile.isBlocked && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              updateProfileStatus.mutate({ profileId: profile.id, action: "unblock" })
                            }
                            disabled={updateProfileStatus.isPending}
                          >
                            <UserCheck className="h-4 w-4 mr-1" />
                            Unblock
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            updateProfileStatus.mutate({ profileId: profile.id, action: "toggleVisibility" })
                          }
                          disabled={updateProfileStatus.isPending}
                        >
                          {profile.isVisible ? (
                            <EyeOff className="h-4 w-4 mr-1" />
                          ) : (
                            <Eye className="h-4 w-4 mr-1" />
                          )}
                          {profile.isVisible ? "Hide" : "Show"}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </ScrollArea>
      </Card>
    </div>
  );
}