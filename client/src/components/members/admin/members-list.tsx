import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { type Member } from "@shared/schema";
import { 
  Table, 
  TableHeader, 
  TableRow, 
  TableHead, 
  TableBody, 
  TableCell 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Pencil, Trash2, Loader2, Download } from "lucide-react";
import * as XLSX from "xlsx";

export default function MembersList() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isDeletingDialogOpen, setIsDeletingDialogOpen] = useState(false);
  const [editFormData, setEditFormData] = useState<Partial<Member>>({});

  const {
    data: members,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["admin", "members"],
    queryFn: async () => {
      const response = await apiRequest(
        "GET",
        "/api/members"
      );
      const data = await response.json();
      return data as Member[];
    },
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "members"] });
      setIsEditing(false);
      setSelectedMember(null);
      toast({
        title: "Member updated",
        description: "The member has been successfully updated.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error updating member",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (member: Member) => {
    setSelectedMember(member);
    setEditFormData({ ...member });
    setIsEditing(true);
  };

  const handleExport = () => {
    if (!members || members.length === 0) {
      toast({
        title: "Nothing to export",
        description: "There are no members to export.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsExporting(true);

      const exportData = members.map((member) => ({
        "Name": member.name,
        "Mobile Number": member.mobileNumber || "",
      }));

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(exportData);
      XLSX.utils.book_append_sheet(wb, ws, "Members");

      const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
      const blob = new Blob([excelBuffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `members-contacts-${new Date().toISOString().split("T")[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "Export successful",
        description: `Exported ${exportData.length} member contacts to Excel.`,
      });
    } catch (error) {
      console.error("Export error:", error);
      toast({
        title: "Export failed",
        description: "Failed to export members. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleUpdate = () => {
    if (!selectedMember) return;
    
    updateMutation.mutate({
      id: selectedMember.id,
      member: editFormData,
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const filteredMembers = members?.filter((member) => {
    if (!filter) return true;
    const searchTerm = filter.toLowerCase();
    return (
      member.name.toLowerCase().includes(searchTerm) ||
      member.village.toLowerCase().includes(searchTerm) ||
      member.taluka.toLowerCase().includes(searchTerm) ||
      (member.mobileNumber && member.mobileNumber.includes(searchTerm)) ||
      (member.serialNumber && member.serialNumber.toString().includes(searchTerm))
    );
  });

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

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <Input
          placeholder="Filter members..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="max-w-sm"
        />
        <div className="flex items-center gap-4">
          <div className="text-sm text-muted-foreground">
            Total: {filteredMembers?.length || 0} members
          </div>
          <Button
            variant="outline"
            onClick={handleExport}
            disabled={isExporting || !members || members.length === 0}
          >
            {isExporting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Export to Excel
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Sr. No.</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Village/Town</TableHead>
              <TableHead>Mobile</TableHead>
              <TableHead>Blood Group</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredMembers && filteredMembers.length > 0 ? (
              filteredMembers.map((member) => (
                <TableRow key={member.id}>
                  <TableCell className="font-medium">{member.serialNumber}</TableCell>
                  <TableCell>{member.name}</TableCell>
                  <TableCell>{member.village}</TableCell>
                  <TableCell>{member.mobileNumber || "Not provided"}</TableCell>
                  <TableCell>{member.bloodGroup || "Unknown"}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(member)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-6">
                  No members found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Edit Member Dialog */}
      <Dialog
        open={isEditing}
        onOpenChange={(open) => {
          if (!open) {
            setIsEditing(false);
            setSelectedMember(null);
          }
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Member</DialogTitle>
            <DialogDescription>
              Update member details using the form below.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium">
                Name
              </label>
              <Input
                id="name"
                name="name"
                value={editFormData.name || ""}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="bloodGroup" className="text-sm font-medium">
                Blood Group
              </label>
              <Input
                id="bloodGroup"
                name="bloodGroup"
                value={editFormData.bloodGroup || ""}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="mobileNumber" className="text-sm font-medium">
                Mobile Number
              </label>
              <Input
                id="mobileNumber"
                name="mobileNumber"
                value={editFormData.mobileNumber || ""}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <Input
                id="email"
                name="email"
                value={editFormData.email || ""}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="address" className="text-sm font-medium">
                Address
              </label>
              <Input
                id="address"
                name="address"
                value={editFormData.address || ""}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="village" className="text-sm font-medium">
                Village/Town
              </label>
              <Input
                id="village"
                name="village"
                value={editFormData.village || ""}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="taluka" className="text-sm font-medium">
                Taluka
              </label>
              <Input
                id="taluka"
                name="taluka"
                value={editFormData.taluka || ""}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="district" className="text-sm font-medium">
                District
              </label>
              <Input
                id="district"
                name="district"
                value={editFormData.district || ""}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="pincode" className="text-sm font-medium">
                Pincode
              </label>
              <Input
                id="pincode"
                name="pincode"
                value={editFormData.pincode || ""}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="educationDetail" className="text-sm font-medium">
                Education
              </label>
              <Input
                id="educationDetail"
                name="educationDetail"
                value={editFormData.educationDetail || ""}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="jobBusiness" className="text-sm font-medium">
                Job/Business
              </label>
              <Input
                id="jobBusiness"
                name="jobBusiness"
                value={editFormData.jobBusiness || ""}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="border-t mt-6 pt-6">
            <h3 className="text-md font-medium mb-4">Native Place Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="nativeAddress" className="text-sm font-medium">
                  Native Address
                </label>
                <Input
                  id="nativeAddress"
                  name="nativeAddress"
                  value={editFormData.nativeAddress || ""}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="nativeVillage" className="text-sm font-medium">
                  Native Village/Town
                </label>
                <Input
                  id="nativeVillage"
                  name="nativeVillage"
                  value={editFormData.nativeVillage || ""}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="nativeTaluka" className="text-sm font-medium">
                  Native Taluka
                </label>
                <Input
                  id="nativeTaluka"
                  name="nativeTaluka"
                  value={editFormData.nativeTaluka || ""}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="nativeDistrict" className="text-sm font-medium">
                  Native District
                </label>
                <Input
                  id="nativeDistrict"
                  name="nativeDistrict"
                  value={editFormData.nativeDistrict || ""}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="nativePincode" className="text-sm font-medium">
                  Native Pincode
                </label>
                <Input
                  id="nativePincode"
                  name="nativePincode"
                  value={editFormData.nativePincode || ""}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsEditing(false);
                setSelectedMember(null);
              }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleUpdate} 
              disabled={updateMutation.isPending}
            >
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}