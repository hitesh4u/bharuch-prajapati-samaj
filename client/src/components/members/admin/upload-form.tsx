import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Loader2, Upload, Info, FileText, FilePlus } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface UploadResponse {
  count: number;
  processedTotal: number;
  invalid: number;
}

export default function MembersUploadForm() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);

      const response = await apiRequest({
        url: "/api/members/upload",
        method: "POST",
        body: formData,
        headers: {
          // Don't set Content-Type here, it will be set automatically with the correct boundary
        },
      });
      const data = await response.json();
      return data as UploadResponse;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "members"] });
      
      toast({
        title: "Upload successful",
        description: `Imported ${data.count} members (${data.invalid} records skipped due to missing data or duplicates)`,
      });
      
      setFile(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload the file. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleUpload = () => {
    if (file) {
      uploadMutation.mutate(file);
    }
  };

  return (
    <div className="space-y-6">
      <Alert className="bg-blue-50">
        <Info className="h-4 w-4" />
        <AlertTitle>Important information</AlertTitle>
        <AlertDescription>
          The Excel file should have the following columns: Member Serial Number, Member Name, Address, Village/Town, 
          Taluka, District, Pincode, Mobile Number, Education Detail, Job/Business, Date of Birth, Blood Group, E-mail ID.
          <br /><br />
          Members with missing required fields (serial number, name, address, village, taluka, district) will be skipped.
        </AlertDescription>
      </Alert>

      <div 
        className={`border-2 border-dashed rounded-lg p-10 text-center ${
          isDragging ? "border-primary bg-primary/10" : "border-muted-foreground/20"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept=".xlsx,.xls,.csv"
          className="hidden"
          ref={fileInputRef}
          onChange={handleFileChange}
        />
        
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="p-3 bg-muted rounded-full">
            <Upload className="h-8 w-8 text-muted-foreground" />
          </div>
          
          <div className="space-y-2">
            <h3 className="font-medium text-lg">Drag and drop your Excel file here</h3>
            <p className="text-sm text-muted-foreground">or click the button below to browse</p>
          </div>
          
          <Button 
            variant="outline" 
            onClick={() => fileInputRef.current?.click()}
          >
            <FileText className="mr-2 h-4 w-4" />
            Select Excel File
          </Button>
        </div>
      </div>

      {file && (
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <FilePlus className="h-8 w-8 text-primary" />
              <div>
                <p className="font-medium">{file.name}</p>
                <p className="text-sm text-muted-foreground">
                  {(file.size / 1024).toFixed(1)} KB • {file.type || "application/excel"}
                </p>
              </div>
            </div>
            
            <Button
              onClick={handleUpload}
              disabled={uploadMutation.isPending}
            >
              {uploadMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                "Upload File"
              )}
            </Button>
          </div>
          
          {uploadMutation.isPending && (
            <Progress value={45} className="mt-4 h-2" />
          )}
        </Card>
      )}
    </div>
  );
}