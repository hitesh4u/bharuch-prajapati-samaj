import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Search, Palette, Share, Download, TreePine } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useTranslation } from "react-i18next";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { FamilyMember, InsertFamilyMember } from "@shared/schema";

export default function FamilyTree() {
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch family tree data
  const { data: familyTree = [], isLoading } = useQuery<FamilyMember[]>({
    queryKey: [`/api/family-tree/${user?.id}`],
    queryFn: async () => {
      const response = await fetch(`/api/family-tree/${user?.id}`, {
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch family tree');
      return response.json();
    },
    enabled: !!user?.id,
  });

  // Add family member mutation
  const addMemberMutation = useMutation({
    mutationFn: async (memberData: InsertFamilyMember) => {
      const response = await fetch('/api/family-tree', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(memberData),
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to add family member');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/family-tree/${user?.id}`] });
      setIsAddMemberOpen(false);
      toast({
        title: "કુટુંબ સભ્ય ઉમેરાઈ ગયા",
        description: "નવા કુટુંબ સભ્ય સફળતાપૂર્વક ઉમેરાઈ ગયા છે.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "ભૂલ",
        description: error.message || "કુટુંબ સભ્ય ઉમેરવામાં ભૂલ આવી છે.",
        variant: "destructive",
      });
    },
  });

  // Relationship options in Gujarati
  const relationshipOptions = [
    { value: "father", label: "પિતા (Father)" },
    { value: "mother", label: "માતા (Mother)" },
    { value: "paternal_grandfather", label: "દાદા (Paternal Grandfather)" },
    { value: "paternal_grandmother", label: "દાદી (Paternal Grandmother)" },
    { value: "maternal_grandfather", label: "નાના (Maternal Grandfather)" },
    { value: "maternal_grandmother", label: "નાની (Maternal Grandmother)" },
    { value: "elder_brother", label: "મોટા ભાઈ (Elder Brother)" },
    { value: "younger_brother", label: "નાના ભાઈ (Younger Brother)" },
    { value: "elder_sister", label: "મોટી બહેન (Elder Sister)" },
    { value: "younger_sister", label: "નાની બહેન (Younger Sister)" },
    { value: "husband", label: "પતિ (Husband)" },
    { value: "wife", label: "પત્ની (Wife)" },
    { value: "son", label: "પુત્ર (Son)" },
    { value: "daughter", label: "પુત્રી (Daughter)" },
    { value: "paternal_uncle", label: "કાકા (Paternal Uncle)" },
    { value: "paternal_aunt", label: "કાકી (Paternal Aunt)" },
    { value: "maternal_uncle", label: "મામા (Maternal Uncle)" },
    { value: "maternal_aunt", label: "મામી (Maternal Aunt)" },
    { value: "nephew", label: "ભત્રીજા (Nephew)" },
    { value: "niece", label: "ભત્રીજી (Niece)" },
  ];

  const handleAddMember = (formData: FormData) => {
    const memberData: InsertFamilyMember = {
      userId: user!.id,
      name: formData.get("name") as string,
      villageLocation: formData.get("villageLocation") as string || undefined,
      relationshipType: formData.get("relationshipType") as any,
      birthYear: formData.get("birthYear") ? parseInt(formData.get("birthYear") as string) : undefined,
      status: (formData.get("status") as "living" | "deceased") || "living",
      notes: formData.get("notes") as string || undefined,
      parentMemberId: selectedMember?.id || undefined,
    };

    addMemberMutation.mutate(memberData);
  };

  // Filter family tree based on search
  const filteredFamilyTree = familyTree.filter((member: FamilyMember) =>
    member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.villageLocation?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Group members by generation/relationship for tree view
  const groupedMembers = (filteredFamilyTree as FamilyMember[]).reduce((groups: Record<string, FamilyMember[]>, member: FamilyMember) => {
    const relationship = member.relationshipType;
    if (!groups[relationship]) {
      groups[relationship] = [];
    }
    groups[relationship].push(member);
    return groups;
  }, {});

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">લોડ થઈ રહ્યું છે...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <TreePine className="w-8 h-8 text-green-600" />
            <div>
              <h1 className="text-3xl font-bold">મારું કુટુંબ વૃક્ષ</h1>
              <p className="text-muted-foreground">My Family Tree</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Dialog open={isAddMemberOpen} onOpenChange={setIsAddMemberOpen}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  નવું સભ્ય ઉમેરો
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>નવું કુટુંબ સભ્ય ઉમેરો</DialogTitle>
                </DialogHeader>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  handleAddMember(new FormData(e.currentTarget));
                }} className="space-y-4">
                  <div>
                    <Label htmlFor="relationshipType">સંબંધ પસંદ કરો *</Label>
                    <Select name="relationshipType" required>
                      <SelectTrigger>
                        <SelectValue placeholder="સંબંધ પસંદ કરો" />
                      </SelectTrigger>
                      <SelectContent>
                        {relationshipOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="name">નામ *</Label>
                    <Input 
                      id="name" 
                      name="name" 
                      placeholder="રમેશભાઈ પટેલ" 
                      required 
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="villageLocation">ગામ/સ્થળ</Label>
                    <Input 
                      id="villageLocation" 
                      name="villageLocation" 
                      placeholder="બોરસદ, આણંદ" 
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="birthYear">જન્મ વર્ષ</Label>
                    <Input 
                      id="birthYear" 
                      name="birthYear" 
                      type="number"
                      min="1800"
                      max={new Date().getFullYear()}
                      placeholder="1965" 
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="status">વર્તમાન સ્થિતિ</Label>
                    <Select name="status" defaultValue="living">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="living">🟢 જીવંત (Living)</SelectItem>
                        <SelectItem value="deceased">⚫ સ્વર્ગવાસ (Deceased)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="notes">નોંધ</Label>
                    <Textarea 
                      id="notes" 
                      name="notes" 
                      placeholder="વધારાની માહિતી..."
                      rows={3}
                    />
                  </div>
                  
                  <div className="flex justify-end gap-2 pt-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsAddMemberOpen(false)}
                    >
                      રદ કરો
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={addMemberMutation.isPending}
                    >
                      {addMemberMutation.isPending ? "ઉમેરી રહ્યા છીએ..." : "ઉમેરો"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
            
            <Button variant="outline" size="sm">
              <Palette className="w-4 h-4 mr-2" />
              ડિઝાઇન
            </Button>
            <Button variant="outline" size="sm">
              <Share className="w-4 h-4 mr-2" />
              શેર કરો
            </Button>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              ડાઉનલોડ
            </Button>
          </div>
        </div>
        
        {/* Search */}
        <div className="mt-6 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="કુટુંબ સભ્યો શોધો..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </div>

      {/* Family Tree Display */}
      {(familyTree as FamilyMember[]).length === 0 ? (
        <Card className="p-8 text-center">
          <TreePine className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">તમારું કુટુંબ વૃક્ષ બનાવો</h3>
          <p className="text-muted-foreground mb-4">
            તમારા કુટુંબની પરંપરા અને વંશાવળી સાચવો. પહેલા કુટુંબ સભ્ય ઉમેરીને શરૂઆત કરો.
          </p>
          <Button onClick={() => setIsAddMemberOpen(true)} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            પ્રથમ સભ્ય ઉમેરો
          </Button>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Tree visualization - simplified grid layout */}
          <div className="grid gap-4">
            {Object.entries(groupedMembers).map(([relationship, members]) => (
              <div key={relationship} className="space-y-2">
                <h3 className="text-lg font-semibold capitalize">
                  {relationshipOptions.find(opt => opt.value === relationship)?.label || relationship}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {members.map((member) => (
                    <Card key={member.id} className="p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold">{member.name}</h4>
                          {member.villageLocation && (
                            <p className="text-sm text-muted-foreground">📍 {member.villageLocation}</p>
                          )}
                          {member.birthYear && (
                            <p className="text-sm text-muted-foreground">📅 {member.birthYear}</p>
                          )}
                          <div className="flex items-center gap-2 mt-2">
                            <span className={`w-2 h-2 rounded-full ${
                              member.status === 'living' ? 'bg-green-500' : 'bg-gray-500'
                            }`} />
                            <span className="text-xs">
                              {member.status === 'living' ? 'જીવંત' : 'સ્વર્ગવાસ'}
                            </span>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setSelectedMember(member);
                            setIsAddMemberOpen(true);
                          }}
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                      {member.notes && (
                        <p className="text-sm text-muted-foreground mt-2 italic">
                          {member.notes}
                        </p>
                      )}
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Summary Stats */}
          <Card className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-600">{(familyTree as FamilyMember[]).length}</div>
                <div className="text-sm text-muted-foreground">કુલ સભ્યો</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {(familyTree as FamilyMember[]).filter((m: FamilyMember) => m.status === 'living').length}
                </div>
                <div className="text-sm text-muted-foreground">જીવંત સભ્યો</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {new Set((familyTree as FamilyMember[]).map((m: FamilyMember) => m.villageLocation).filter(Boolean)).size}
                </div>
                <div className="text-sm text-muted-foreground">ગામો</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-600">
                  {(familyTree as FamilyMember[]).length > 0 ? Math.max(...(familyTree as FamilyMember[]).map((m: FamilyMember) => 
                    ['paternal_grandfather', 'paternal_grandmother', 'maternal_grandfather', 'maternal_grandmother'].includes(m.relationshipType) ? 3 :
                    ['father', 'mother', 'paternal_uncle', 'paternal_aunt', 'maternal_uncle', 'maternal_aunt'].includes(m.relationshipType) ? 2 : 1
                  )) : 0}
                </div>
                <div className="text-sm text-muted-foreground">પેઢીઓ</div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}