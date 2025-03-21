import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import type { CareerGuidanceRegistration } from "@shared/schema";

export default function AdminCareerGuidance() {
  const { user } = useAuth();

  // Query to fetch career guidance registrations
  const { data: registrations, isLoading, error } = useQuery<CareerGuidanceRegistration[]>({
    queryKey: ["/api/admin/career-guidance/registrations"],
    enabled: !!user && user.role === "admin",
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive" className="mb-4">
        <AlertDescription>
          Failed to load registrations. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="container py-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Career Guidance Registrations</h1>
          <p className="text-muted-foreground mt-1">
            View and manage student registrations for career guidance program
          </p>
        </div>

        <Card className="p-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Standard</TableHead>
                <TableHead>Mobile No</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Address</TableHead>
                <TableHead>Accompanying Members</TableHead>
                <TableHead>Higher Education Goal</TableHead>
                <TableHead>Society Opinion</TableHead>
                <TableHead>Registration Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {registrations?.map((registration) => (
                <TableRow key={registration.id}>
                  <TableCell>{registration.name}</TableCell>
                  <TableCell>{registration.standard}</TableCell>
                  <TableCell>{registration.mobileNo}</TableCell>
                  <TableCell>{registration.location}</TableCell>
                  <TableCell>{registration.address}</TableCell>
                  <TableCell>{registration.accompanyingMembers}</TableCell>
                  <TableCell>{registration.higherEducationGoal}</TableCell>
                  <TableCell>{registration.societyOpinion}</TableCell>
                  <TableCell>
                    {new Date(registration.registeredAt).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
}