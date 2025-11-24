import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertStudentRegistrationSchema } from "@shared/schema";
import type { InsertStudentRegistration } from "@shared/schema";
import { BookOpen, Upload, CheckCircle, File } from "lucide-react";
import { useState } from "react";

export default function StudentRegistration() {
  const { toast } = useToast();
  const [marksheetFile, setMarksheetFile] = useState<File | null>(null);
  const [uploadedMarksheet, setUploadedMarksheet] = useState<string>("");
  const { data: registration, isLoading } = useQuery({
    queryKey: ["/api/student-registrations/mine"],
  });

  const form = useForm<InsertStudentRegistration>({
    resolver: zodResolver(insertStudentRegistrationSchema),
    defaultValues: registration ? {
      name: registration.name,
      surname: registration.surname,
      email: registration.email,
      fatherName: registration.fatherName,
      mobileNo: registration.mobileNo,
      address: registration.address,
      grade: registration.grade,
      branchName: registration.branchName,
      boardUniversity: registration.boardUniversity,
      totalMarks: registration.totalMarks,
      obtainedMarks: registration.obtainedMarks,
      percentage: registration.percentage,
      opinion: registration.opinion,
      suggestions: registration.suggestions,
      marksheetUrl: registration.marksheetUrl,
    } : {},
  });

  const saveMutation = useMutation({
    mutationFn: async (data: InsertStudentRegistration) => {
      const response = await apiRequest("POST", "/api/student-registrations", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/student-registrations/mine"] });
      toast({
        title: "સફળતા",
        description: "તમારું નોંધણી સફળતાપૂર્વક સાચવવામાં આવ્યું",
      });
    },
    onError: (error: any) => {
      toast({
        title: "ભૂલ",
        description: error.message || "નોંધણી સાચવતી વખતે ભૂલ",
        variant: "destructive",
      });
    },
  });

  const handleMarksheetUpload = (file: File) => {
    setMarksheetFile(file);
  };

  const onSubmit = async (data: InsertStudentRegistration) => {
    // Use user-entered percentage as is
    let marksheetUrl = uploadedMarksheet || data.marksheetUrl;
    if (marksheetFile) {
      const formData = new FormData();
      formData.append("file", marksheetFile);
      try {
        const response = await fetch("/api/student-registrations/upload-marksheet", {
          method: "POST",
          body: formData,
        });
        if (!response.ok) throw new Error("Upload failed");
        const { url } = await response.json();
        marksheetUrl = url;
        setUploadedMarksheet(url);
        setMarksheetFile(null);
      } catch (error) {
        toast({
          title: "ભૂલ",
          description: "મંગણશીટ અપલોડ નિષ્ફળ",
          variant: "destructive",
        });
        return;
      }
    }

    await saveMutation.mutateAsync({
      ...data,
      marksheetUrl,
    });
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2">લોડ થઈ રહ્યું છે...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div className="flex items-center gap-3">
        <BookOpen className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">છાત્ર વૃત્તિ નોંધણી</h1>
          <p className="text-gray-600">તમારી શૈક્ષણિક માહિતી ભરો</p>
        </div>
      </div>

      {registration && registration.status === "approved" && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-6 flex items-center gap-3">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <div>
              <p className="font-semibold text-green-900">તમારી નોંધણી મંજૂર થઈ ગઈ છે</p>
              <p className="text-sm text-green-800">આશાવાદ છે, તમે શીઘ્રમાં કોઈ માર્ગદર્શન પાશે!</p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>વ્યક્તિગત માહિતી</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Row 1: Name and Surname */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>નામ</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="તમારું નામ દાખલ કરો" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="surname"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>અટક</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="અટક દાખલ કરો" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Row 1.5: Email and Father's Name */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ઈમેલ (વૈકલ્પિક)</FormLabel>
                      <FormControl>
                        <Input {...field} type="email" placeholder="તમારું ઈમેલ દાખલ કરો" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="fatherName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>પિતાનું નામ</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="પિતાનું નામ દાખલ કરો" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Row 2: Mobile and Address */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="mobileNo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>મોબાઇલ નો (અનન્ય)</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="10 થી 15 આંકડા" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>સરનામું</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="સંપૂર્ણ સરનામું" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Education Section */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">શૈક્ષણિક માહિતી</h3>
                
                {/* Grade and Branch */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <FormField
                    control={form.control}
                    name="grade"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ધોરણ</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="ધોરણ પસંદ કરો" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="10th">10th</SelectItem>
                            <SelectItem value="12th">12th</SelectItem>
                            <SelectItem value="Graduate/Post-graduate">સ્નાતક/અનુસ્નાતક</SelectItem>
                            <SelectItem value="Diploma Engineering">Diploma Engineering</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {form.watch("grade") === "Graduate/Post-graduate" && (
                    <FormField
                      control={form.control}
                      name="branchName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>શાખા નામ</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="શાખા નામ દાખલ કરો" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </div>

                {/* Board/University */}
                <FormField
                  control={form.control}
                  name="boardUniversity"
                  render={({ field }) => (
                    <FormItem className="mb-4">
                      <FormLabel>બોર્ડ/યુનિવર્સિટી</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="બોર્ડ અથવા યુનિવર્સિટી નામ" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Marks */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <FormField
                    control={form.control}
                    name="totalMarks"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>કુલ માર્કસ</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" placeholder="કુલ માર્કસ" onChange={(e) => field.onChange(parseInt(e.target.value))} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="obtainedMarks"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>મેળવેલા માર્કસ</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" placeholder="પાસ કરેલા માર્કસ" onChange={(e) => field.onChange(parseInt(e.target.value))} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="percentage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ટકાવારી</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" placeholder="તમારી ટકાવારી દાખલ કરો" onChange={(e) => field.onChange(parseInt(e.target.value) || 0)} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Marksheet Upload */}
                <FormItem className="mt-4">
                  <FormLabel>માર્ક શીટ અપલોડ કરો</FormLabel>
                  <FormControl>
                    <div className="space-y-2">
                      <div className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-primary transition-colors"
                        onClick={() => document.getElementById("marksheet-input")?.click()}>
                        <File className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                        <p className="text-sm font-medium">માર્કશીટ ફાઈલ પસંદ કરો</p>
                        <p className="text-xs text-gray-500">PDF, JPG અથવા PNG (સર્વોચ્ચ 5MB)</p>
                        <input 
                          id="marksheet-input"
                          type="file" 
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={(e) => {
                            if (e.target.files?.[0]) {
                              handleMarksheetUpload(e.target.files[0]);
                            }
                          }}
                          className="hidden"
                        />
                      </div>
                      {marksheetFile && (
                        <div className="flex items-center gap-2 p-3 bg-green-50 rounded text-sm">
                          <File className="h-4 w-4 text-green-600" />
                          <span className="text-green-800">{marksheetFile.name}</span>
                        </div>
                      )}
                      {uploadedMarksheet && !marksheetFile && (
                        <div className="flex items-center gap-2 p-3 bg-blue-50 rounded text-sm">
                          <CheckCircle className="h-4 w-4 text-blue-600" />
                          <span className="text-blue-800">માર્કશીટ અપલોડ થઈ ગઈ</span>
                        </div>
                      )}
                    </div>
                  </FormControl>
                </FormItem>
              </div>

              {/* Feedback Section */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">તમારા અભિપ્રાયો</h3>
                
                <FormField
                  control={form.control}
                  name="opinion"
                  render={({ field }) => (
                    <FormItem className="mb-4">
                      <FormLabel>સમાજ વિષે તમારા અભિપ્રાયો</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="સમાજ વિષે તમારા અભિપ્રાયો શેર કરો" rows={4} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="suggestions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>અન્ય સુઝાવો (વૈકલ્પિક)</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="તમારી કોઈ પણ સુઝાવો અથવા ટીપ્પણી" rows={4} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button 
                type="submit" 
                disabled={saveMutation.isPending}
                className="w-full"
              >
                {saveMutation.isPending ? "સાચવી રહ્યું છે..." : "સાચવો"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
