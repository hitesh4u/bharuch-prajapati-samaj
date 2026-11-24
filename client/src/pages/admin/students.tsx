import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { RegistrationCard } from "@/components/students/registration-card";
import {
  ALL_MONTHS, ALL_YEARS, RegistrationCalendar,
  currentRegistrationYear, formatRegistrationDate, groupRegistrations,
} from "@/components/students/registration-calendar";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Users, CheckCircle, Clock, XCircle, Download, Eye, FileJson } from "lucide-react";
import { useMemo, useState } from "react";
import * as XLSX from "xlsx";

interface StudentReg {
  id: number;
  name: string;
  surname: string;
  email?: string;
  fatherName: string;
  mobileNo: string;
  address: string;
  grade: string;
  branchName?: string;
  boardUniversity: string;
  totalMarks?: number;
  obtainedMarks?: number;
  percentage: number;
  marksheetUrl?: string;
  status: string;
  opinion: string;
  suggestions?: string;
  adminComment?: string;
  createdAt: string | null;
}

export default function StudentAdmin() {
  const [year, setYear] = useState(currentRegistrationYear);
  const [month, setMonth] = useState(ALL_MONTHS);
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const [editingStatus, setEditingStatus] = useState<{ id: number; status: string; comment: string } | null>(null);
  const [viewingImage, setViewingImage] = useState<string | null>(null);
  const [imageLoadError, setImageLoadError] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: students, isLoading, isError, refetch } = useQuery<StudentReg[]>({
    queryKey: ["/api/student-registrations/admin"],
    gcTime: 0,
  });

  const calendar = useMemo(() => {
    const { periods, undated } = groupRegistrations(students ?? []);
    const currentYear = Number(currentRegistrationYear());
    const yearCounts = new Map<string, number>();
    periods.forEach(({ year, records }) => yearCounts.set(year, (yearCounts.get(year) ?? 0) + records.length));
    const years = [...new Set([
      ...yearCounts.keys(),
      String(currentYear - 1), String(currentYear), String(currentYear + 1),
    ])].sort((a, b) => Number(b) - Number(a));
    return { periods, undated, years, yearCounts };
  }, [students]);

  const monthCounts = new Map(calendar.periods
    .filter((period) => period.year === year)
    .map((period) => [period.month, period.records.length] as const));
  const visibleGroups = calendar.periods.filter((period) =>
    year === ALL_YEARS || (period.year === year && (month === ALL_MONTHS || period.month === month))
  );
  const groups = year === ALL_YEARS && calendar.undated.length > 0
    ? [...visibleGroups, { key: "undated", label: "તારીખ વગરની નોંધણીઓ", records: calendar.undated }]
    : visibleGroups;
  const visibleStudents = groups.flatMap((group) => group.records);
  const selectedStudent = students?.find((student) => student.id === selectedStudentId);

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

  const deleteRecordMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("DELETE", `/api/student-registrations/${id}`, {});
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/student-registrations/admin"] });
      setSelectedStudentId(null);
      toast({
        title: "સફળતા",
        description: "રેકોર્ડ કાઢી નાખવામાં આવ્યું",
      });
    },
    onError: () => {
      toast({
        title: "ભૂલ",
        description: "રેકોર્ડ કાઢી નાખતા સમયે ભૂલ આવી",
        variant: "destructive",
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

  if (isError) {
    return (
      <div className="space-y-4 p-6 text-center">
        <p role="alert">નોંધણીઓ લોડ થઈ શકી નથી.</p>
        <Button onClick={() => refetch()}>ફરી પ્રયત્ન કરો</Button>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">છાત્ર વૃત્તિ વહીવટ</h1>
          <p className="text-gray-600 mt-1">વર્ષ અને મહિના પ્રમાણે નોંધણીઓ જુઓ અને મંજૂર કરો.</p>
        </div>
        <div className="flex items-center gap-3">
          {visibleStudents.length > 0 && (
            <Button 
              onClick={() => {
                const wb = XLSX.utils.book_new();
                const ws = XLSX.utils.json_to_sheet(visibleStudents.map((s) => ({
                  "નામ": s.name,
                  "અટક": s.surname,
                  "ઈમેલ": s.email || "",
                  "પિતાનું નામ": s.fatherName,
                  "મોબાઇલ નો": s.mobileNo,
                  "સરનામું": s.address,
                  "ધોરણ": s.grade,
                  "બોર્ડ/યુનિવર્સિટી": s.boardUniversity,
                  "કુલ માર્કસ": s.totalMarks,
                  "મેળવેલા માર્કસ": s.obtainedMarks,
                  "ટકાવારી": s.percentage,
                  "સ્થિતિ": s.status,
                  "તારીખ": formatRegistrationDate(s.createdAt)
                })));
                XLSX.utils.book_append_sheet(wb, ws, "છાત્રો");
                const period = year === ALL_YEARS ? "all-years" : month === ALL_MONTHS ? year : `${year}-${month}`;
                XLSX.writeFile(wb, `students_${period}.xlsx`);
              }}
              className="flex items-center gap-2"
              variant="outline"
            >
              <FileJson className="h-4 w-4" />
              પસંદ કરેલી નોંધણીઓ Excel માં
            </Button>
          )}
          <Badge variant="outline" className="px-3 py-2 text-sm" aria-live="polite">
            <Users className="h-4 w-4 mr-2" />
            દેખાતી નોંધણીઓ: {visibleStudents.length} / {students?.length ?? 0}
          </Badge>
        </div>
      </div>

      <RegistrationCalendar
        years={calendar.years}
        year={year}
        month={month}
        yearCounts={calendar.yearCounts}
        monthCounts={monthCounts}
        onYearChange={(nextYear) => {
          setYear(nextYear);
          setMonth(ALL_MONTHS);
        }}
        onMonthChange={setMonth}
      />

      {groups.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Users className="h-16 w-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-semibold mb-2">કોઈ નોંધણી નથી</h3>
              <p className="text-gray-600">
                {students?.length ? "પસંદ કરેલા સમયગાળામાં કોઈ નોંધણી નથી." : "હજુ સુધી કોઈ છાત્રે નોંધણી કરી નથી."}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-7">
          {groups.map((group) => (
            <section key={group.key} className="space-y-3" aria-labelledby={`registration-${group.key}`}>
              <div className="flex flex-wrap items-center gap-2 border-b pb-2">
                <h2 id={`registration-${group.key}`} className="text-lg font-semibold">{group.label}</h2>
                <Badge variant="secondary">{group.records.length}</Badge>
              </div>
              <div className="grid gap-4">
                {group.records.map((student) => (
                  <RegistrationCard
                    key={student.id}
                    student={student}
                    statusBadge={getStatusBadge(student.status)}
                    deleting={deleteRecordMutation.isPending}
                    onDetails={() => {
                      setImageLoadError(null);
                      setSelectedStudentId(student.id);
                    }}
                    onStatus={student.status === "pending"
                      ? () => setEditingStatus({ id: student.id, status: "pending", comment: "" })
                      : undefined}
                    onDelete={() => {
                      if (confirm(`શું તમે ${student.name}નું રેકોર્ડ કાઢી નાખવા માંગો છો?`)) {
                        deleteRecordMutation.mutate(student.id);
                      }
                    }}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Detail Dialog */}
      {selectedStudent && (
        <Dialog open={!!selectedStudent} onOpenChange={() => setSelectedStudentId(null)}>
          <DialogContent className="max-w-4xl max-h-screen overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl">{selectedStudent.name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 text-sm">
              {/* Personal Info */}
              <div>
                <h3 className="font-bold text-lg mb-3">વ્યક્તિગત માહિતી</h3>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded">
                  <div>
                    <p className="text-gray-600">નામ</p>
                    <p className="font-semibold">{selectedStudent.name}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">અટક</p>
                    <p className="font-semibold">{selectedStudent.surname}</p>
                  </div>
                  {selectedStudent.email && (
                    <div>
                      <p className="text-gray-600">ઈમેલ</p>
                      <p className="font-semibold">{selectedStudent.email}</p>
                    </div>
                  )}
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
                </div>
              </div>

              {/* Education Info */}
              <div>
                <h3 className="font-bold text-lg mb-3">શૈક્ષણિક માહિતી</h3>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded">
                  <div>
                    <p className="text-gray-600">ધોરણ</p>
                    <p className="font-semibold">{selectedStudent.grade}</p>
                  </div>
                  {selectedStudent.branchName && (
                    <div>
                      <p className="text-gray-600">શાખા</p>
                      <p className="font-semibold">{selectedStudent.branchName}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-gray-600">બોર્ડ/યુનિવર્સિટી</p>
                    <p className="font-semibold">{selectedStudent.boardUniversity}</p>
                  </div>
                  {selectedStudent.totalMarks && (
                    <div>
                      <p className="text-gray-600">કુલ માર્કસ</p>
                      <p className="font-semibold">{selectedStudent.totalMarks}</p>
                    </div>
                  )}
                  {selectedStudent.obtainedMarks && (
                    <div>
                      <p className="text-gray-600">મેળવેલા માર્કસ</p>
                      <p className="font-semibold">{selectedStudent.obtainedMarks}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-gray-600">ટકાવારી</p>
                    <p className="font-semibold text-lg text-blue-600">{selectedStudent.percentage}%</p>
                  </div>
                </div>
              </div>

              {/* Marksheet Upload */}
              {selectedStudent.marksheetUrl && (
                <div>
                  <h3 className="font-bold text-lg mb-3">માર્ક શીટ</h3>
                  <div className="bg-gray-50 p-4 rounded">
                    {selectedStudent.marksheetUrl.startsWith("data:application/pdf;base64,") ? (
                      <a href={selectedStudent.marksheetUrl} download={`marksheet-${selectedStudent.id}.pdf`} className="flex items-center gap-1 text-blue-600 hover:underline">
                        <Download className="h-4 w-4" />
                        PDF ડાઉનલોડ કરો
                      </a>
                    ) : (selectedStudent.marksheetUrl.includes('data:image') || selectedStudent.marksheetUrl.includes('.pdf') || selectedStudent.marksheetUrl.includes('.jpg') || selectedStudent.marksheetUrl.includes('.jpeg') || selectedStudent.marksheetUrl.includes('.png')) ? (
                      <div className="space-y-2">
                        {selectedStudent.marksheetUrl.includes('data:image') ? (
                          <>
                            <div className="flex gap-2">
                              <Button 
                                size="sm"
                                onClick={() => {
                                  setViewingImage(selectedStudent.marksheetUrl || null);
                                  setImageLoadError(null);
                                }}
                                className="flex items-center gap-2"
                              >
                                <Eye className="h-4 w-4" />
                                જુઓ
                              </Button>
                            </div>
                            <div className="mt-2">
                              <img 
                                src={selectedStudent.marksheetUrl} 
                                alt="Marksheet" 
                                className="max-w-full h-auto max-h-64 rounded border"
                                onError={(e) => {
                                  console.error("Failed to load marksheet image:", selectedStudent.marksheetUrl);
                                  setImageLoadError("ફાઇલ લોડ કરી શક્યું નહીં");
                                }}
                                onLoad={() => setImageLoadError(null)}
                              />
                              {imageLoadError && <p className="text-red-600 text-sm mt-2">{imageLoadError}</p>}
                            </div>
                          </>
                        ) : selectedStudent.marksheetUrl.includes('.pdf') ? (
                          <div className="flex items-center gap-3">
                            <p className="text-gray-600">PDF ફાઇલ:</p>
                            <a href={selectedStudent.marksheetUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline flex items-center gap-1">
                              <Download className="h-4 w-4" />
                              ડાઉનલોડ કરો
                            </a>
                          </div>
                        ) : (
                          <>
                            <div className="flex gap-2">
                              <Button 
                                size="sm"
                                onClick={() => {
                                  setViewingImage(selectedStudent.marksheetUrl || null);
                                  setImageLoadError(null);
                                }}
                                className="flex items-center gap-2"
                              >
                                <Eye className="h-4 w-4" />
                                જુઓ
                              </Button>
                              <a href={selectedStudent.marksheetUrl} target="_blank" rel="noopener noreferrer">
                                <Button size="sm" variant="outline" className="flex items-center gap-2">
                                  <Download className="h-4 w-4" />
                                  ડાઉનલોડ કરો
                                </Button>
                              </a>
                            </div>
                            <div className="mt-2">
                              <img 
                                src={selectedStudent.marksheetUrl} 
                                alt="Marksheet" 
                                className="max-w-full h-auto max-h-64 rounded border"
                                onError={(e) => {
                                  console.error("Failed to load marksheet image:", selectedStudent.marksheetUrl);
                                  setImageLoadError("ફાઇલ લોડ કરી શક્યું નહીં");
                                }}
                                onLoad={() => setImageLoadError(null)}
                              />
                              {imageLoadError && <p className="text-red-600 text-sm mt-2">{imageLoadError}</p>}
                            </div>
                          </>
                        )}
                      </div>
                    ) : (
                      <p className="text-gray-600 break-all text-sm">{selectedStudent.marksheetUrl}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Opinion & Suggestions */}
              <div>
                <h3 className="font-bold text-lg mb-3">અભિપ્રાયો અને સુઝાવો</h3>
                <div className="space-y-4">
                  <div className="bg-gray-50 p-4 rounded">
                    <p className="text-gray-600 mb-2">સમાજ વિષે અભિપ્રાયો</p>
                    <p className="font-semibold text-justify">{selectedStudent.opinion}</p>
                  </div>
                  {selectedStudent.suggestions && (
                    <div className="bg-gray-50 p-4 rounded">
                      <p className="text-gray-600 mb-2">સુઝાવો</p>
                      <p className="font-semibold text-justify">{selectedStudent.suggestions}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Status Section */}
              <div>
                <h3 className="font-bold text-lg mb-3">સ્થિતિ અને ટીપ્પણીઓ</h3>
                <div className="bg-gray-50 p-4 rounded space-y-3">
                  <div className="flex items-center gap-2">
                    <p className="text-gray-600">સ્થિતિ:</p>
                    {getStatusBadge(selectedStudent.status)}
                  </div>
                  {selectedStudent.adminComment && (
                    <div>
                      <p className="text-gray-600 mb-1">વહીવટ ટીપ્પણી:</p>
                      <p className="font-semibold bg-white p-2 rounded border-l-4 border-blue-500">{selectedStudent.adminComment}</p>
                    </div>
                  )}
                  {selectedStudent.status === "pending" && (
                    <Button 
                      className="w-full mt-4"
                      onClick={() => setEditingStatus({ id: selectedStudent.id, status: "pending", comment: "" })}
                    >
                      સ્થિતિ બદલો
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Image Viewer Dialog */}
      {viewingImage && (
        <Dialog open={!!viewingImage} onOpenChange={() => setViewingImage(null)}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>માર્ક શીટ જુઓ</DialogTitle>
            </DialogHeader>
            <img src={viewingImage} alt="Marksheet Full View" className="w-full h-auto rounded" />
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
