import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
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
  const { t } = useTranslation();
  const { toast } = useToast();
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const {
    data: members,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<Member[]>({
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
        <span className="ml-2">{t("members.search.loading")}</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-destructive/10 p-4 rounded-md text-destructive">
        {t("common.error")}: {error?.message || t("common.unknownError")}
      </div>
    );
  }

  if (!members || members.length === 0) {
    return (
      <div className="bg-muted p-8 rounded-md text-center">
        <p className="text-lg">{t("matrimonial.search.noResults")}</p>
        <p className="text-sm text-muted-foreground mt-2">
          {t("matrimonial.search.tryAdjusting")}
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
              <TableHead className="w-[100px]">{t("members.memberDetails.serialNumber")}</TableHead>
              <TableHead>{t("members.memberDetails.name")}</TableHead>
              <TableHead>{t("members.memberDetails.village")}</TableHead>
              <TableHead>{t("members.memberDetails.contactNumber")}</TableHead>
              <TableHead>{t("donors.search.bloodType")}</TableHead>
              <TableHead className="text-right">{t("common.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((member) => (
              <TableRow key={member.id}>
                <TableCell className="font-medium">{member.serialNumber}</TableCell>
                <TableCell>{member.name}</TableCell>
                <TableCell>{member.village}</TableCell>
                <TableCell>{member.mobileNumber || t("common.notProvided")}</TableCell>
                <TableCell>{member.bloodGroup || t("common.unknown")}</TableCell>
                <TableCell className="text-right">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setSelectedMember(member)}
                  >
                    {t("common.viewDetails")}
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
                {t("members.memberDetails.serialNumber")}: {selectedMember.serialNumber}
              </DialogDescription>
            </DialogHeader>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-semibold text-lg mb-2">{t("members.memberDetails.personalInfo")}</h3>
                  <dl className="space-y-2">
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">{t("members.memberDetails.name")}:</dt>
                      <dd>{selectedMember.name}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">{t("members.memberDetails.dateOfBirth")}:</dt>
                      <dd>{selectedMember.dateOfBirth ? new Date(selectedMember.dateOfBirth).toLocaleDateString() : t("common.notProvided")}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">{t("donors.search.bloodType")}:</dt>
                      <dd>{selectedMember.bloodGroup || t("common.notProvided")}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">{t("members.memberDetails.education")}:</dt>
                      <dd>{selectedMember.educationDetail || t("common.notProvided")}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">{t("members.memberDetails.occupation")}:</dt>
                      <dd>{selectedMember.jobBusiness || t("common.notProvided")}</dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-semibold text-lg mb-2">{t("members.memberDetails.contactInfo")}</h3>
                  <dl className="space-y-2">
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">{t("members.memberDetails.contactNumber")}:</dt>
                      <dd>{selectedMember.mobileNumber || t("common.notProvided")}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">{t("members.memberDetails.email")}:</dt>
                      <dd>{selectedMember.email || t("common.notProvided")}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">{t("members.memberDetails.address")}:</dt>
                      <dd>{selectedMember.address}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">{t("members.memberDetails.village")}:</dt>
                      <dd>{selectedMember.village}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">{t("members.memberDetails.taluka")}:</dt>
                      <dd>{selectedMember.taluka}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">{t("members.memberDetails.district")}:</dt>
                      <dd>{selectedMember.district}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium text-muted-foreground">{t("members.memberDetails.pincode")}:</dt>
                      <dd>{selectedMember.pincode || t("common.notProvided")}</dd>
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