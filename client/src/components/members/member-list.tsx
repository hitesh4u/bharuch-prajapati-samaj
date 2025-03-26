import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { SearchMember, type Member } from "@shared/schema";
import { 
  Table, 
  TableHeader, 
  TableRow, 
  TableHead, 
  TableBody, 
  TableCell 
} from "@/components/ui/table";
import { 
  Card, 
  CardContent 
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Loader2 } from "lucide-react";

interface MemberListProps {
  searchCriteria: SearchMember;
}

export default function MemberList({ searchCriteria }: MemberListProps) {
  const { toast } = useToast();
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const {
    data: members,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["members", searchCriteria],
    queryFn: async () => {
      const response = await apiRequest({
        url: "/api/members/search",
        method: "POST",
        body: searchCriteria,
      });
      const data = await response.json();
      return data as Member[];
    },
    enabled: Object.keys(searchCriteria).length > 0,
  });

  useEffect(() => {
    if (Object.keys(searchCriteria).length > 0) {
      refetch();
    }
  }, [searchCriteria, refetch]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Loading members...</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-destructive/10 p-4 rounded-md text-destructive">
        Error loading members: {error?.message || "Unknown error"}
      </div>
    );
  }

  if (!members || members.length === 0) {
    return (
      <div className="bg-muted p-8 rounded-md text-center">
        <p className="text-lg">No members found matching your criteria.</p>
        <p className="text-sm text-muted-foreground mt-2">
          Try adjusting your search parameters or contact admin for assistance.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="rounded-md border mb-4">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[100px]">Sr. No.</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Village/Town</TableHead>
              <TableHead>Mobile</TableHead>
              <TableHead>Blood Group</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((member) => (
              <TableRow key={member.id}>
                <TableCell className="font-medium">{member.serialNumber}</TableCell>
                <TableCell>{member.name}</TableCell>
                <TableCell>{member.village}</TableCell>
                <TableCell>{member.mobileNumber || "Not provided"}</TableCell>
                <TableCell>{member.bloodGroup || "Unknown"}</TableCell>
                <TableCell className="text-right">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setSelectedMember(member)}
                  >
                    View Details
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog 
        open={selectedMember !== null} 
        onOpenChange={(open) => !open && setSelectedMember(null)}
      >
        {selectedMember && (
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle className="text-2xl">{selectedMember.name}</DialogTitle>
              <DialogDescription>
                Membership #: {selectedMember.serialNumber}
              </DialogDescription>
            </DialogHeader>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-semibold text-lg mb-2">Personal Information</h3>
                  <dl className="space-y-2">
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">Name:</dt>
                      <dd>{selectedMember.name}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">Date of Birth:</dt>
                      <dd>{selectedMember.dateOfBirth ? new Date(selectedMember.dateOfBirth).toLocaleDateString() : "Not provided"}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">Blood Group:</dt>
                      <dd>{selectedMember.bloodGroup || "Not provided"}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">Education:</dt>
                      <dd>{selectedMember.educationDetail || "Not provided"}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">Occupation:</dt>
                      <dd>{selectedMember.jobBusiness || "Not provided"}</dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-semibold text-lg mb-2">Contact Information</h3>
                  <dl className="space-y-2">
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">Mobile:</dt>
                      <dd>{selectedMember.mobileNumber || "Not provided"}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">Email:</dt>
                      <dd>{selectedMember.email || "Not provided"}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">Address:</dt>
                      <dd>{selectedMember.address}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">Village/Town:</dt>
                      <dd>{selectedMember.village}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">Taluka:</dt>
                      <dd>{selectedMember.taluka}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">District:</dt>
                      <dd>{selectedMember.district}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">Pincode:</dt>
                      <dd>{selectedMember.pincode || "Not provided"}</dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}