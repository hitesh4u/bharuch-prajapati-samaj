import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import AdminLayout from "@/components/admin/admin-layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, PlusCircle, Scroll, UserCheck, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { NotebookRegistration } from "@shared/schema";

// Status badge component
const StatusBadge = ({ status }: { status: string }) => {
  switch (status) {
    case "pending":
      return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">પેન્ડિંગ</Badge>;
    case "approved":
      return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">મંજૂર</Badge>;
    case "completed":
      return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">પૂર્ણ</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

// Dialog for viewing and updating registration details
const RegistrationDetailsDialog = ({ 
  registration, 
  onUpdate 
}: { 
  registration: NotebookRegistration, 
  onUpdate: (id: number, data: { status: string, adminComment?: string }) => void 
}) => {
  const [status, setStatus] = useState(registration.status);
  const [adminComment, setAdminComment] = useState(registration.adminComment || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleUpdate = async () => {
    setIsSubmitting(true);
    try {
      await onUpdate(registration.id, { status, adminComment });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>નોટબુક રજિસ્ટ્રેશન વિગતો</DialogTitle>
        <DialogDescription>
          રજિસ્ટ્રેશન ID: {registration.id}
        </DialogDescription>
      </DialogHeader>
      
      <div className="grid gap-4 py-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h3 className="font-medium text-sm">નામ:</h3>
            <p>{registration.name}</p>
          </div>
          <div>
            <h3 className="font-medium text-sm">કોન્ટેક્ટ નંબર:</h3>
            <p>{registration.contactNumber}</p>
          </div>
        </div>
        
        <div>
          <h3 className="font-medium text-sm">એરિયા:</h3>
          <p>{registration.area}</p>
        </div>
        
        <div>
          <h3 className="font-medium text-sm">સરનામું:</h3>
          <p>{registration.address}</p>
        </div>
        
        <div>
          <h3 className="font-medium text-sm">ડઝન જથ્થો:</h3>
          <p>{registration.dazonQuantity}</p>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h3 className="font-medium text-sm">તારીખ:</h3>
            <p>{registration.dateCreated ? new Date(registration.dateCreated).toLocaleDateString() : '-'}</p>
          </div>
          <div>
            <h3 className="font-medium text-sm">સ્થિતિ:</h3>
            <StatusBadge status={registration.status} />
          </div>
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-medium">સ્થિતિ અપડેટ કરો:</label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">પેન્ડિંગ</SelectItem>
              <SelectItem value="approved">મંજૂર</SelectItem>
              <SelectItem value="completed">પૂર્ણ</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-medium">એડમિન નોંધ:</label>
          <Textarea 
            value={adminComment} 
            onChange={(e) => setAdminComment(e.target.value)}
            placeholder="Add administrative comments here..."
          />
        </div>
      </div>
      
      <div className="flex justify-end gap-3">
        <Button 
          variant="secondary" 
          onClick={() => {
            setStatus(registration.status);
            setAdminComment(registration.adminComment || "");
          }}
        >
          રીસેટ
        </Button>
        <Button 
          onClick={handleUpdate}
          disabled={isSubmitting || (status === registration.status && adminComment === registration.adminComment)}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              અપડેટ થઈ રહ્યું છે...
            </>
          ) : (
            <>અપડેટ</>
          )}
        </Button>
      </div>
    </DialogContent>
  );
};

// Main component for notebook registrations admin page
export default function AdminNotebookRegistrations() {
  const { toast } = useToast();
  const [filterArea, setFilterArea] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  
  // Fetch all notebook registrations
  const { data: registrations, isLoading, isError, refetch } = useQuery({
    queryKey: ["/api/notebook/registrations"],
    refetchOnWindowFocus: false,
  });
  
  // Update registration status
  const handleUpdateRegistration = async (id: number, data: { status: string, adminComment?: string }) => {
    try {
      const response = await fetch(`/api/notebook/registrations/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error("Failed to update registration");
      }
      
      await refetch();
      
      toast({
        title: "રજિસ્ટ્રેશન અપડેટ થયું",
        description: "નોટબુક રજિસ્ટ્રેશન સફળતાપૂર્વક અપડેટ થયું છે.",
        variant: "default",
      });
    } catch (error) {
      console.error("Error updating registration:", error);
      toast({
        title: "અપડેટ નિષ્ફળ",
        description: "નોટબુક રજિસ્ટ્રેશન અપડેટ કરવામાં ભૂલ આવી, ફરી પ્રયાસ કરો.",
        variant: "destructive",
      });
    }
  };
  
  // Get unique areas from registrations for filter dropdown
  const uniqueAreas = useMemo(() => {
    if (!registrations || !Array.isArray(registrations)) return [];
    const areas = Array.from(new Set(registrations.map((reg: NotebookRegistration) => reg.area)));
    return areas.sort();
  }, [registrations]);
  
  // Filter registrations based on selected area, status, and search query
  const filteredRegistrations = useMemo(() => {
    if (!registrations || !Array.isArray(registrations)) return [];
    
    return registrations.filter((reg: NotebookRegistration) => {
      const areaMatch = !filterArea || filterArea === "all" || reg.area === filterArea;
      const statusMatch = !filterStatus || filterStatus === "all" || reg.status === filterStatus;
      const searchMatch = !searchQuery || 
        reg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        reg.contactNumber.includes(searchQuery) ||
        reg.address.toLowerCase().includes(searchQuery.toLowerCase());
      
      return areaMatch && statusMatch && searchMatch;
    });
  }, [registrations, filterArea, filterStatus, searchQuery]);
  
  // Calculate statistics
  const stats = useMemo(() => {
    if (!registrations || !Array.isArray(registrations)) return { total: 0, pending: 0, approved: 0, completed: 0, totalQuantity: 0 };
    
    const total = registrations.length;
    const pending = registrations.filter((reg: NotebookRegistration) => reg.status === "pending").length;
    const approved = registrations.filter((reg: NotebookRegistration) => reg.status === "approved").length;
    const completed = registrations.filter((reg: NotebookRegistration) => reg.status === "completed").length;
    const totalQuantity = registrations.reduce((sum: number, reg: NotebookRegistration) => sum + reg.dazonQuantity, 0);
    
    return { total, pending, approved, completed, totalQuantity };
  }, [registrations]);
  
  // Calculate area-wise statistics
  const areaStats = useMemo(() => {
    if (!registrations || !Array.isArray(registrations)) return [];
    
    const statsByArea: Record<string, {
      area: string;
      total: number;
      pending: number;
      approved: number;
      completed: number;
      totalQuantity: number;
    }> = {};

    // Populate the statsByArea object
    for (const reg of registrations) {
      if (!statsByArea[reg.area]) {
        statsByArea[reg.area] = {
          area: reg.area,
          total: 0,
          pending: 0,
          approved: 0,
          completed: 0,
          totalQuantity: 0,
        };
      }
      
      statsByArea[reg.area].total += 1;
      statsByArea[reg.area].totalQuantity += reg.dazonQuantity;
      
      if (reg.status === "pending") statsByArea[reg.area].pending += 1;
      if (reg.status === "approved") statsByArea[reg.area].approved += 1;
      if (reg.status === "completed") statsByArea[reg.area].completed += 1;
    }
    
    return Object.values(statsByArea).sort((a, b) => a.area.localeCompare(b.area));
  }, [registrations]);
  
  return (
    <AdminLayout>
      <div className="container mx-auto p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold">નોટબુક રજિસ્ટ્રેશન મેનેજમેન્ટ</h1>
            <p className="text-muted-foreground">ડઝન નોટબુક માટેના રજિસ્ટ્રેશન જુઓ અને મેનેજ કરો</p>
          </div>
        </div>
        
        {/* Stats Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">કુલ રજિસ્ટ્રેશન</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">બાકી રજિસ્ટ્રેશન</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-yellow-600">{stats.pending}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">પૂર્ણ રજિસ્ટ્રેશન</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{stats.completed}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">કુલ ડઝન જથ્થો</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">{stats.totalQuantity}</div>
            </CardContent>
          </Card>
        </div>
        
        <Tabs defaultValue="all">
          <TabsList className="mb-4">
            <TabsTrigger value="all">બધા રજિસ્ટ્રેશન</TabsTrigger>
            <TabsTrigger value="area-stats">એરિયા-વાઇઝ આંકડા</TabsTrigger>
          </TabsList>
          
          <TabsContent value="all">
            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="flex-1">
                <Input
                  placeholder="નામ, ફોન નંબર અથવા સરનામું શોધો..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full"
                />
              </div>
              
              <div className="w-full md:w-64">
                <Select value={filterArea} onValueChange={setFilterArea}>
                  <SelectTrigger>
                    <SelectValue placeholder="બધા એરિયા" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">બધા એરિયા</SelectItem>
                    {uniqueAreas.map((area) => (
                      <SelectItem key={area} value={area}>{area}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="w-full md:w-64">
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="બધી સ્થિતિ" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">બધી સ્થિતિ</SelectItem>
                    <SelectItem value="pending">પેન્ડિંગ</SelectItem>
                    <SelectItem value="approved">મંજૂર</SelectItem>
                    <SelectItem value="completed">પૂર્ણ</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            {/* Registrations Table */}
            <div className="bg-white rounded-lg border overflow-hidden">
              {isLoading ? (
                <div className="p-8 flex justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : isError ? (
                <div className="p-8 text-center">
                  <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-red-500" />
                  <p>ડેટા લોડ કરવામાં ભૂલ આવી. ફરી પ્રયાસ કરો.</p>
                </div>
              ) : filteredRegistrations.length === 0 ? (
                <div className="p-8 text-center">
                  <Info className="h-8 w-8 mx-auto mb-2 text-blue-500" />
                  <p>કોઈ રજિસ્ટ્રેશન મળ્યું નથી</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>નામ</TableHead>
                        <TableHead>ફોન નંબર</TableHead>
                        <TableHead>એરિયા</TableHead>
                        <TableHead>ડઝન જથ્થો</TableHead>
                        <TableHead>તારીખ</TableHead>
                        <TableHead>સ્થિતિ</TableHead>
                        <TableHead className="text-right">એક્શન</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredRegistrations.map((registration: NotebookRegistration) => (
                        <TableRow key={registration.id}>
                          <TableCell>{registration.id}</TableCell>
                          <TableCell>{registration.name}</TableCell>
                          <TableCell>{registration.contactNumber}</TableCell>
                          <TableCell>{registration.area}</TableCell>
                          <TableCell>{registration.dazonQuantity}</TableCell>
                          <TableCell>{registration.dateCreated ? new Date(registration.dateCreated).toLocaleDateString() : '-'}</TableCell>
                          <TableCell>
                            <StatusBadge status={registration.status} />
                          </TableCell>
                          <TableCell className="text-right">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="outline" size="sm">વિગતો જુઓ</Button>
                              </DialogTrigger>
                              <RegistrationDetailsDialog 
                                registration={registration} 
                                onUpdate={handleUpdateRegistration} 
                              />
                            </Dialog>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="area-stats">
            {/* Area-wise Statistics */}
            <div className="bg-white rounded-lg border overflow-hidden">
              {isLoading ? (
                <div className="p-8 flex justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : isError ? (
                <div className="p-8 text-center">
                  <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-red-500" />
                  <p>ડેટા લોડ કરવામાં ભૂલ આવી. ફરી પ્રયાસ કરો.</p>
                </div>
              ) : areaStats.length === 0 ? (
                <div className="p-8 text-center">
                  <Info className="h-8 w-8 mx-auto mb-2 text-blue-500" />
                  <p>કોઈ ડેટા મળ્યો નથી</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>એરિયા</TableHead>
                        <TableHead>કુલ રજિસ્ટ્રેશન</TableHead>
                        <TableHead>પેન્ડિંગ</TableHead>
                        <TableHead>મંજૂર</TableHead>
                        <TableHead>પૂર્ણ</TableHead>
                        <TableHead>કુલ ડઝન જથ્થો</TableHead>
                        <TableHead className="text-right">એક્શન</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {areaStats.map((stat: any) => (
                        <TableRow key={stat.area}>
                          <TableCell className="font-medium">{stat.area}</TableCell>
                          <TableCell>{stat.total}</TableCell>
                          <TableCell>{stat.pending}</TableCell>
                          <TableCell>{stat.approved}</TableCell>
                          <TableCell>{stat.completed}</TableCell>
                          <TableCell>{stat.totalQuantity}</TableCell>
                          <TableCell className="text-right">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setFilterArea(stat.area);
                                setFilterStatus("all");
                                // Switch to all tab
                                const allTabTrigger = document.querySelector('[data-value="all"]');
                                if (allTabTrigger) {
                                  (allTabTrigger as HTMLElement).click();
                                }
                              }}
                            >
                              રજિસ્ટ્રેશન જુઓ
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}