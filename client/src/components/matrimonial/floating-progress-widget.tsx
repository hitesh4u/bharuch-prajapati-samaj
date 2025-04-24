import { useState, useEffect } from "react";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Trophy, Star, CheckCircle2, CircleDashed, X, ChevronRight, ArrowRight, Sparkles } from "lucide-react";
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
  const [animate, setAnimate] = useState(false);
  
  // Ensure profile exists, otherwise use an empty object
  const safeProfile = profile || {};
  
  // Add a pulsing animation effect every few seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setAnimate(true);
      setTimeout(() => setAnimate(false), 700);
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);
  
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
                className="bg-gradient-to-b from-white to-gray-50 rounded-l-xl shadow-xl p-4 border border-r-0 border-indigo-100 w-64"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600">
                        <Trophy className="h-3.5 w-3.5 text-white" />
                      </div>
                      <h3 className="text-sm font-semibold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-700">
                        Profile Completion
                      </h3>
                    </div>
                    <button 
                      onClick={() => setExpanded(false)} 
                      className="p-1 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  
                  <div className="bg-white rounded-lg p-3 shadow-sm border border-indigo-50">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5">
                        {totalCompletion === 100 ? (
                          <Sparkles className="h-4 w-4 text-amber-500" />
                        ) : (
                          <ArrowRight className="h-4 w-4 text-indigo-500" />
                        )}
                        <span className="text-xs font-medium text-gray-700">{getCompletionMessage(totalCompletion)}</span>
                      </div>
                      <span className="text-sm font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-700">
                        {totalCompletion}%
                      </span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden p-0.5">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${totalCompletion}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className={`h-full rounded-full bg-gradient-to-r ${colorClass}`}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2.5 bg-white rounded-lg p-3 shadow-sm border border-indigo-50">
                    {[...requiredSections, familySection].map((section) => {
                      const completion = calculateSectionCompletion(
                        section.fields,
                        'optionalFields' in section ? section.optionalFields : []
                      );
                      const isComplete = completion === 100;
                      
                      return (
                        <div key={section.name} className="group">
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-1.5">
                              <div className={`p-1 rounded-full ${isComplete ? 'bg-green-100' : 'bg-gray-100'}`}>
                                <section.Icon className={`h-2.5 w-2.5 ${isComplete ? 'text-green-600' : 'text-gray-400'}`} />
                              </div>
                              <span className={`text-xs font-medium ${isComplete ? 'text-gray-800' : 'text-gray-500'}`}>
                                {section.name}
                              </span>
                            </div>
                            <span className={`text-xs ${isComplete ? 'font-semibold text-green-600' : 'text-gray-400'}`}>
                              {Math.round(completion)}%
                            </span>
                          </div>
                          <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${completion}%` }}
                              transition={{ duration: 0.8, ease: "easeOut" }}
                              className={`h-full ${isComplete ? 'bg-gradient-to-r from-green-400 to-emerald-500' : 'bg-gray-300'}`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  {/* Completion success message */}
                  {totalCompletion === 100 && (
                    <div className="bg-green-50 border border-green-100 rounded-lg p-3 shadow-sm animate-pulse">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-full bg-gradient-to-br from-green-500 to-emerald-600">
                          <Sparkles className="h-3.5 w-3.5 text-white" />
                        </div>
                        <p className="text-xs font-semibold text-green-800">
                          Your profile is complete! Please proceed to payment.
                        </p>
                      </div>
                    </div>
                  )}
                  
                  <DialogTrigger asChild>
                    <button className="w-full py-2 px-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-xs font-medium rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 flex items-center justify-center gap-1 shadow-sm">
                      View full details
                      <ArrowRight className="h-3 w-3" />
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
            animate={animate ? { scale: [1, 1.1, 1] } : {}}
            className={`flex items-center gap-1.5 px-4 py-3 rounded-l-xl shadow-xl border border-r-0 ${
              expanded 
                ? 'bg-white border-indigo-100' 
                : `bg-gradient-to-r ${colorClass} border-transparent`
            }`}
          >
            {expanded ? (
              <ChevronRight className="h-5 w-5 text-indigo-600" />
            ) : (
              <>
                <div className="flex flex-col items-center">
                  <div className="flex items-center justify-center relative">
                    {totalCompletion === 100 ? (
                      <Trophy className="h-5 w-5 text-white absolute" />
                    ) : null}
                    <svg className="h-9 w-9">
                      <circle 
                        cx="18" 
                        cy="18" 
                        r="14" 
                        stroke="rgba(255,255,255,0.3)" 
                        strokeWidth="3" 
                        fill="none" 
                      />
                      <circle 
                        cx="18" 
                        cy="18" 
                        r="14"
                        stroke="white" 
                        strokeWidth="3" 
                        fill="none" 
                        strokeDasharray={`${totalCompletion * 0.88}, 100`}
                        transform="rotate(-90 18 18)"
                      />
                    </svg>
                    {!totalCompletion || totalCompletion < 100 ? (
                      <span className="absolute font-bold text-white text-xs">{totalCompletion}%</span>
                    ) : null}
                  </div>
                </div>
              </>
            )}
          </motion.button>
        </div>
        
        {/* Dialog for full profile completion details */}
        <DialogContent className="max-w-lg">
          <ProfileCompletionProgress profile={safeProfile} />
        </DialogContent>
      </Dialog>
    </>
  );
}