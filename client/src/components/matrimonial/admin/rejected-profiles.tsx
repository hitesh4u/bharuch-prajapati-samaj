import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { format } from "date-fns";
import { User, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import AnimatedCountBadge from "@/components/ui/animated-count-badge";

export default function RejectedProfiles() {
  const { t } = useTranslation();

  const { data: rejectedProfiles, isLoading } = useQuery({
    queryKey: ["/api/matrimonial/profiles/rejected"],
    queryFn: async () => {
      const res = await fetch("/api/matrimonial/profiles/rejected");
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <X className="h-5 w-5 text-red-500" />
          <h2 className="text-lg font-semibold">Rejected Profiles</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground mr-2">Total:</span>
          <AnimatedCountBadge count={rejectedProfiles?.length || 0} maxCount={50} />
          <span className="text-sm text-muted-foreground ml-1">profiles</span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {rejectedProfiles?.map((profile: any) => (
          <Card key={profile.id} className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                {profile.profilePhoto ? (
                  <img
                    src={profile.profilePhoto}
                    alt={profile.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                    <User className="w-6 h-6 text-gray-400" />
                  </div>
                )}
                <div>
                  <h3 className="font-medium">{profile.name}</h3>
                  <p className="text-sm text-gray-500">
                    {format(new Date(profile.createdAt), 'PPP')}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <div className="text-sm">
                <span className="font-medium">Rejection Reason: </span>
                {profile.adminComment}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">Age: </span>
                {new Date().getFullYear() - new Date(profile.birthDate).getFullYear()}
              </div>
              <div>
                <span className="font-medium">Location: </span>
                {profile.location}
              </div>
              <div>
                <span className="font-medium">Education: </span>
                {profile.education}
              </div>
              <div>
                <span className="font-medium">Occupation: </span>
                {profile.occupation}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}