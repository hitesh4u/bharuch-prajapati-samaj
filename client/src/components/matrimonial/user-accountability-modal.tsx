import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, Shield, FileText, Users, Ban } from "lucide-react";

interface UserAccountabilityModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAccept: () => void;
}

export default function UserAccountabilityModal({ 
  open, 
  onOpenChange, 
  onAccept 
}: UserAccountabilityModalProps) {
  const [hasReadTerms, setHasReadTerms] = useState(false);
  const [hasUnderstoodConsequences, setHasUnderstoodConsequences] = useState(false);

  const handleAccept = () => {
    if (hasReadTerms && hasUnderstoodConsequences) {
      onAccept();
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            Important: Profile Information Accuracy
          </DialogTitle>
          <DialogDescription>
            Please read this carefully before proceeding with matrimonial services.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Alert className="border-red-200 bg-red-50">
            <Shield className="h-4 w-4" />
            <AlertDescription className="text-red-800">
              <strong>Critical Notice:</strong> We have observed that some users provide incorrect or false information in their matrimonial profiles after verification. This undermines trust in our community.
            </AlertDescription>
          </Alert>

          <div className="space-y-3">
            <h4 className="font-semibold text-gray-900 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Information Accuracy Requirements
            </h4>
            <ul className="space-y-2 text-sm text-gray-700 ml-6">
              <li>• All personal details (age, education, occupation, income) must be 100% accurate</li>
              <li>• Family information must be truthful and verifiable</li>
              <li>• Photos must be recent and unedited representations</li>
              <li>• Contact information must be current and accessible</li>
              <li>• Marital status and personal history must be honest</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold text-red-600 flex items-center gap-2">
              <Ban className="h-4 w-4" />
              Consequences for False Information
            </h4>
            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
              <ul className="space-y-2 text-sm text-red-800">
                <li><strong>First Warning:</strong> Profile suspension for 7 days + mandatory re-verification</li>
                <li><strong>Second Warning:</strong> Profile suspension for 30 days + payment forfeiture</li>
                <li><strong>Third Warning:</strong> Permanent account termination + community blacklist</li>
                <li><strong>Severe Cases:</strong> Immediate permanent ban without refund</li>
              </ul>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold text-green-600 flex items-center gap-2">
              <Users className="h-4 w-4" />
              Community Reporting System
            </h4>
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <p className="text-sm text-green-800">
                Other community members can report suspicious or false information. All reports are investigated thoroughly, and verified false information will result in immediate action.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold text-blue-600">Verification Process</h4>
            <p className="text-sm text-gray-600">
              We randomly verify profile information through phone calls, document checks, and reference validation. Discrepancies found during verification will trigger disciplinary action.
            </p>
          </div>

          <div className="space-y-4 pt-4 border-t">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="terms"
                checked={hasReadTerms}
                onCheckedChange={(checked) => setHasReadTerms(checked === true)}
              />
              <label htmlFor="terms" className="text-sm font-medium">
                I have read and understood the information accuracy requirements
              </label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="consequences"
                checked={hasUnderstoodConsequences}
                onCheckedChange={(checked) => setHasUnderstoodConsequences(checked === true)}
              />
              <label htmlFor="consequences" className="text-sm font-medium">
                I understand the consequences of providing false information and agree to provide only truthful, accurate details
              </label>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            onClick={handleAccept}
            disabled={!hasReadTerms || !hasUnderstoodConsequences}
            className="bg-red-600 hover:bg-red-700"
          >
            I Agree - Proceed with Accurate Information
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}