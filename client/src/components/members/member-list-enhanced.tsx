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
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Loader2, Edit, Save, X, Phone, Mail, MapPin, Home, Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useIsMobile } from "@/hooks/use-mobile";

interface MemberListProps {
  searchCriteria: SearchMember;
}

export default function MemberList({ searchCriteria }: MemberListProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState<Partial<Member>>({});
  const [showSensitiveData, setShowSensitiveData] = useState(false);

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
      // Auto-close the dialog after successful update
      setSelectedMember(null);
      setEditMode(false);
      // Show success message
      toast({
        title: t("members.update.success.title"),
        description: t("members.update.success.description"),
      });
    },
    onError: (error: Error) => {
      toast({
        title: t("members.update.error.title"),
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
  
  // Function to mask sensitive data
  const maskData = (data: string | null | undefined): string => {
    if (!data) return t("notProvided");
    
    // If showing sensitive data, return the original data
    if (showSensitiveData) return data;
    
    // Otherwise mask it, keeping first 2 and last 2 characters visible
    if (data.length <= 4) return data;
    
    const firstTwo = data.substring(0, 2);
    const lastTwo = data.substring(data.length - 2);
    const masked = 'X'.repeat(data.length - 4);
    
    return `${firstTwo}${masked}${lastTwo}`;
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

  // For mobile, display a card layout
  if (isMobile) {
    return (
      <div>
        <div className="grid grid-cols-1 gap-4">
          {members.map((member) => (
            <Card 
              key={member.id} 
              className="overflow-hidden border-amber-100 hover:shadow-md transition-shadow duration-200"
              onClick={() => setSelectedMember(member)}
            >
              <CardContent className="p-0">
                <div className="bg-gradient-to-r from-amber-50 to-amber-100/60 p-4 border-b">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 text-xl font-bold shadow-sm border border-amber-200">
                      {member.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-lg">{member.name}</div>
                      <div className="text-sm text-muted-foreground flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-500"></span>
                        {member.village}, {member.district}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="p-4 space-y-2">
                  {member.educationDetail && (
                    <div className="flex items-start gap-2">
                      <span className="text-muted-foreground text-sm w-24">{t("education")}:</span>
                      <span className="text-sm font-medium">{member.educationDetail}</span>
                    </div>
                  )}
                  {member.jobBusiness && (
                    <div className="flex items-start gap-2">
                      <span className="text-muted-foreground text-sm w-24">{t("occupation")}:</span>
                      <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 font-normal text-sm">
                        {member.jobBusiness}
                      </Badge>
                    </div>
                  )}
                  {/* Hide Number column as requested */}
                </div>
                <CardFooter className="flex justify-between p-4 pt-0">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="text-amber-600 hover:text-amber-700 hover:bg-amber-50 px-2 h-8"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedMember(member);
                    }}
                  >
                    {t("view")}
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="text-amber-600 hover:text-amber-700 hover:bg-amber-50 px-2 h-8"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedMember(member);
                      setEditMode(true);
                    }}
                  >
                    {t("edit")}
                  </Button>
                </CardFooter>
              </CardContent>
            </Card>
          ))}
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
            <DialogContent className="max-w-full w-[95vw] max-h-[90vh] overflow-y-auto p-0">
              <div className="bg-gradient-to-r from-amber-100 to-amber-50 p-6 border-b relative">
                <DialogHeader>
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 text-2xl font-bold shadow-sm border border-amber-200">
                      {selectedMember.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <Badge className="mb-2 bg-amber-100 text-amber-700 border-none hover:bg-amber-200 px-3 py-1">ID: {selectedMember.serialNumber}</Badge>
                      <DialogTitle className="text-2xl font-bold">{selectedMember.name}</DialogTitle>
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
              </div>

              <div className="p-4">
                {!editMode && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {selectedMember.email && (
                      <a 
                        href={`mailto:${selectedMember.email}`} 
                        className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 h-9 px-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Mail className="h-4 w-4 mr-2" />
                        {t("sendEmail")}
                      </a>
                    )}
                    {selectedMember.mobileNumber && (
                      <a 
                        href={`tel:${selectedMember.mobileNumber}`} 
                        className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 h-9 px-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Phone className="h-4 w-4 mr-2" />
                        {t("call")}
                      </a>
                    )}
                  </div>
                )}
                
                {/* Personal Details Section */}
                <div className="bg-gradient-to-r from-amber-50/70 to-amber-100/40 p-4 rounded-lg border border-amber-200 mb-4">
                  <div className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-amber-600 mr-2" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                    <h3 className="font-semibold text-amber-800">{t("personalDetails")}</h3>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 gap-4">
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
                    <div className="flex justify-between items-center">
                      <div className="font-medium text-sm mb-1 text-muted-foreground">{t("dateOfBirth")}</div>
                      {!editMode && selectedMember.dateOfBirth && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0"
                          onClick={() => setShowSensitiveData(!showSensitiveData)}
                        >
                          {showSensitiveData ? <EyeOff size={14} /> : <Eye size={14} />}
                        </Button>
                      )}
                    </div>
                    {!editMode ? (
                      <p className="text-lg font-medium">
                        {selectedMember.dateOfBirth 
                          ? maskData(new Date(selectedMember.dateOfBirth).toLocaleDateString())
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
                    <div className="flex justify-between items-center">
                      <div className="font-medium text-sm mb-1 text-muted-foreground">{t("email")}</div>
                      {!editMode && selectedMember.email && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0"
                          onClick={() => setShowSensitiveData(!showSensitiveData)}
                        >
                          {showSensitiveData ? <EyeOff size={14} /> : <Eye size={14} />}
                        </Button>
                      )}
                    </div>
                    {!editMode ? (
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-lg font-medium">
                          {selectedMember.email 
                            ? maskData(selectedMember.email)
                            : t("notProvided")}
                        </p>
                        {selectedMember.email && (
                          <a 
                            href={`mailto:${selectedMember.email}`} 
                            className="text-amber-600 hover:text-amber-700 rounded-full bg-amber-50 p-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Mail className="h-4 w-4" />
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
                  
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <div className="flex justify-between items-center">
                      <div className="font-medium text-sm mb-1 text-muted-foreground">{t("number")}</div>
                      {!editMode && selectedMember.mobileNumber && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0"
                          onClick={() => setShowSensitiveData(!showSensitiveData)}
                        >
                          {showSensitiveData ? <EyeOff size={14} /> : <Eye size={14} />}
                        </Button>
                      )}
                    </div>
                    {!editMode ? (
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-lg font-medium">
                          {selectedMember.mobileNumber 
                            ? maskData(selectedMember.mobileNumber)
                            : t("notProvided")}
                        </p>
                        {selectedMember.mobileNumber && (
                          <a 
                            href={`tel:${selectedMember.mobileNumber}`} 
                            className="text-amber-600 hover:text-amber-700 rounded-full bg-amber-50 p-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Phone className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    ) : (
                      <Input 
                        id="mobileNumber"
                        name="mobileNumber"
                        type="tel"
                        value={editData.mobileNumber || ''}
                        onChange={handleChange}
                        className="mt-1 h-10"
                      />
                    )}
                  </div>
                  
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("occupation")}</div>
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
                </div>
                
                {/* Address Section */}
                <div className="bg-gradient-to-r from-amber-50/70 to-amber-100/40 p-4 rounded-lg border border-amber-200 my-4">
                  <div className="flex items-center">
                    <MapPin className="h-5 w-5 text-amber-600 mr-2" />
                    <h3 className="font-semibold text-amber-800">{t("address")}</h3>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 gap-4 mb-6">
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("village")}</div>
                    {!editMode ? (
                      <p className="text-lg font-medium">
                        {selectedMember.village || t("notProvided")}
                      </p>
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
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("district")}</div>
                    {!editMode ? (
                      <p className="text-lg font-medium">
                        {selectedMember.district || t("notProvided")}
                      </p>
                    ) : (
                      <Input 
                        id="district"
                        name="district"
                        value={editData.district || ''}
                        onChange={handleChange}
                        className="mt-1 h-10"
                      />
                    )}
                  </div>
                </div>
                
                {!editMode ? (
                  <div className="flex justify-between">
                    <Button 
                      onClick={handleEdit}
                      className="bg-amber-600 hover:bg-amber-700 text-white"
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      {t("edit")}
                    </Button>
                    <Button 
                      variant="ghost" 
                      onClick={() => setSelectedMember(null)}
                    >
                      {t("close")}
                    </Button>
                  </div>
                ) : (
                  <div className="flex justify-between">
                    <div className="flex gap-2">
                      <Button 
                        onClick={handleUpdate}
                        className="bg-amber-600 hover:bg-amber-700 text-white"
                        disabled={updateMutation.isPending}
                      >
                        {updateMutation.isPending ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Save className="h-4 w-4 mr-2" />
                        )}
                        {t("save")}
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={handleCancelEdit}
                      >
                        <X className="h-4 w-4 mr-2" />
                        {t("cancel")}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </DialogContent>
          )}
        </Dialog>
      </div>
    );
  }

  // Desktop view: Table layout
  return (
    <div className="rounded-lg border overflow-hidden">
      <Table>
        <TableHeader className="bg-amber-50">
          <TableRow>
            <TableHead className="w-10">
              <Checkbox />
            </TableHead>
            <TableHead className="font-medium">{t("name")}</TableHead>
            <TableHead className="font-medium">{t("village")}</TableHead>
            <TableHead className="font-medium">{t("occupation")}</TableHead>
            <TableHead className="font-medium">
              <div className="flex items-center space-x-2">
                {t("phoneNumber")} 
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-1 h-7 w-7 p-0"
                  onClick={() => setShowSensitiveData(!showSensitiveData)}
                >
                  {showSensitiveData ? <EyeOff size={14} /> : <Eye size={14} />}
                </Button>
              </div>
            </TableHead>
            <TableHead className="font-medium">
              <div className="flex items-center space-x-2">
                {t("email")} 
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-1 h-7 w-7 p-0"
                  onClick={() => setShowSensitiveData(!showSensitiveData)}
                >
                  {showSensitiveData ? <EyeOff size={14} /> : <Eye size={14} />}
                </Button>
              </div>
            </TableHead>
            <TableHead className="font-medium text-right">{t("actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((member) => (
            <TableRow 
              key={member.id}
              className="hover:bg-amber-50/50 cursor-pointer"
              onClick={() => setSelectedMember(member)}
            >
              <TableCell>
                <Checkbox 
                  onClick={(e) => e.stopPropagation()}
                />
              </TableCell>
              <TableCell className="font-medium">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 text-sm font-bold">
                    {member.name.charAt(0).toUpperCase()}
                  </div>
                  <span>{member.name}</span>
                </div>
              </TableCell>
              <TableCell>{member.village}</TableCell>
              <TableCell>
                {member.jobBusiness ? (
                  <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 font-normal">
                    {member.jobBusiness}
                  </Badge>
                ) : (
                  <span className="text-muted-foreground text-sm">{t("notProvided")}</span>
                )}
              </TableCell>
              <TableCell>
                {member.mobileNumber ? (
                  <span>{maskData(member.mobileNumber)}</span>
                ) : (
                  <span className="text-muted-foreground text-sm">{t("notProvided")}</span>
                )}
              </TableCell>
              <TableCell>
                {member.email ? (
                  <span>{maskData(member.email)}</span>
                ) : (
                  <span className="text-muted-foreground text-sm">{t("notProvided")}</span>
                )}
              </TableCell>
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
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-600">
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
                    <Edit className="h-4 w-4 text-amber-600" />
                    <span className="sr-only">{t("edit")}</span>
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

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
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-amber-100 to-amber-50 -m-6 p-6 border-b mb-6">
              <DialogHeader>
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 text-2xl font-bold shadow-sm border border-amber-200">
                    {selectedMember.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <Badge className="mb-2 bg-amber-100 text-amber-700 border-none hover:bg-amber-200 px-3 py-1">ID: {selectedMember.serialNumber}</Badge>
                    <DialogTitle className="text-2xl font-bold">{selectedMember.name}</DialogTitle>
                    <DialogDescription className="text-base mt-2 flex items-center gap-4">
                      <span className="inline-flex items-center bg-background/80 px-3 py-1 rounded-full">
                        <Home className="h-4 w-4 mr-2 text-amber-600" />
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
            </div>

            {!editMode && (
              <div className="flex flex-wrap gap-2 mb-4">
                {selectedMember.email && (
                  <a 
                    href={`mailto:${selectedMember.email}`} 
                    className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 h-9 px-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    {t("sendEmail")}
                  </a>
                )}
                {selectedMember.mobileNumber && (
                  <a 
                    href={`tel:${selectedMember.mobileNumber}`} 
                    className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 h-9 px-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    {t("call")}
                  </a>
                )}
              </div>
            )}

            <Tabs defaultValue="personal" className="mt-2">
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="personal">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 mr-2" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                  {t("personalDetails")}
                </TabsTrigger>
                <TabsTrigger value="address">
                  <MapPin className="w-4 h-4 mr-2" />
                  {t("addressDetails")}
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="personal" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                        className="mt-1"
                      />
                    )}
                  </div>
                  
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <div className="flex justify-between items-center">
                      <div className="font-medium text-sm mb-1 text-muted-foreground">{t("dateOfBirth")}</div>
                      {!editMode && selectedMember.dateOfBirth && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0"
                          onClick={() => setShowSensitiveData(!showSensitiveData)}
                        >
                          {showSensitiveData ? <EyeOff size={14} /> : <Eye size={14} />}
                        </Button>
                      )}
                    </div>
                    {!editMode ? (
                      <p className="text-lg font-medium">
                        {selectedMember.dateOfBirth 
                          ? maskData(new Date(selectedMember.dateOfBirth).toLocaleDateString())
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
                        className="mt-1"
                      />
                    )}
                  </div>
                  
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <div className="flex justify-between items-center">
                      <div className="font-medium text-sm mb-1 text-muted-foreground">{t("email")}</div>
                      {!editMode && selectedMember.email && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0"
                          onClick={() => setShowSensitiveData(!showSensitiveData)}
                        >
                          {showSensitiveData ? <EyeOff size={14} /> : <Eye size={14} />}
                        </Button>
                      )}
                    </div>
                    {!editMode ? (
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-lg font-medium">
                          {selectedMember.email 
                            ? maskData(selectedMember.email)
                            : t("notProvided")}
                        </p>
                        {selectedMember.email && (
                          <a 
                            href={`mailto:${selectedMember.email}`} 
                            className="text-amber-600 hover:text-amber-700 rounded-full bg-amber-50 p-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Mail className="h-4 w-4" />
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
                        className="mt-1"
                      />
                    )}
                  </div>
                  
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <div className="flex justify-between items-center">
                      <div className="font-medium text-sm mb-1 text-muted-foreground">{t("number")}</div>
                      {!editMode && selectedMember.mobileNumber && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0"
                          onClick={() => setShowSensitiveData(!showSensitiveData)}
                        >
                          {showSensitiveData ? <EyeOff size={14} /> : <Eye size={14} />}
                        </Button>
                      )}
                    </div>
                    {!editMode ? (
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-lg font-medium">
                          {selectedMember.mobileNumber 
                            ? maskData(selectedMember.mobileNumber)
                            : t("notProvided")}
                        </p>
                        {selectedMember.mobileNumber && (
                          <a 
                            href={`tel:${selectedMember.mobileNumber}`} 
                            className="text-amber-600 hover:text-amber-700 rounded-full bg-amber-50 p-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Phone className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    ) : (
                      <Input 
                        id="mobileNumber"
                        name="mobileNumber"
                        type="tel"
                        value={editData.mobileNumber || ''}
                        onChange={handleChange}
                        className="mt-1"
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
                        className="mt-1"
                      />
                    )}
                  </div>
                  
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
                        className="mt-1"
                      />
                    )}
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="address" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("village")}</div>
                    {!editMode ? (
                      <p className="text-lg font-medium">
                        {selectedMember.village || t("notProvided")}
                      </p>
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
                  
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("district")}</div>
                    {!editMode ? (
                      <p className="text-lg font-medium">
                        {selectedMember.district || t("notProvided")}
                      </p>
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
                </div>
              </TabsContent>
            </Tabs>

            <DialogFooter className="mt-6 flex justify-between">
              {!editMode ? (
                <>
                  <Button 
                    onClick={handleEdit}
                    className="bg-amber-600 hover:bg-amber-700 text-white"
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    {t("edit")}
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setSelectedMember(null)}
                  >
                    {t("close")}
                  </Button>
                </>
              ) : (
                <>
                  <Button 
                    onClick={handleUpdate}
                    className="bg-amber-600 hover:bg-amber-700 text-white"
                    disabled={updateMutation.isPending}
                  >
                    {updateMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4 mr-2" />
                    )}
                    {t("save")}
                  </Button>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      onClick={handleCancelEdit}
                    >
                      <X className="h-4 w-4 mr-2" />
                      {t("cancel")}
                    </Button>
                  </div>
                </>
              )}
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}