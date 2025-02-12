import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Trophy, Star, CheckCircle2, CircleDashed } from "lucide-react";
import { motion } from "framer-motion";
import type { InsertMatrimonialProfile } from "@shared/schema";
import { cn } from "@/lib/utils";

interface ProfileCompletionProps {
  profile: Partial<InsertMatrimonialProfile>;
}

interface Section {
  name: string;
  fields: (keyof InsertMatrimonialProfile)[];
  badge: string;
  icon: React.ComponentType;
}

const sections: Section[] = [
  {
    name: "Basic Info",
    fields: ["name", "gender", "birthDate", "birthTime", "height", "weight", "bloodGroup"],
    badge: "Identity Master",
    icon: CheckCircle2,
  },
  {
    name: "Personal Details",
    fields: ["education", "occupation", "income", "location", "maritalStatus"],
    badge: "Life Achiever",
    icon: Star,
  },
  {
    name: "Family Info",
    fields: ["fatherName", "fatherOccupation", "motherName", "motherOccupation", "siblings"],
    badge: "Family Bond",
    icon: Trophy,
  },
  {
    name: "About & Expectations",
    fields: ["about", "expectations", "contact", "email"],
    badge: "Self Explorer",
    icon: CircleDashed,
  },
];

export default function ProfileCompletionProgress({ profile }: ProfileCompletionProps) {
  const calculateSectionCompletion = (fields: (keyof InsertMatrimonialProfile)[]) => {
    const filledFields = fields.filter(
      field => profile[field] && 
      (Array.isArray(profile[field]) ? profile[field].length > 0 : true)
    );
    return (filledFields.length / fields.length) * 100;
  };

  const calculateTotalCompletion = () => {
    const allFields = sections.flatMap(section => section.fields);
    const filledFields = allFields.filter(
      field => profile[field] && 
      (Array.isArray(profile[field]) ? profile[field].length > 0 : true)
    );
    return Math.round((filledFields.length / allFields.length) * 100);
  };

  const totalCompletion = calculateTotalCompletion();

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
        {sections.map((section, index) => {
          const completion = calculateSectionCompletion(section.fields);
          const Icon = section.icon;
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
                  <Icon className={cn(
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
