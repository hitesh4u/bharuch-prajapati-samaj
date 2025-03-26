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
      <div className="bg-muted/20 p-8 rounded-lg text-center border border-muted">
        <div className="mx-auto w-16 h-16 rounded-full bg-muted/30 flex items-center justify-center mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground">
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.3-4.3"></path>
          </svg>
        </div>
        <h3 className="text-xl font-semibold">{t("members.search.noResults")}</h3>
        <p className="text-muted-foreground mt-2 max-w-md mx-auto">
          {t("members.search.tryAdjusting")}
        </p>
        <Button 
          variant="outline"
          className="mt-4"
          onClick={() => window.location.reload()}
        >
          {t("members.search.reset")}
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="rounded-md border mb-4 overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="font-semibold">{t("name")}</TableHead>
              <TableHead className="font-semibold">{t("village")}</TableHead>
              <TableHead className="font-semibold">{t("occupation")}</TableHead>
              <TableHead className="font-semibold">{t("number")}</TableHead>
              <TableHead className="font-semibold">{t("pincode")}</TableHead>
              <TableHead className="text-right font-semibold">{t("actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((member) => (
              <TableRow 
                key={member.id}
                className="hover:bg-muted/30 transition-colors cursor-pointer"
                onClick={() => setSelectedMember(member)}
              >
                <TableCell className="font-medium">{member.name}</TableCell>
                <TableCell>{member.village}</TableCell>
                <TableCell>{member.jobBusiness || t("notProvided")}</TableCell>
                <TableCell>{member.mobileNumber || t("notProvided")}</TableCell>
                <TableCell>{member.pincode || t("notProvided")}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="hover:bg-primary/10"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedMember(member);
                      }}
                    >
                      {t("view")}
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="hover:bg-primary/10"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedMember(member);
                        setEditMode(true);
                      }}
                    >
                      {t("edit")}
                    </Button>
                  </div>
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
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0">
            <div className="bg-primary/5 p-6 border-b">
              <DialogHeader>
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary text-2xl font-bold">
                    {selectedMember.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <DialogTitle className="text-3xl font-bold">{selectedMember.name}</DialogTitle>
                    <DialogDescription className="text-base mt-1">
                      <span className="inline-flex items-center">
                        <span className="h-2 w-2 rounded-full bg-green-400 mr-2"></span>
                        {selectedMember.village}, {selectedMember.district}
                      </span>
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              {/* View/Edit Mode Toggle */}
              <div className="flex justify-end mt-4">
                {!editMode ? (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleEdit}
                    className="hover:bg-primary/10"
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    {t("edit")}
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={handleCancelEdit}
                    >
                      <X className="h-4 w-4 mr-2" />
                      {t("cancel")}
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
                      {t("save")}
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div className="p-6">
              <div className="bg-muted/30 p-4 rounded-lg mb-6 border border-muted">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-primary/10 rounded-full text-primary mt-0.5">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"></circle>
                      <line x1="12" y1="16" x2="12" y2="12"></line>
                      <line x1="12" y1="8" x2="12.01" y2="8"></line>
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium">{t("members.memberDetails.infoTitle")}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{t("members.memberDetails.infoDescription")}</p>
                    {!editMode && (
                      <Button 
                        variant="link" 
                        size="sm" 
                        className="px-0 text-primary font-medium" 
                        onClick={handleEdit}
                      >
                        {t("members.memberDetails.editInfo")}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-4">
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <Label htmlFor="name" className="text-sm text-muted-foreground">{t("name")}</Label>
                    {!editMode ? (
                      <p className="text-lg font-medium">{selectedMember.name}</p>
                    ) : (
                      <Input 
                        id="name"
                        name="name"
                        value={editData.name || ''}
                        onChange={handleChange}
                        className="mt-1 h-10"
                      />
                    )}
                  </div>
                  
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <Label htmlFor="dateOfBirth" className="text-sm text-muted-foreground">{t("dateOfBirth")}</Label>
                    {!editMode ? (
                      <p className="text-lg font-medium">
                        {selectedMember.dateOfBirth 
                          ? new Date(selectedMember.dateOfBirth).toLocaleDateString() 
                          : t("notProvided")}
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
                        className="mt-1 h-10"
                      />
                    )}
                  </div>
                  
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <Label htmlFor="educationDetail" className="text-sm text-muted-foreground">{t("education")}</Label>
                    {!editMode ? (
                      <p className="text-lg font-medium">
                        {selectedMember.educationDetail || t("notProvided")}
                      </p>
                    ) : (
                      <Input 
                        id="educationDetail"
                        name="educationDetail"
                        value={editData.educationDetail || ''}
                        onChange={handleChange}
                        className="mt-1 h-10"
                      />
                    )}
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <Label htmlFor="jobBusiness" className="text-sm text-muted-foreground">{t("occupation")}</Label>
                    {!editMode ? (
                      <p className="text-lg font-medium">
                        {selectedMember.jobBusiness || t("notProvided")}
                      </p>
                    ) : (
                      <Input 
                        id="jobBusiness"
                        name="jobBusiness"
                        value={editData.jobBusiness || ''}
                        onChange={handleChange}
                        className="mt-1 h-10"
                      />
                    )}
                  </div>
                  
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <Label htmlFor="bloodGroup" className="text-sm text-muted-foreground">{t("bloodGroup")}</Label>
                    {!editMode ? (
                      <p className="text-lg font-medium">
                        {selectedMember.bloodGroup || t("notProvided")}
                      </p>
                    ) : (
                      <Input 
                        id="bloodGroup"
                        name="bloodGroup"
                        value={editData.bloodGroup || ''}
                        onChange={handleChange}
                        className="mt-1 h-10"
                      />
                    )}
                  </div>
                  
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <Label htmlFor="mobileNumber" className="text-sm text-muted-foreground">{t("number")}</Label>
                    {!editMode ? (
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-lg font-medium">
                          {selectedMember.mobileNumber || t("notProvided")}
                        </p>
                        {selectedMember.mobileNumber && (
                          <a 
                            href={`tel:${selectedMember.mobileNumber}`} 
                            className="text-primary hover:text-primary/80 rounded-full bg-primary/10 p-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <svg 
                              xmlns="http://www.w3.org/2000/svg" 
                              width="16" 
                              height="16" 
                              viewBox="0 0 24 24" 
                              fill="none" 
                              stroke="currentColor" 
                              strokeWidth="2" 
                              strokeLinecap="round" 
                              strokeLinejoin="round"
                            >
                              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                            </svg>
                          </a>
                        )}
                      </div>
                    ) : (
                      <Input 
                        id="mobileNumber"
                        name="mobileNumber"
                        value={editData.mobileNumber || ''}
                        onChange={handleChange}
                        className="mt-1 h-10"
                      />
                    )}
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <Label htmlFor="address" className="text-sm text-muted-foreground">{t("address")}</Label>
                    {!editMode ? (
                      <p className="text-lg font-medium">{selectedMember.address}</p>
                    ) : (
                      <Input 
                        id="address"
                        name="address"
                        value={editData.address || ''}
                        onChange={handleChange}
                        className="mt-1 h-10"
                      />
                    )}
                  </div>
                  
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <Label htmlFor="village" className="text-sm text-muted-foreground">{t("village")}</Label>
                    {!editMode ? (
                      <p className="text-lg font-medium">{selectedMember.village}</p>
                    ) : (
                      <Input 
                        id="village"
                        name="village"
                        value={editData.village || ''}
                        onChange={handleChange}
                        className="mt-1 h-10"
                      />
                    )}
                  </div>
                  
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <Label htmlFor="pincode" className="text-sm text-muted-foreground">{t("pincode")}</Label>
                    {!editMode ? (
                      <p className="text-lg font-medium">
                        {selectedMember.pincode || t("notProvided")}
                      </p>
                    ) : (
                      <Input 
                        id="pincode"
                        name="pincode"
                        value={editData.pincode || ''}
                        onChange={handleChange}
                        className="mt-1 h-10"
                      />
                    )}
                  </div>
                  
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <Label htmlFor="taluka" className="text-sm text-muted-foreground">{t("taluka")}</Label>
                    {!editMode ? (
                      <p className="text-lg font-medium">{selectedMember.taluka}</p>
                    ) : (
                      <Input 
                        id="taluka"
                        name="taluka"
                        value={editData.taluka || ''}
                        onChange={handleChange}
                        className="mt-1 h-10"
                      />
                    )}
                  </div>
                  
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <Label htmlFor="email" className="text-sm text-muted-foreground">{t("email")}</Label>
                    {!editMode ? (
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-lg font-medium">
                          {selectedMember.email || t("notProvided")}
                        </p>
                        {selectedMember.email && (
                          <a 
                            href={`mailto:${selectedMember.email}`} 
                            className="text-primary hover:text-primary/80 rounded-full bg-primary/10 p-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <svg 
                              xmlns="http://www.w3.org/2000/svg" 
                              width="16" 
                              height="16" 
                              viewBox="0 0 24 24" 
                              fill="none" 
                              stroke="currentColor" 
                              strokeWidth="2" 
                              strokeLinecap="round" 
                              strokeLinejoin="round"
                            >
                              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                              <polyline points="22,6 12,13 2,6"></polyline>
                            </svg>
                          </a>
                        )}
                      </div>
                    ) : (
                      <Input 
                        id="email"
                        name="email"
                        type="email"
                        value={editData.email || ''}
                        onChange={handleChange}
                        className="mt-1 h-10"
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}