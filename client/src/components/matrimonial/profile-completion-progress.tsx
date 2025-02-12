import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Trophy, Star, CheckCircle2, CircleDashed } from "lucide-react";
import { motion } from "framer-motion";
import type { InsertMatrimonialProfile } from "@shared/schema";
import { cn } from "@/lib/utils";

interface ProfileCompletionProps {
  profile: Partial<InsertMatrimonialProfile>;
}

// Required sections that must be filled
const requiredSections = [
  {
    name: "Basic Info",
    fields: ["name", "gender", "birthDate", "birthTime", "height", "weight", "bloodGroup"],
    badge: "Identity Master",
    Icon: CheckCircle2,
  },
  {
    name: "Personal Details",
    fields: ["education", "occupation", "income", "location", "maritalStatus"],
    badge: "Life Achiever",
    Icon: Star,
  },
  {
    name: "About & Expectations",
    fields: ["about", "expectations", "contact", "email"],
    badge: "Self Explorer",
    Icon: CircleDashed,
  },
] as const;

// Optional section for family info
const familySection = {
  name: "Family Info",
  fields: ["fatherName", "fatherOccupation", "motherName", "motherOccupation"],
  optionalFields: ["siblings"], // siblings is optional
  badge: "Family Bond",
  Icon: Trophy,
} as const;

export default function ProfileCompletionProgress({ profile }: ProfileCompletionProps) {
  const calculateSectionCompletion = (
    fields: readonly (keyof InsertMatrimonialProfile)[],
    optionalFields: readonly (keyof InsertMatrimonialProfile)[] = []
  ) => {
    const requiredFieldsCompletion = fields.filter(
      field => profile[field] && 
      (typeof profile[field] === 'string' ? profile[field].trim().length > 0 : true)
    ).length;

    const optionalFieldsCompletion = optionalFields.filter(
      field => {
        if (field === 'siblings') {
          // Consider siblings field complete if it's either undefined/empty (no siblings)
          // or if it has valid entries
          return !profile[field] || 
            (Array.isArray(profile[field]) && profile[field].length > 0 && 
             profile[field].every(sibling => 
               sibling.name && sibling.occupation !== undefined && 
               sibling.isMarried !== undefined
             ));
        }
        return true; // Other optional fields are considered complete by default
      }
    ).length;

    const totalFields = fields.length;
    const completedFields = requiredFieldsCompletion + optionalFieldsCompletion;

    return (completedFields / totalFields) * 100;
  };

  const calculateTotalCompletion = () => {
    const requiredSectionsCompletion = requiredSections.reduce((total, section) => {
      return total + calculateSectionCompletion(section.fields);
    }, 0);

    const familySectionCompletion = calculateSectionCompletion(
      familySection.fields,
      familySection.optionalFields
    );

    const totalSections = requiredSections.length + 1; // +1 for family section
    return Math.round((requiredSectionsCompletion + familySectionCompletion) / totalSections);
  };

  const totalCompletion = calculateTotalCompletion();

  const allSections = [...requiredSections, familySection];

  return (
    <div className="space-y-6 p-6 bg-white rounded-lg shadow-lg">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Profile Completion</h3>
        <div className="flex items-center gap-2">
          <Trophy className={cn(
            "h-5 w-5",
            totalCompletion === 100 ? "text-yellow-500" : "text-gray-300"
          )} />
          <span className="font-medium">{totalCompletion}%</span>
        </div>
      </div>

      <Progress value={totalCompletion} className="h-2" />

      <div className="grid gap-4 mt-4">
        {allSections.map((section, index) => {
          const completion = calculateSectionCompletion(
            section.fields,
            'optionalFields' in section ? section.optionalFields : []
          );
          const isComplete = completion === 100;

          return (
            <motion.div
              key={section.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <section.Icon className={cn(
                    "h-5 w-5",
                    isComplete ? "text-green-500" : "text-gray-400"
                  )} />
                  <div>
                    <h4 className="font-medium">{section.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {completion.toFixed(0)}% Complete
                    </p>
                  </div>
                </div>
                {isComplete && (
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    {section.badge}
                  </Badge>
                )}
              </div>
              <Progress value={completion} className="h-1 mt-2" />
            </motion.div>
          );
        })}
      </div>

      {totalCompletion === 100 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center justify-center p-4 bg-yellow-50 rounded-lg border border-yellow-200"
        >
          <Trophy className="h-6 w-6 text-yellow-500 mr-2" />
          <p className="font-medium text-yellow-800">
            Congratulations! Your profile is complete!
          </p>
        </motion.div>
      )}
    </div>
  );
}