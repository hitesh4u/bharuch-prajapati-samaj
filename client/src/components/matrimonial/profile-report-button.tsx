import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Flag, AlertTriangle } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import type { MatrimonialProfile } from "@shared/schema";

interface ProfileReportButtonProps {
  profile: MatrimonialProfile;
}

// Report types - will be translated in component
const REPORT_TYPE_KEYS = [
  "false_info",
  "fake_photos", 
  "wrong_details",
  "suspicious",
  "other"
];

export default function ProfileReportButton({ profile }: ProfileReportButtonProps) {
  const { t } = useTranslation('common');
  const [open, setOpen] = useState(false);
  const [reportType, setReportType] = useState("");
  const [description, setDescription] = useState("");
  const { toast } = useToast();

  const reportMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/matrimonial/profiles/${profile.id}/report`, {
        reportType,
        description,
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to submit report");
      }
      return res.json();
    },
    onSuccess: () => {
      setOpen(false);
      setReportType("");
      setDescription("");
      toast({
        title: t('profileReport.success.title'),
        description: t('profileReport.success.description'),
      });
    },
    onError: (error: Error) => {
      toast({
        title: t('profileReport.error.title'),
        description: error.message || t('profileReport.error.description'),
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportType || !description.trim()) {
      toast({
        title: t('profileReport.error.title'),
        description: t('profileReport.validation.typeRequired'),
        variant: "destructive",
      });
      return;
    }
    reportMutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
          <Flag className="h-4 w-4 mr-1" />
          {t('profileReport.button')}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            {t('profileReport.title')}
          </DialogTitle>
          <DialogDescription>
            {t('profileReport.description')}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="reportType">{t('profileReport.typeLabel')}</Label>
            <Select value={reportType} onValueChange={setReportType} required>
              <SelectTrigger>
                <SelectValue placeholder={t('profileReport.typePlaceholder')} />
              </SelectTrigger>
              <SelectContent>
                {REPORT_TYPE_KEYS.map((typeKey) => (
                  <SelectItem key={typeKey} value={typeKey}>
                    {t(`profileReport.types.${typeKey}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="description">{t('profileReport.descriptionLabel')}</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t('profileReport.descriptionPlaceholder')}
              rows={4}
              required
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={reportMutation.isPending}
            >
              {t('profileReport.buttons.cancel')}
            </Button>
            <Button
              type="submit"
              className="bg-red-600 hover:bg-red-700"
              disabled={reportMutation.isPending || !reportType || !description.trim()}
            >
              {reportMutation.isPending ? t('profileReport.buttons.submitting') : t('profileReport.buttons.submit')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}