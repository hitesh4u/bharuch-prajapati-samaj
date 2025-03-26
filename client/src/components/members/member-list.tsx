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
import { Badge } from "@/components/ui/badge";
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
        <Loader2 className="h-8 w-8 animate-spin text-amber-600" />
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
      <div className="rounded-md border mb-4 overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-amber-50">
            <TableRow className="hover:bg-transparent">
              <TableHead className="font-semibold text-foreground">{t("name")}</TableHead>
              <TableHead className="font-semibold text-foreground">{t("village")}</TableHead>
              <TableHead className="font-semibold text-foreground hidden md:table-cell">{t("occupation")}</TableHead>
              <TableHead className="font-semibold text-foreground">{t("number")}</TableHead>
              <TableHead className="font-semibold text-foreground hidden md:table-cell">{t("pincode")}</TableHead>
              <TableHead className="text-right font-semibold text-foreground">{t("actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((member, index) => (
              <TableRow 
                key={member.id}
                className={`hover:bg-muted/30 transition-colors cursor-pointer ${index % 2 === 0 ? 'bg-muted/5' : ''}`}
                onClick={() => setSelectedMember(member)}
              >
                <TableCell className="font-medium">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 text-sm font-semibold">
                      {member.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-medium">{member.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {member.educationDetail || t("notProvided")}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center">
                    <div className="flex flex-col">
                      <span>{member.village}</span>
                      <span className="text-xs text-muted-foreground">{member.district}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  {member.jobBusiness ? (
                    <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 font-normal">
                      {member.jobBusiness}
                    </Badge>
                  ) : (
                    <span className="text-muted-foreground text-sm">{t("notProvided")}</span>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-green-500"></div>
                    {member.mobileNumber || t("notProvided")}
                  </div>
                </TableCell>
                <TableCell className="hidden md:table-cell">{member.pincode || t("notProvided")}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedMember(member);
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground hover:text-primary">
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                      </svg>
                      <span className="sr-only">{t("view")}</span>
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedMember(member);
                        setEditMode(true);
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground hover:text-primary">
                        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"></path>
                        <path d="m15 5 4 4"></path>
                      </svg>
                      <span className="sr-only">{t("edit")}</span>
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
            <div className="bg-gradient-to-r from-amber-100 to-amber-50 p-6 border-b relative">
              <DialogHeader>
                <div className="flex items-center gap-4">
                  <div className="h-20 w-20 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 text-3xl font-bold shadow-sm border border-amber-200">
                    {selectedMember.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <Badge className="mb-2 bg-amber-100 text-amber-700 border-none hover:bg-amber-200 px-3 py-1">ID: {selectedMember.serialNumber}</Badge>
                    <DialogTitle className="text-3xl font-bold">{selectedMember.name}</DialogTitle>
                    <DialogDescription className="text-base mt-2 flex items-center gap-4">
                      <span className="inline-flex items-center bg-background/80 px-3 py-1 rounded-full">
                        <span className="h-2 w-2 rounded-full bg-green-400 mr-2"></span>
                        {selectedMember.village}, {selectedMember.district}
                      </span>
                      {selectedMember.bloodGroup && (
                        <Badge variant="outline" className="bg-red-50 text-red-500 border-red-100">
                          {selectedMember.bloodGroup}
                        </Badge>
                      )}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="absolute top-4 right-4 flex gap-2">
                {!editMode ? (
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setEditMode(true)} 
                      className="bg-background/80 hover:bg-background"
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      {t("edit")}
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setSelectedMember(null)}
                      className="bg-background/80 hover:bg-background"
                    >
                      <X className="h-4 w-4 mr-2" />
                      {t("close")}
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={handleCancelEdit}
                      className="bg-background/80 hover:bg-background"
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
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold">{t("memberDetails")}</h3>
                {!editMode && (
                  <div className="flex gap-2">
                    {selectedMember.email && (
                      <a 
                        href={`mailto:${selectedMember.email}`} 
                        className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2">
                          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                          <polyline points="22,6 12,13 2,6"></polyline>
                        </svg>
                        {t("sendEmail")}
                      </a>
                    )}
                    {selectedMember.mobileNumber && (
                      <a 
                        href={`tel:${selectedMember.mobileNumber}`} 
                        className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2">
                          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                        </svg>
                        {t("call")}
                      </a>
                    )}
                  </div>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-4">
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("name")}</div>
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
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("dateOfBirth")}</div>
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
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("education")}</div>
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
                  
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("email")}</div>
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
                
                <div className="space-y-4">
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("occupation")}</div>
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
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("bloodGroup")}</div>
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
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("number")}</div>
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
                  
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("taluka")}</div>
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
                </div>
                
                <div className="space-y-4">
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("address")}</div>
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
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("village")}</div>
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
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("pincode")}</div>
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
                  

                </div>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}