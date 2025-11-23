import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Users, CheckCircle, Clock, XCircle } from "lucide-react";
import { useState } from "react";

interface StudentReg {
  id: number;
  name: string;
  fatherName: string;
  mobileNo: string;
  address: string;
  grade: string;
  branchName?: string;
  boardUniversity: string;
  percentage: number;
  status: string;
  opinion: string;
  suggestions?: string;
  createdAt: string;
}

export default function StudentAdmin() {
  const [selectedStudent, setSelectedStudent] = useState<StudentReg | null>(null);
  const [editingStatus, setEditingStatus] = useState<{ id: number; status: string; comment: string } | null>(null);
  const { toast } = useToast();

  const { data: students, isLoading } = useQuery({
    queryKey: ["/api/student-registrations/admin"],
  });

  const updateStatusMutation = useMutation({
    mutationFn: async (data: { id: number; status: string; comment: string }) => {
      const response = await apiRequest("PATCH", `/api/student-registrations/${data.id}/status`, {
        status: data.status,
        adminComment: data.comment,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/student-registrations/admin"] });
      setEditingStatus(null);
      toast({
        title: "સફળતા",
        description: "સ્થિતિ અપડેટ થઈ ગઈ",
      });
    },
  });

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-800",
      approved: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
    };
    const icons = {
      pending: <Clock className="h-3 w-3" />,
      approved: <CheckCircle className="h-3 w-3" />,
      rejected: <XCircle className="h-3 w-3" />,
    };
    const labels = {
      pending: "બાકી",
      approved: "મંજૂર",
      rejected: "નકારવામાં આવ્યું",
    };

    return (
      <Badge className={`${styles[status as keyof typeof styles]} flex items-center gap-1`}>
        {icons[status as keyof typeof icons]}
        {labels[status as keyof typeof labels]}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2">લોડ થઈ રહ્યું છે...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">છાત્ર વૃત્તિ વહીવટ</h1>
          <p className="text-gray-600 mt-1">બધી નોંધણીઓ જોઓ અને મંજૂર કરો</p>
        </div>
        <Badge variant="outline" className="text-lg px-4 py-2">
          <Users className="h-4 w-4 mr-2" />
          કુલ છાત્રો: {students?.length || 0}
        </Badge>
      </div>

      {!students || students.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Users className="h-16 w-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-semibold mb-2">કોઈ નોંધણી નથી</h3>
              <p className="text-gray-600">હજુ સુધી કોઈ છાત્રે નોંધણી કરી નથી</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {students.map((student: StudentReg) => (
            <Card key={student.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{student.name}</CardTitle>
                    <p className="text-sm text-gray-600 mt-1">પિતા: {student.fatherName}</p>
                  </div>
                  {getStatusBadge(student.status)}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">મોબાઇલ નો</p>
                    <p className="font-semibold">{student.mobileNo}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">ધોરણ</p>
                    <p className="font-semibold">{student.grade}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">ટકાવારી</p>
                    <p className="font-semibold">{student.percentage}%</p>
                  </div>
                  <div>
                    <p className="text-gray-600">તારીખ</p>
                    <p className="font-semibold">{new Date(student.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button 
                    variant="outline"
                    onClick={() => setSelectedStudent(student)}
                  >
                    વધુ વિગતો જુઓ
                  </Button>
                  {student.status === "pending" && (
                    <Button 
                      onClick={() => setEditingStatus({ id: student.id, status: "pending", comment: "" })}
                      variant="outline"
                    >
                      સ્થિતિ બદલો
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Detail Dialog */}
      {selectedStudent && (
        <Dialog open={!!selectedStudent} onOpenChange={() => setSelectedStudent(null)}>
          <DialogContent className="max-w-2xl max-h-96 overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedStudent.name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-600">પિતાનું નામ</p>
                  <p className="font-semibold">{selectedStudent.fatherName}</p>
                </div>
                <div>
                  <p className="text-gray-600">મોબાઇલ નો</p>
                  <p className="font-semibold">{selectedStudent.mobileNo}</p>
                </div>
                <div>
                  <p className="text-gray-600">સરનામું</p>
                  <p className="font-semibold">{selectedStudent.address}</p>
                </div>
                <div>
                  <p className="text-gray-600">ધોરણ</p>
                  <p className="font-semibold">{selectedStudent.grade}</p>
                </div>
              </div>
              
              {selectedStudent.branchName && (
                <div>
                  <p className="text-gray-600">શાખા</p>
                  <p className="font-semibold">{selectedStudent.branchName}</p>
                </div>
              )}

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-gray-600">કુલ માર્કસ</p>
                  <p className="font-semibold">{selectedStudent.boardUniversity}</p>
                </div>
                <div>
                  <p className="text-gray-600">ટકાવારી</p>
                  <p className="font-semibold">{selectedStudent.percentage}%</p>
                </div>
                <div>
                  <p className="text-gray-600">સ્થિતિ</p>
                  {getStatusBadge(selectedStudent.status)}
                </div>
              </div>

              <div>
                <p className="text-gray-600">અભિપ્રાયો</p>
                <p className="font-semibold">{selectedStudent.opinion}</p>
              </div>

              {selectedStudent.suggestions && (
                <div>
                  <p className="text-gray-600">સુઝાવો</p>
                  <p className="font-semibold">{selectedStudent.suggestions}</p>
                </div>
              )}

              {selectedStudent.status === "pending" && (
                <Button 
                  className="w-full"
                  onClick={() => setEditingStatus({ id: selectedStudent.id, status: "pending", comment: "" })}
                >
                  સ્થિતિ બદલો
                </Button>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Status Update Dialog */}
      {editingStatus && (
        <Dialog open={!!editingStatus} onOpenChange={() => setEditingStatus(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>સ્થિતિ બદલો</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Select value={editingStatus.status} onValueChange={(status) => 
                setEditingStatus({ ...editingStatus, status })
              }>
                <SelectTrigger>
                  <SelectValue placeholder="સ્થિતિ પસંદ કરો" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="approved">મંજૂર</SelectItem>
                  <SelectItem value="rejected">નકારવો</SelectItem>
                </SelectContent>
              </Select>

              <Textarea 
                placeholder="વધુ ટીપ્પણી (વૈકલ્પિક)"
                value={editingStatus.comment}
                onChange={(e) => setEditingStatus({ ...editingStatus, comment: e.target.value })}
              />

              <div className="flex gap-2">
                <Button 
                  variant="outline"
                  onClick={() => setEditingStatus(null)}
                >
                  રદ કરો
                </Button>
                <Button 
                  onClick={() => updateStatusMutation.mutate(editingStatus)}
                  disabled={updateStatusMutation.isPending}
                >
                  {updateStatusMutation.isPending ? "અપડેટ થઈ રહ્યું..." : "સાચવો"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
