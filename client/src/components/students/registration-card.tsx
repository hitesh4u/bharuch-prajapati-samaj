import type { ReactNode } from "react";
import type { StudentRegistration } from "@shared/schema";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRegistrationDate } from "./registration-calendar";

interface RegistrationCardProps {
  student: Pick<StudentRegistration, "name" | "fatherName" | "mobileNo" | "grade" | "percentage"> & {
    createdAt: string | null;
  };
  statusBadge: ReactNode;
  deleting: boolean;
  onDetails: () => void;
  onStatus?: () => void;
  onDelete: () => void;
}

export function RegistrationCard({ student, statusBadge, deleting, onDetails, onStatus, onDelete }: RegistrationCardProps) {
  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-lg">{student.name}</CardTitle>
            <p className="mt-1 text-sm text-gray-600">પિતા: {student.fatherName}</p>
          </div>
          {statusBadge}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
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
            <p className="font-semibold">{formatRegistrationDate(student.createdAt)}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={onDetails}>વધુ વિગતો જુઓ</Button>
          {onStatus && <Button variant="outline" onClick={onStatus}>સ્થિતિ બદલો</Button>}
          <Button variant="destructive" disabled={deleting} onClick={onDelete}>
            <Trash2 className="mr-2 h-4 w-4" />
            કાઢી નાખો
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
