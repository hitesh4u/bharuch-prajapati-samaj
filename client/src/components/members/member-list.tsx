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
                  {member.mobileNumber && (
                    <div className="flex items-start gap-2">
                      <span className="text-muted-foreground text-sm w-24">{t("number")}:</span>
                      <div className="flex items-center">
                        <span className="text-sm font-medium mr-2">{maskData(member.mobileNumber)}</span>
                        <a 
                          href={`tel:${member.mobileNumber}`} 
                          className="text-amber-600 hover:text-amber-700 rounded-full bg-amber-50 p-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Phone size={14} />
                        </a>
                      </div>
                    </div>
                  )}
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
                        value={editData.mobileNumber || ''}
                        onChange={handleChange}
                        className="mt-1 h-10"
                      />
                    )}
                  </div>
                  
                  {/* Current Address Group */}
                  <div className="bg-gradient-to-r from-amber-50 to-amber-100/50 p-4 rounded-lg border border-amber-200 mb-4">
                    <div className="flex items-center mb-3">
                      <MapPin className="w-5 h-5 text-amber-600 mr-2" />
                      <h4 className="font-semibold text-amber-800">{t("currentAddressGroup")}</h4>
                    </div>
                    
                    <div className="space-y-3">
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
                      
                      <div className="grid grid-cols-2 gap-3">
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
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-background border rounded-lg p-3 shadow-sm">
                          <div className="font-medium text-sm mb-1 text-muted-foreground">{t("district")}</div>
                          {!editMode ? (
                            <p className="text-lg font-medium">{selectedMember.district || t("notProvided")}</p>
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

                  {/* Native Address Section */}
                  <div className="bg-gradient-to-r from-amber-50/70 to-amber-100/40 p-4 rounded-lg border border-amber-200 mt-6">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center">
                        <Home className="w-5 h-5 text-amber-600 mr-2" />
                        <h4 className="font-semibold text-amber-800">{t("nativeAddress.title")}</h4>
                      </div>
                      {editMode && (
                        <div className="flex items-center gap-2">
                          <Checkbox 
                            id="sameAsCurrentAddressMobile" 
                            onCheckedChange={(checked: boolean) => {
                              if (checked) {
                                setEditData({
                                  ...editData,
                                  nativeAddress: editData.address,
                                  nativeVillage: editData.village,
                                  nativeTaluka: editData.taluka,
                                  nativeDistrict: editData.district,
                                  nativePincode: editData.pincode
                                });
                              }
                            }}
                          />
                          <label htmlFor="sameAsCurrentAddressMobile" className="text-sm font-medium cursor-pointer">
                            {t("sameAsCurrentAddress")}
                          </label>
                        </div>
                      )}
                    </div>
                    
                    <div className="space-y-3">
                      <div className="bg-background border rounded-lg p-3 shadow-sm">
                        <div className="font-medium text-sm mb-1 text-muted-foreground">{t("nativeAddress.address")}</div>
                        {!editMode ? (
                          <p className="text-lg font-medium">
                            {selectedMember.nativeAddress || t("notProvided")}
                          </p>
                        ) : (
                          <Input 
                            id="nativeAddress"
                            name="nativeAddress"
                            value={editData.nativeAddress || ''}
                            onChange={handleChange}
                            className="mt-1 h-10"
                          />
                        )}
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-background border rounded-lg p-3 shadow-sm">
                          <div className="font-medium text-sm mb-1 text-muted-foreground">{t("nativeAddress.village")}</div>
                          {!editMode ? (
                            <p className="text-lg font-medium">
                              {selectedMember.nativeVillage || t("notProvided")}
                            </p>
                          ) : (
                            <Input 
                              id="nativeVillage"
                              name="nativeVillage"
                              value={editData.nativeVillage || ''}
                              onChange={handleChange}
                              className="mt-1 h-10"
                            />
                          )}
                        </div>
                        
                        <div className="bg-background border rounded-lg p-3 shadow-sm">
                          <div className="font-medium text-sm mb-1 text-muted-foreground">{t("nativeAddress.taluka")}</div>
                          {!editMode ? (
                            <p className="text-lg font-medium">
                              {selectedMember.nativeTaluka || t("notProvided")}
                            </p>
                          ) : (
                            <Input 
                              id="nativeTaluka"
                              name="nativeTaluka"
                              value={editData.nativeTaluka || ''}
                              onChange={handleChange}
                              className="mt-1 h-10"
                            />
                          )}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-background border rounded-lg p-3 shadow-sm">
                          <div className="font-medium text-sm mb-1 text-muted-foreground">{t("nativeAddress.district")}</div>
                          {!editMode ? (
                            <p className="text-lg font-medium">
                              {selectedMember.nativeDistrict || t("notProvided")}
                            </p>
                          ) : (
                            <Input 
                              id="nativeDistrict"
                              name="nativeDistrict"
                              value={editData.nativeDistrict || ''}
                              onChange={handleChange}
                              className="mt-1 h-10"
                            />
                          )}
                        </div>
                        
                        <div className="bg-background border rounded-lg p-3 shadow-sm">
                          <div className="font-medium text-sm mb-1 text-muted-foreground">{t("nativeAddress.pincode")}</div>
                          {!editMode ? (
                            <p className="text-lg font-medium">
                              {selectedMember.nativePincode || t("notProvided")}
                            </p>
                          ) : (
                            <Input 
                              id="nativePincode"
                              name="nativePincode"
                              value={editData.nativePincode || ''}
                              onChange={handleChange}
                              className="mt-1 h-10"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Bottom fixed buttons */}
                <div className="sticky bottom-0 left-0 right-0 p-4 bg-background border-t border-amber-100 flex justify-end gap-3 mt-6">
                  {!editMode ? (
                    <Button 
                      variant="outline" 
                      onClick={() => setSelectedMember(null)}
                      className="px-6 border-amber-200 text-amber-700 hover:bg-amber-50"
                    >
                      <X className="h-4 w-4 mr-2" />
                      {t("close")}
                    </Button>
                  ) : (
                    <>
                      <Button 
                        variant="outline" 
                        onClick={handleCancelEdit}
                        className="px-6 border-amber-200 text-amber-700 hover:bg-amber-50"
                      >
                        <X className="h-4 w-4 mr-2" />
                        {t("close")}
                      </Button>
                      <Button 
                        variant="default" 
                        onClick={handleUpdate}
                        disabled={updateMutation.isPending}
                        className="px-6 bg-amber-600 hover:bg-amber-700"
                      >
                        {updateMutation.isPending ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Save className="h-4 w-4 mr-2" />
                        )}
                        {t("save")}
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </DialogContent>
          )}
        </Dialog>
      </div>
    );
  }

  // Desktop view with table
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <div className="text-sm text-muted-foreground">{t("totalResults", { count: members.length })}</div>
        <Button
          variant="outline"
          size="sm"
          className="flex items-center gap-1"
          onClick={() => setShowSensitiveData(!showSensitiveData)}
        >
          {showSensitiveData ? (
            <>
              <EyeOff size={16} />
              <span>{t("hideSensitiveData")}</span>
            </>
          ) : (
            <>
              <Eye size={16} />
              <span>{t("showSensitiveData")}</span>
            </>
          )}
        </Button>
      </div>
      <div className="rounded-md border mb-4 overflow-hidden shadow-sm">
        <div className="flex justify-end mb-2">
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-1"
            onClick={() => setShowSensitiveData(!showSensitiveData)}
          >
            {showSensitiveData ? <EyeOff size={14} className="mr-1" /> : <Eye size={14} className="mr-1" />}
            {showSensitiveData ? t("hideSensitiveData") : t("showSensitiveData")}
          </Button>
        </div>
        <Table>
          <TableHeader className="bg-amber-50">
            <TableRow className="hover:bg-transparent">
              <TableHead className="font-semibold text-foreground">{t("name")}</TableHead>
              <TableHead className="font-semibold text-foreground">{t("village")}</TableHead>
              <TableHead className="font-semibold text-foreground hidden md:table-cell">{t("occupation")}</TableHead>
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
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground hover:text-amber-600">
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
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground hover:text-amber-600">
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
            </div>

            <div className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
                <h3 className="text-lg font-semibold">{t("memberDetails")}</h3>
                {!editMode && (
                  <div className="flex flex-wrap gap-2">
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
              </div>
              
              {/* Member basic details */}
              <div className="bg-gradient-to-r from-amber-50/70 to-amber-100/40 p-5 rounded-lg border border-amber-200 mt-6 mb-4">
                <div className="flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-amber-600 mr-2" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                  <h3 className="text-lg font-semibold text-amber-800">{t("personalDetails")}</h3>
                </div>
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
                </div>
                
                <div className="space-y-4">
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
                
                <div className="space-y-4">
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
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("number")}</div>
                    {!editMode ? (
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-lg font-medium">
                          {selectedMember.mobileNumber || t("notProvided")}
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
                        value={editData.mobileNumber || ''}
                        onChange={handleChange}
                        className="mt-1 h-10"
                      />
                    )}
                  </div>
                </div>
              </div>
              
              {/* Current Address Section with Visual Grouping */}
              <div className="bg-gradient-to-r from-amber-50/70 to-amber-100/40 p-5 rounded-lg border border-amber-200 mt-6 mb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center mb-3">
                    <MapPin className="w-5 h-5 text-amber-600 mr-2" />
                    <h3 className="text-lg font-semibold text-amber-800">{t("currentAddress.title")}</h3>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-4">
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("currentAddress.address")}</div>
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
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("currentAddress.village")}</div>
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
                </div>
                
                <div className="space-y-4">
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("currentAddress.taluka")}</div>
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
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("currentAddress.district")}</div>
                    {!editMode ? (
                      <p className="text-lg font-medium">{selectedMember.district || t("notProvided")}</p>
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
                
                <div className="space-y-4">
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("currentAddress.pincode")}</div>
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
              
              {/* Native Address Section with Visual Grouping */}
              <div className="bg-gradient-to-r from-amber-50/70 to-amber-100/40 p-5 rounded-lg border border-amber-200 mt-6 mb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center mb-3">
                    <Home className="w-5 h-5 text-amber-600 mr-2" />
                    <h3 className="text-lg font-semibold text-amber-800">{t("nativeAddress.title")}</h3>
                  </div>
                  {editMode && (
                    <div className="flex items-center gap-2">
                      <Checkbox 
                        id="sameAsCurrentAddress" 
                        onCheckedChange={(checked: boolean) => {
                          if (checked) {
                            setEditData({
                              ...editData,
                              nativeAddress: editData.address,
                              nativeVillage: editData.village,
                              nativeTaluka: editData.taluka,
                              nativeDistrict: editData.district,
                              nativePincode: editData.pincode
                            });
                          }
                        }}
                      />
                      <label htmlFor="sameAsCurrentAddress" className="text-sm font-medium cursor-pointer">
                        {t("sameAsCurrentAddress")}
                      </label>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-4">
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("nativeAddress.address")}</div>
                    {!editMode ? (
                      <p className="text-lg font-medium">
                        {selectedMember.nativeAddress || t("notProvided")}
                      </p>
                    ) : (
                      <Input 
                        id="nativeAddress"
                        name="nativeAddress"
                        value={editData.nativeAddress || ''}
                        onChange={handleChange}
                        className="mt-1 h-10"
                      />
                    )}
                  </div>
                  
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("nativeAddress.village")}</div>
                    {!editMode ? (
                      <p className="text-lg font-medium">
                        {selectedMember.nativeVillage || t("notProvided")}
                      </p>
                    ) : (
                      <Input 
                        id="nativeVillage"
                        name="nativeVillage"
                        value={editData.nativeVillage || ''}
                        onChange={handleChange}
                        className="mt-1 h-10"
                      />
                    )}
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("nativeAddress.taluka")}</div>
                    {!editMode ? (
                      <p className="text-lg font-medium">
                        {selectedMember.nativeTaluka || t("notProvided")}
                      </p>
                    ) : (
                      <Input 
                        id="nativeTaluka"
                        name="nativeTaluka"
                        value={editData.nativeTaluka || ''}
                        onChange={handleChange}
                        className="mt-1 h-10"
                      />
                    )}
                  </div>
                  
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("nativeAddress.district")}</div>
                    {!editMode ? (
                      <p className="text-lg font-medium">
                        {selectedMember.nativeDistrict || t("notProvided")}
                      </p>
                    ) : (
                      <Input 
                        id="nativeDistrict"
                        name="nativeDistrict"
                        value={editData.nativeDistrict || ''}
                        onChange={handleChange}
                        className="mt-1 h-10"
                      />
                    )}
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="bg-background border rounded-lg p-3 shadow-sm">
                    <div className="font-medium text-sm mb-1 text-muted-foreground">{t("nativeAddress.pincode")}</div>
                    {!editMode ? (
                      <p className="text-lg font-medium">
                        {selectedMember.nativePincode || t("notProvided")}
                      </p>
                    ) : (
                      <Input 
                        id="nativePincode"
                        name="nativePincode"
                        value={editData.nativePincode || ''}
                        onChange={handleChange}
                        className="mt-1 h-10"
                      />
                    )}
                  </div>
                </div>
              </div>
              
              {/* Bottom fixed buttons */}
              <div className="sticky bottom-0 left-0 right-0 p-4 bg-background border-t border-amber-100 flex justify-end gap-3 mt-6">
                {!editMode ? (
                  <Button 
                    variant="outline" 
                    onClick={() => setSelectedMember(null)}
                    className="px-6 border-amber-200 text-amber-700 hover:bg-amber-50"
                  >
                    <X className="h-4 w-4 mr-2" />
                    {t("close")}
                  </Button>
                ) : (
                  <>
                    <Button 
                      variant="outline" 
                      onClick={handleCancelEdit}
                      className="px-6 border-amber-200 text-amber-700 hover:bg-amber-50"
                    >
                      <X className="h-4 w-4 mr-2" />
                      {t("close")}
                    </Button>
                    <Button 
                      variant="default" 
                      onClick={handleUpdate}
                      disabled={updateMutation.isPending}
                      className="px-6 bg-amber-600 hover:bg-amber-700"
                    >
                      {updateMutation.isPending ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4 mr-2" />
                      )}
                      {t("save")}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}