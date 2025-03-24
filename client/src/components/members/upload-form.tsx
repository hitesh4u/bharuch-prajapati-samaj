import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { FileSpreadsheet, Upload, CheckCircle, AlertTriangle } from "lucide-react";

export default function UploadForm() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  
  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      
      const response = await apiRequest<{
        success: boolean;
        imported: number;
        errors: string[];
      }>("/api/members/import", {
        method: "POST",
        body: formData,
      });
      
      return response;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/members"] });
      queryClient.invalidateQueries({ queryKey: ["/api/members/search"] });
      
      if (data.errors.length > 0) {
        toast({
          title: t("Import Completed with Warnings"),
          description: t("{{imported}} members were imported, but {{errors}} errors occurred", {
            imported: data.imported,
            errors: data.errors.length
          }),
          variant: "warning",
        });
      } else {
        toast({
          title: t("Import Successful"),
          description: t("{{count}} members were successfully imported", { count: data.imported }),
          variant: "success",
        });
      }
      
      setFile(null);
    },
    onError: (error: Error) => {
      toast({
        title: t("Import Failed"),
        description: error.message || t("Failed to import members"),
        variant: "destructive",
      });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files && e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (file) {
      uploadMutation.mutate(file);
    } else {
      toast({
        title: t("No File Selected"),
        description: t("Please select an Excel file to upload"),
        variant: "destructive",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("Import Members")}</CardTitle>
        <CardDescription>
          {t("Import members from an Excel file. The file should have columns for member details in Gujarati, which will be automatically translated to English.")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-4">
            <Input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileChange}
              disabled={uploadMutation.isPending}
              className="flex-1"
            />
            <Button
              type="submit"
              disabled={!file || uploadMutation.isPending}
              className="gap-2"
            >
              {uploadMutation.isPending ? (
                <>
                  <Upload className="h-4 w-4 animate-spin" />
                  {t("Uploading...")}
                </>
              ) : (
                <>
                  <FileSpreadsheet className="h-4 w-4" />
                  {t("Import Members")}
                </>
              )}
            </Button>
          </div>

          {uploadMutation.isPending && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{t("Uploading...")}</span>
                <span>...</span>
              </div>
              <Progress value={50} className="h-2" />
            </div>
          )}

          {uploadMutation.isSuccess && (
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                {t("Successfully imported {{count}} members", {
                  count: uploadMutation.data.imported,
                })}
                {uploadMutation.data.errors.length > 0 && (
                  <div className="mt-2">
                    <details>
                      <summary className="cursor-pointer text-sm font-medium">
                        {t("{{count}} errors occurred", { count: uploadMutation.data.errors.length })}
                      </summary>
                      <ul className="mt-2 text-sm space-y-1 list-disc list-inside">
                        {uploadMutation.data.errors.map((error, i) => (
                          <li key={i}>{error}</li>
                        ))}
                      </ul>
                    </details>
                  </div>
                )}
              </AlertDescription>
            </Alert>
          )}

          {uploadMutation.isError && (
            <Alert className="bg-red-50 border-red-200">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                {uploadMutation.error instanceof Error 
                  ? uploadMutation.error.message 
                  : t("An unknown error occurred")}
              </AlertDescription>
            </Alert>
          )}

          <Alert>
            <FileSpreadsheet className="h-4 w-4" />
            <AlertDescription>
              {t("Expected Excel columns: Name (Gujarati), Father Name (Gujarati), Surname (Gujarati), Mobile No, etc.")}
            </AlertDescription>
          </Alert>
        </form>
      </CardContent>
    </Card>
  );
}