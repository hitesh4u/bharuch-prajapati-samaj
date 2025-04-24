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
  // Ensure profile exists, otherwise use an empty object
  const safeProfile = profile || {};
  
  const calculateSectionCompletion = (
    fields: readonly (keyof InsertMatrimonialProfile)[],
    optionalFields: readonly (keyof InsertMatrimonialProfile)[] = []
  ) => {
    const requiredFieldsCompletion = fields.filter(
      field => safeProfile[field] && 
      (typeof safeProfile[field] === 'string' ? safeProfile[field].trim().length > 0 : true)
    ).length;

    const optionalFieldsCompletion = optionalFields.filter(
      field => {
        if (field === 'siblings') {
          // Consider siblings field complete if it's either undefined/empty (no siblings)
          // or if it has valid entries
          return !safeProfile[field] || 
            (Array.isArray(safeProfile[field]) && safeProfile[field].length > 0 && 
             safeProfile[field].every(sibling => 
               sibling && sibling.name && sibling.occupation !== undefined && 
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
    <div className="space-y-6 p-6 bg-white rounded-xl shadow-lg border border-indigo-100">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
            <Trophy className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-semibold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-700">
            Profile Completion
          </h3>
        </div>
        <div className="flex items-center gap-2 bg-indigo-50 py-1 px-3 rounded-full">
          <Trophy className={cn(
            "h-5 w-5",
            totalCompletion === 100 ? "text-yellow-500" : "text-indigo-500"
          )} />
          <span className="font-medium text-indigo-900">{totalCompletion}%</span>
        </div>
      </div>

      <div className="relative pt-1">
        <div className="overflow-hidden h-3 text-xs flex rounded-full bg-indigo-100">
          <div 
            style={{ width: `${totalCompletion}%` }}
            className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-500 ease-in-out"
          ></div>
        </div>
      </div>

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
              <div className={cn(
                "flex items-center justify-between p-4 rounded-lg",
                isComplete ? "bg-indigo-50/70" : "bg-gray-50"
              )}>
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "p-1.5 rounded-full",
                    isComplete ? "bg-indigo-100" : "bg-gray-100"
                  )}>
                    <section.Icon className={cn(
                      "h-4 w-4",
                      isComplete ? "text-indigo-600" : "text-gray-400"
                    )} />
                  </div>
                  <div>
                    <h4 className={cn(
                      "font-medium",
                      isComplete ? "text-indigo-900" : "text-gray-700"
                    )}>{section.name}</h4>
                    <p className={cn(
                      "text-xs",
                      isComplete ? "text-indigo-600" : "text-gray-500"
                    )}>
                      {completion.toFixed(0)}% Complete
                    </p>
                  </div>
                </div>
                {isComplete && (
                  <Badge className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-700 transition-all duration-300">
                    {section.badge}
                  </Badge>
                )}
              </div>
              <div className="relative pt-1">
                <div className="overflow-hidden h-1.5 text-xs flex rounded-full bg-gray-100">
                  <div 
                    style={{ width: `${completion}%` }}
                    className={cn(
                      "shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center transition-all duration-500 ease-in-out",
                      isComplete ? "bg-gradient-to-r from-indigo-500 to-purple-600" : "bg-gray-300"
                    )}
                  ></div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {totalCompletion === 100 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative overflow-hidden flex items-center justify-center p-6 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-lg border border-indigo-200"
        >
          <div className="absolute top-0 left-0 w-full h-full bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTYiIGhlaWdodD0iNTYiIHZpZXdCb3g9IjAgMCA1NiA1NiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjggMjZDMjcuMTY4IDI2IDI2LjUgMjYuNjY4IDI2LjUgMjcuNUMyNi41IDI4LjMzMiAyNy4xNjggMjkgMjggMjlDMjguODMyIDI5IDI5LjUgMjguMzMyIDI5LjUgMjcuNUMyOS41IDI2LjY2OCAyOC44MzIgMjYgMjggMjZaIiBmaWxsPSIjNjM2NkYxIiBmaWxsLW9wYWNpdHk9IjAuMiIvPjwvc3ZnPg==')]"></div>
          <div className="flex items-center bg-white/90 backdrop-blur-sm py-4 px-6 rounded-full shadow-lg">
            <div className="mr-4 p-2 bg-gradient-to-br from-yellow-400 to-amber-500 rounded-full">
              <Trophy className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="font-semibold text-indigo-900">
                Congratulations! Your profile is complete!
              </p>
              <p className="text-sm text-indigo-600 mt-0.5">
                You're all set to find your perfect match!
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}