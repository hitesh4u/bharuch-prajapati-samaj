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
import { Loader2, ChevronDown } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import type { CareerGuidanceRegistration } from "@shared/schema";
import { useState } from "react";

export default function AdminCareerGuidance() {
  const { user } = useAuth();
  const [expandedId, setExpandedId] = useState<number | null>(null);

  // Query to fetch career guidance registrations
  const { data: registrations, isLoading } = useQuery<CareerGuidanceRegistration[]>({
    queryKey: ["/api/admin/career-guidance/registrations"],
    queryFn: async () => {
      const res = await fetch("/api/admin/career-guidance/registrations");
      if (!res.ok) throw new Error("Failed to fetch registrations");
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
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
                <TableHead>Age</TableHead>
                <TableHead>Standard</TableHead>
                <TableHead>School</TableHead>
                <TableHead>Contact Info</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Academic Details</TableHead>
                <TableHead>Career Interests</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {registrations?.map((registration) => (
                <TableRow key={registration.id}>
                  <TableCell>{registration.name}</TableCell>
                  <TableCell>{registration.age}</TableCell>
                  <TableCell>
                    {registration.standard}
                    {registration.stream && ` (${registration.stream})`}
                  </TableCell>
                  <TableCell>{registration.currentSchool}</TableCell>
                  <TableCell>
                    <div>
                      <div>{registration.mobileNo}</div>
                      {registration.email && (
                        <div className="text-sm text-muted-foreground">
                          {registration.email}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{registration.location}</TableCell>
                  <TableCell>
                    {registration.lastExamPercentage || "Not specified"}
                  </TableCell>
                  <TableCell>
                    {registration.careerInterests?.join(", ") || "Not specified"}
                  </TableCell>
                  <TableCell>
                    <Collapsible>
                      <CollapsibleTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <ChevronDown className="h-4 w-4" />
                        </Button>
                      </CollapsibleTrigger>
                      <CollapsibleContent className="space-y-2">
                        <div className="rounded-md bg-muted p-4 text-sm">
                          <h4 className="font-medium mb-2">Detailed Information</h4>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <h5 className="font-medium">Parent Details</h5>
                              <p>Name: {registration.parentName}</p>
                              <p>Contact: {registration.parentMobileNo}</p>
                            </div>

                            <div>
                              <h5 className="font-medium">Academic Strengths</h5>
                              <p>Strong in: {registration.strongSubjects?.join(", ") || "Not specified"}</p>
                              <p>Needs improvement: {registration.weakSubjects?.join(", ") || "Not specified"}</p>
                            </div>

                            <div>
                              <h5 className="font-medium">Extra Activities</h5>
                              <p>Hobbies: {registration.hobbies?.join(", ") || "Not specified"}</p>
                              <p>Achievements: {registration.achievements?.join(", ") || "Not specified"}</p>
                            </div>

                            <div>
                              <h5 className="font-medium">Additional Info</h5>
                              <p>Languages: {registration.languagesKnown?.join(", ") || "Not specified"}</p>
                              <p>Computer Skills: {registration.computerSkills || "Not specified"}</p>
                              <p>Health Issues: {registration.healthIssues || "None"}</p>
                            </div>
                          </div>

                          <div className="mt-4">
                            <h5 className="font-medium">Career Goals</h5>
                            <p>Interest Reason: {registration.reasonForInterest}</p>
                            <p>Higher Education: {registration.higherEducationGoal}</p>
                            <p>Counseling Expectations: {registration.expectationsFromCounseling}</p>
                          </div>

                          {registration.parentsFeedback && (
                            <div className="mt-4">
                              <h5 className="font-medium">Parent's Feedback</h5>
                              <p>{registration.parentsFeedback}</p>
                            </div>
                          )}
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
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