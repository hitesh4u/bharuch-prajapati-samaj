import { useTranslation } from "react-i18next";
import { Member, SearchMember } from "../../../shared/schema";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Phone, Mail, Book, Briefcase, MapPin, Droplet } from "lucide-react";

interface MemberListProps {
  searchCriteria: SearchMember;
}

interface BloodTypeDisplayProps {
  bloodType: string;
}

function BloodTypeDisplay({ bloodType }: BloodTypeDisplayProps) {
  if (!bloodType) return null;
  
  let bgColor;
  switch (bloodType.toUpperCase()) {
    case 'A+': case 'A-':
      bgColor = 'bg-blue-500';
      break;
    case 'B+': case 'B-':
      bgColor = 'bg-purple-500';
      break;
    case 'AB+': case 'AB-':
      bgColor = 'bg-indigo-500';
      break;
    case 'O+': case 'O-':
      bgColor = 'bg-red-500';
      break;
    default:
      bgColor = 'bg-gray-500';
  }
  
  return (
    <Badge className={`${bgColor} text-white flex items-center gap-1`}>
      <Droplet className="h-3 w-3" />
      {bloodType.toUpperCase()}
    </Badge>
  );
}

export default function MemberList({ searchCriteria }: MemberListProps) {
  const { t } = useTranslation();
  
  const { data: members, isLoading, error } = useQuery({
    queryKey: ["/api/members/search", searchCriteria],
    queryFn: async () => {
      const response = await fetch("/api/members/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(searchCriteria),
        credentials: "include"
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to search members");
      }
      
      return await response.json();
    },
    enabled: Object.values(searchCriteria).some(val => val && val.length > 0),
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t("Members")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="flex flex-col space-y-2">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-12 w-full" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t("Members")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-red-50 p-4 rounded-md text-red-800">
            {t("Error loading members")}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!members || members.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t("Members")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-50 p-4 rounded-md text-gray-800">
            {t("No members found matching your search criteria.")}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("Members")} ({members.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("Name")}</TableHead>
                <TableHead>{t("Father's Name")}</TableHead>
                <TableHead>{t("Contact")}</TableHead>
                <TableHead>{t("Education/Business")}</TableHead>
                <TableHead>{t("Native Place")}</TableHead>
                <TableHead>{t("Blood Group")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((member) => (
                <TableRow key={member.id}>
                  <TableCell className="font-medium">
                    <div className="flex flex-col">
                      <span className="font-semibold">{member.nameEng}</span>
                      <span className="text-sm text-gray-500">{member.nameGuj}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span>{member.fatherNameEng}</span>
                      <span className="text-sm text-gray-500">{member.fatherNameGuj}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      {member.mobileNo && (
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3" /> {member.mobileNo}
                        </span>
                      )}
                      {member.email && (
                        <span className="flex items-center gap-1">
                          <Mail className="h-3 w-3" /> {member.email}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      {member.education && (
                        <span className="flex items-center gap-1">
                          <Book className="h-3 w-3" /> {member.education}
                        </span>
                      )}
                      {member.business && (
                        <span className="flex items-center gap-1">
                          <Briefcase className="h-3 w-3" /> {member.business}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {member.nativePlace && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {member.nativePlace}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <BloodTypeDisplay bloodType={member.bloodGroup || ""} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}