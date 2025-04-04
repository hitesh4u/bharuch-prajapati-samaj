import { useState } from "react";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Trophy, Star, CheckCircle2, CircleDashed, X, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { InsertMatrimonialProfile } from "@shared/schema";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import ProfileCompletionProgress from "./profile-completion-progress";

interface FloatingProgressWidgetProps {
  profile: Partial<InsertMatrimonialProfile>;
}

// Required sections that must be filled
const requiredSections = [
  {
    name: "Basic Info",
    fields: ["name", "gender", "birthDate", "birthTime", "height", "weight", "bloodGroup"],
    Icon: CheckCircle2,
  },
  {
    name: "Personal Details",
    fields: ["education", "occupation", "income", "location", "maritalStatus"],
    Icon: Star,
  },
  {
    name: "About & Expectations",
    fields: ["about", "expectations", "contact", "email"],
    Icon: CircleDashed,
  },
] as const;

// Optional section for family info
const familySection = {
  name: "Family Info",
  fields: ["fatherName", "fatherOccupation", "motherName", "motherOccupation"],
  optionalFields: ["siblings"] as const, // siblings is optional
  Icon: Trophy,
} as const;

export default function FloatingProgressWidget({ profile }: FloatingProgressWidgetProps) {
  const [expanded, setExpanded] = useState(false);
  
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
  
  // Return a color class based on completion percentage
  const getCompletionColorClass = (percentage: number) => {
    if (percentage < 25) return "from-red-500 to-red-600";
    if (percentage < 50) return "from-orange-500 to-orange-600";
    if (percentage < 75) return "from-yellow-500 to-amber-600";
    if (percentage < 100) return "from-blue-500 to-indigo-600";
    return "from-green-500 to-emerald-600";
  };

  // Return a message based on completion percentage
  const getCompletionMessage = (percentage: number) => {
    if (percentage < 25) return "Just started";
    if (percentage < 50) return "Making progress";
    if (percentage < 75) return "Good progress";
    if (percentage < 100) return "Almost there";
    return "Complete!";
  };

  const colorClass = getCompletionColorClass(totalCompletion);
  
  return (
    <>
      {/* Floating widget */}
      <Dialog>
        <div 
          className="fixed right-0 top-1/2 transform -translate-y-1/2 z-50 flex items-center"
        >
          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 100 }}
                className="bg-white rounded-l-lg shadow-lg p-3 border border-r-0 border-gray-200 w-56"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-gray-700">Profile Completion</h3>
                    <button 
                      onClick={() => setExpanded(false)} 
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-gray-500">{getCompletionMessage(totalCompletion)}</span>
                      <span className="text-xs font-medium">{totalCompletion}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full bg-gradient-to-r ${colorClass}`}
                        style={{ width: `${totalCompletion}%` }}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    {[...requiredSections, familySection].map((section) => {
                      const completion = calculateSectionCompletion(
                        section.fields,
                        'optionalFields' in section ? section.optionalFields : []
                      );
                      
                      return (
                        <div key={section.name} className="flex items-center gap-2">
                          <section.Icon className={`h-3 w-3 ${completion === 100 ? 'text-green-500' : 'text-gray-400'}`} />
                          <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden">
                            <div 
                              className={`h-full ${completion === 100 ? 'bg-green-500' : 'bg-gray-300'}`}
                              style={{ width: `${completion}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-500">{Math.round(completion)}%</span>
                        </div>
                      );
                    })}
                  </div>
                  
                  <DialogTrigger asChild>
                    <button className="w-full text-xs text-center text-blue-600 hover:text-blue-800 font-medium">
                      View details
                    </button>
                  </DialogTrigger>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          <motion.button
            onClick={() => setExpanded(!expanded)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`flex items-center gap-1 px-3 py-2 rounded-l-lg shadow-lg border border-r-0 border-gray-200 ${expanded ? 'bg-white' : 'bg-gradient-to-r ' + colorClass}`}
          >
            {expanded ? (
              <ChevronRight className="h-5 w-5 text-gray-600" />
            ) : (
              <>
                <div className="flex items-center gap-1">
                  <span className={`font-bold text-${totalCompletion === 100 ? 'white' : 'white'}`}>
                    {totalCompletion}%
                  </span>
                </div>
              </>
            )}
          </motion.button>
        </div>
        
        {/* Dialog for full profile completion details */}
        <DialogContent className="max-w-lg">
          <ProfileCompletionProgress profile={profile} />
        </DialogContent>
      </Dialog>
    </>
  );
}