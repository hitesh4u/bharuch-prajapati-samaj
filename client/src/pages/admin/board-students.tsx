import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { GraduationCap, Phone, MapPin, BookOpen, FileSpreadsheet, User } from "lucide-react";
import * as XLSX from "xlsx";

interface BoardStudent {
  id: number;
  name: string;
  fatherName: string;
  surname: string;
  mobileNo: string;
  std: string;
  board: string;
  address: string;
  areaTaluka: string;
  higherStudyGoal?: string;
  societyOpinion?: string;
  createdAt: string;
}

export default function BoardStudentsAdmin() {
  const { toast } = useToast();

  const { data: students, isLoading } = useQuery<BoardStudent[]>({
    queryKey: ["/api/board-students"],
  });

  const exportToExcel = () => {
    if (!students || students.length === 0) {
      toast({
        title: "કોઈ ડેટા નથી",
        description: "Export કરવા માટે કોઈ રેકોર્ડ નથી",
        variant: "destructive",
      });
      return;
    }

    const exportData = students.map((s, index) => ({
      "ક્રમ": index + 1,
      "નામ": s.name,
      "પિતાનું નામ": s.fatherName,
      "અટક": s.surname,
      "મોબાઈલ નં.": s.mobileNo,
      "ધોરણ": s.std,
      "બોર્ડ": s.board,
      "સરનામું": s.address,
      "વિસ્તાર/તાલુકો": s.areaTaluka,
      "ઉચ્ચ અભ્યાસ ધ્યેય": s.higherStudyGoal || "-",
      "સમાજ માટે અભિપ્રાય": s.societyOpinion || "-",
      "નોંધણી તારીખ": new Date(s.createdAt).toLocaleDateString('gu-IN'),
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "બોર્ડ વિદ્યાર્થીઓ");
    
    const colWidths = [
      { wch: 5 },   // ક્રમ
      { wch: 20 },  // નામ
      { wch: 20 },  // પિતાનું નામ
      { wch: 15 },  // અટક
      { wch: 15 },  // મોબાઈલ
      { wch: 8 },   // ધોરણ
      { wch: 15 },  // બોર્ડ
      { wch: 40 },  // સરનામું
      { wch: 20 },  // વિસ્તાર
      { wch: 40 },  // ધ્યેય
      { wch: 40 },  // અભિપ્રાય
      { wch: 15 },  // તારીખ
    ];
    worksheet["!cols"] = colWidths;

    const fileName = `બોર્ડ_વિદ્યાર્થીઓ_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, fileName);

    toast({
      title: "Excel ડાઉનલોડ થયું",
      description: `${students.length} રેકોર્ડ export થયા`,
    });
  };

  const std10Count = students?.filter(s => s.std === "10").length || 0;
  const std12Count = students?.filter(s => s.std === "12").length || 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <GraduationCap className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">બોર્ડ વિદ્યાર્થી નોંધણી</h1>
            <p className="text-gray-600">ધોરણ 10/12 બોર્ડ પરીક્ષા નોંધણી યાદી</p>
          </div>
        </div>
        <Button onClick={exportToExcel} variant="outline" className="gap-2">
          <FileSpreadsheet className="h-4 w-4" />
          Excel માં Export કરો
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="text-2xl font-bold">{students?.length || 0}</div>
            <p className="text-gray-600 text-sm">કુલ નોંધણી</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="text-2xl font-bold text-blue-600">{std10Count}</div>
            <p className="text-gray-600 text-sm">ધોરણ 10</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="text-2xl font-bold text-green-600">{std12Count}</div>
            <p className="text-gray-600 text-sm">ધોરણ 12</p>
          </CardContent>
        </Card>
      </div>

      {isLoading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2">લોડ થઈ રહ્યું છે...</p>
        </div>
      ) : !students || students.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            કોઈ નોંધણી નથી
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {students.map((student) => (
            <Card key={student.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-4">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-lg font-semibold">
                        {student.name} {student.surname}
                      </h3>
                      <Badge variant="outline">ધો. {student.std}</Badge>
                      <Badge className="bg-blue-500">{student.board}</Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        <span>પિતા: {student.fatherName}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Phone className="h-4 w-4" />
                        <span>{student.mobileNo}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        <span>{student.areaTaluka}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <BookOpen className="h-4 w-4" />
                        <span className="truncate">{student.address}</span>
                      </div>
                    </div>

                    {student.higherStudyGoal && (
                      <div className="text-sm">
                        <span className="font-medium">ઉચ્ચ અભ્યાસ ધ્યેય:</span>{" "}
                        <span className="text-gray-600">{student.higherStudyGoal}</span>
                      </div>
                    )}

                    {student.societyOpinion && (
                      <div className="text-sm">
                        <span className="font-medium">સમાજ માટે અભિપ્રાય:</span>{" "}
                        <span className="text-gray-600">{student.societyOpinion}</span>
                      </div>
                    )}
                  </div>

                  <div className="text-sm text-gray-500">
                    {new Date(student.createdAt).toLocaleDateString('gu-IN')}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
