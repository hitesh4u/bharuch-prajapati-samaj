import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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
  CardContent,
  CardFooter 
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Loader2, Edit, Save, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface MemberListProps {
  searchCriteria: SearchMember;
}

export default function MemberList({ searchCriteria }: MemberListProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState<Partial<Member>>({});

  const {
    data: members,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<Member[]>({
    queryKey: ["members", searchCriteria],
    queryFn: async () => {
      const response = await apiRequest(
        "POST",
        "/api/members/search", 
        searchCriteria
      );
      const data = await response.json();
      return data as Member[];
    },
    enabled: Object.keys(searchCriteria).length > 0,
  });

  const updateMutation = useMutation({
    mutationFn: async (data: { id: number; member: Partial<Member> }) => {
      const response = await apiRequest(
        "PATCH",
        `/api/members/${data.id}`,
        data.member
      );
      const memberData = await response.json();
      return memberData as Member;
    },
    onSuccess: (updatedMember) => {
      queryClient.invalidateQueries({ queryKey: ["members", searchCriteria] });
      setSelectedMember(updatedMember);
      setEditMode(false);
      toast({
        title: t("members.update.success"),
        description: t("members.update.successMessage"),
      });
    },
    onError: (error: Error) => {
      toast({
        title: t("members.update.error"),
        description: error.message || t("common.unknownError"),
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (Object.keys(searchCriteria).length > 0) {
      refetch();
    }
  }, [searchCriteria, refetch]);

  // Initialize edit data when a member is selected
  useEffect(() => {
    if (selectedMember) {
      setEditData({ ...selectedMember });
    }
  }, [selectedMember]);

  const handleEdit = () => {
    setEditMode(true);
  };

  const handleCancelEdit = () => {
    setEditMode(false);
    setEditData({ ...selectedMember });
  };

  const handleUpdate = () => {
    if (!selectedMember) return;
    
    updateMutation.mutate({
      id: selectedMember.id,
      member: editData,
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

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
        <p className="text-lg">{t("members.search.noResults")}</p>
        <p className="text-sm text-muted-foreground mt-2">
          {t("members.search.tryAdjusting")}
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
              <TableHead>{t("members.memberDetails.pincode")}</TableHead>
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
                <TableCell>{member.pincode || t("common.notProvided")}</TableCell>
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
        onOpenChange={(open) => {
          if (!open) {
            setSelectedMember(null);
            setEditMode(false);
          }
        }}
      >
        {selectedMember && (
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl">{selectedMember.name}</DialogTitle>
              <DialogDescription>
                {t("members.memberDetails.serialNumber")}: {selectedMember.serialNumber}
              </DialogDescription>
            </DialogHeader>

            {/* View/Edit Mode Toggle */}
            <div className="flex justify-end mb-4">
              {!editMode ? (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleEdit}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  {t("common.edit")}
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleCancelEdit}
                  >
                    <X className="h-4 w-4 mr-2" />
                    {t("common.cancel")}
                  </Button>
                  <Button 
                    variant="default" 
                    size="sm" 
                    onClick={handleUpdate}
                    disabled={updateMutation.isPending}
                  >
                    {updateMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4 mr-2" />
                    )}
                    {t("common.save")}
                  </Button>
                </div>
              )}
            </div>

            <Tabs defaultValue="personal" className="w-full">
              <TabsList className="grid grid-cols-2">
                <TabsTrigger value="personal">{t("members.memberDetails.personalInfo")}</TabsTrigger>
                <TabsTrigger value="contact">{t("members.memberDetails.contactInfo")}</TabsTrigger>
              </TabsList>
              
              <TabsContent value="personal" className="p-1">
                <Card>
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="name">{t("members.memberDetails.name")}</Label>
                          {!editMode ? (
                            <p className="mt-1 font-medium">{selectedMember.name}</p>
                          ) : (
                            <Input 
                              id="name"
                              name="name"
                              value={editData.name || ''}
                              onChange={handleChange}
                              className="mt-1"
                            />
                          )}
                        </div>
                        
                        <div>
                          <Label htmlFor="dateOfBirth">{t("members.memberDetails.dateOfBirth")}</Label>
                          {!editMode ? (
                            <p className="mt-1 font-medium">
                              {selectedMember.dateOfBirth 
                                ? new Date(selectedMember.dateOfBirth).toLocaleDateString() 
                                : t("common.notProvided")}
                            </p>
                          ) : (
                            <Input 
                              id="dateOfBirth"
                              name="dateOfBirth"
                              type="date"
                              value={editData.dateOfBirth 
                                ? new Date(editData.dateOfBirth).toISOString().split('T')[0]
                                : ''}
                              onChange={handleChange}
                              className="mt-1"
                            />
                          )}
                        </div>
                        
                        <div>
                          <Label htmlFor="bloodGroup">{t("members.memberDetails.bloodGroup")}</Label>
                          {!editMode ? (
                            <p className="mt-1 font-medium">
                              {selectedMember.bloodGroup || t("common.notProvided")}
                            </p>
                          ) : (
                            <Input 
                              id="bloodGroup"
                              name="bloodGroup"
                              value={editData.bloodGroup || ''}
                              onChange={handleChange}
                              className="mt-1"
                            />
                          )}
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="educationDetail">{t("members.memberDetails.education")}</Label>
                          {!editMode ? (
                            <p className="mt-1 font-medium">
                              {selectedMember.educationDetail || t("common.notProvided")}
                            </p>
                          ) : (
                            <Input 
                              id="educationDetail"
                              name="educationDetail"
                              value={editData.educationDetail || ''}
                              onChange={handleChange}
                              className="mt-1"
                            />
                          )}
                        </div>
                        
                        <div>
                          <Label htmlFor="jobBusiness">{t("members.memberDetails.occupation")}</Label>
                          {!editMode ? (
                            <p className="mt-1 font-medium">
                              {selectedMember.jobBusiness || t("common.notProvided")}
                            </p>
                          ) : (
                            <Input 
                              id="jobBusiness"
                              name="jobBusiness"
                              value={editData.jobBusiness || ''}
                              onChange={handleChange}
                              className="mt-1"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="contact" className="p-1">
                <Card>
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="mobileNumber">{t("members.memberDetails.contactNumber")}</Label>
                          {!editMode ? (
                            <p className="mt-1 font-medium">
                              {selectedMember.mobileNumber || t("common.notProvided")}
                            </p>
                          ) : (
                            <Input 
                              id="mobileNumber"
                              name="mobileNumber"
                              value={editData.mobileNumber || ''}
                              onChange={handleChange}
                              className="mt-1"
                            />
                          )}
                        </div>
                        
                        <div>
                          <Label htmlFor="email">{t("members.memberDetails.email")}</Label>
                          {!editMode ? (
                            <p className="mt-1 font-medium">
                              {selectedMember.email || t("common.notProvided")}
                            </p>
                          ) : (
                            <Input 
                              id="email"
                              name="email"
                              type="email"
                              value={editData.email || ''}
                              onChange={handleChange}
                              className="mt-1"
                            />
                          )}
                        </div>
                        
                        <div>
                          <Label htmlFor="address">{t("members.memberDetails.address")}</Label>
                          {!editMode ? (
                            <p className="mt-1 font-medium">{selectedMember.address}</p>
                          ) : (
                            <Input 
                              id="address"
                              name="address"
                              value={editData.address || ''}
                              onChange={handleChange}
                              className="mt-1"
                            />
                          )}
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="village">{t("members.memberDetails.village")}</Label>
                          {!editMode ? (
                            <p className="mt-1 font-medium">{selectedMember.village}</p>
                          ) : (
                            <Input 
                              id="village"
                              name="village"
                              value={editData.village || ''}
                              onChange={handleChange}
                              className="mt-1"
                            />
                          )}
                        </div>
                        
                        <div>
                          <Label htmlFor="taluka">{t("members.memberDetails.taluka")}</Label>
                          {!editMode ? (
                            <p className="mt-1 font-medium">{selectedMember.taluka}</p>
                          ) : (
                            <Input 
                              id="taluka"
                              name="taluka"
                              value={editData.taluka || ''}
                              onChange={handleChange}
                              className="mt-1"
                            />
                          )}
                        </div>
                        
                        <div>
                          <Label htmlFor="district">{t("members.memberDetails.district")}</Label>
                          {!editMode ? (
                            <p className="mt-1 font-medium">{selectedMember.district}</p>
                          ) : (
                            <Input 
                              id="district"
                              name="district"
                              value={editData.district || ''}
                              onChange={handleChange}
                              className="mt-1"
                            />
                          )}
                        </div>
                        
                        <div>
                          <Label htmlFor="pincode">{t("members.memberDetails.pincode")}</Label>
                          {!editMode ? (
                            <p className="mt-1 font-medium">
                              {selectedMember.pincode || t("common.notProvided")}
                            </p>
                          ) : (
                            <Input 
                              id="pincode"
                              name="pincode"
                              value={editData.pincode || ''}
                              onChange={handleChange}
                              className="mt-1"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}