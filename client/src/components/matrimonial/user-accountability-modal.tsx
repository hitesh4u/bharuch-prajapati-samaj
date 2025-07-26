import { useState, useEffect } from "react";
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
import { useTranslation } from "react-i18next";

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
  const { t } = useTranslation('common');
  const [hasReadTerms, setHasReadTerms] = useState(false);
  const [hasUnderstoodConsequences, setHasUnderstoodConsequences] = useState(false);

  // Reset checkboxes when modal opens
  useEffect(() => {
    if (open) {
      setHasReadTerms(false);
      setHasUnderstoodConsequences(false);
    }
  }, [open]);

  const handleAccept = () => {
    if (hasReadTerms && hasUnderstoodConsequences) {
      onAccept();
      // The parent component will handle closing the modal
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            {t('accountability.title')}
          </DialogTitle>
          <DialogDescription>
            {t('accountability.description')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Alert className="border-red-200 bg-red-50">
            <Shield className="h-4 w-4" />
            <AlertDescription className="text-red-800">
              <strong>{t('accountability.criticalNotice')}</strong> {t('accountability.criticalNoticeText')}
            </AlertDescription>
          </Alert>

          <div className="space-y-3">
            <h4 className="font-semibold text-gray-900 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              {t('accountability.requirements.title')}
            </h4>
            <ul className="space-y-2 text-sm text-gray-700 ml-6">
              <li>• {t('accountability.requirements.1')}</li>
              <li>• {t('accountability.requirements.2')}</li>
              <li>• {t('accountability.requirements.3')}</li>
              <li>• {t('accountability.requirements.4')}</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold text-red-600 flex items-center gap-2">
              <Ban className="h-4 w-4" />
              {t('accountability.consequences.title')}
            </h4>
            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
              <ul className="space-y-2 text-sm text-red-800">
                <li>{t('accountability.consequences.warning1')}</li>
                <li>{t('accountability.consequences.warning2')}</li>
                <li>{t('accountability.consequences.warning3')}</li>
                <li>{t('accountability.consequences.severe')}</li>
              </ul>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold text-green-600 flex items-center gap-2">
              <Users className="h-4 w-4" />
              {t('accountability.community.title')}
            </h4>
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <p className="text-sm text-green-800">
                {t('accountability.community.description')}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold text-blue-600">{t('accountability.verification.title')}</h4>
            <p className="text-sm text-gray-600">
              {t('accountability.verification.description')}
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
                {t('accountability.checkboxes.readTerms')}
              </label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="consequences"
                checked={hasUnderstoodConsequences}
                onCheckedChange={(checked) => setHasUnderstoodConsequences(checked === true)}
              />
              <label htmlFor="consequences" className="text-sm font-medium">
                {t('accountability.checkboxes.understoodConsequences')}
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
            {(!hasReadTerms || !hasUnderstoodConsequences) 
              ? t('accountability.buttons.acceptDisabled')
              : t('accountability.buttons.accept')
            }
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}