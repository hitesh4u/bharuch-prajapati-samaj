import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { insertStudentRegistrationSchema, STUDENT_MARKSHEET_MAX_BYTES } from "@shared/schema";
import type { InsertStudentRegistration, StudentRegistration as StudentRegistrationRecord } from "@shared/schema";
import { BookOpen, CheckCircle, File } from "lucide-react";
import { useRef, useState } from "react";

export default function StudentRegistration() {
  const { user, isLoading: isLoadingUser } = useAuth();
  const registrationKey = ["/api/student-registrations/mine", user?.id] as const;
  const { data: registration, isLoading, isError, refetch } = useQuery<StudentRegistrationRecord | null>({
    queryKey: registrationKey,
    enabled: !isLoadingUser && !!user,
    gcTime: 0,
  });

  if (isLoadingUser || isLoading) {
    return (
      <div className="p-6 text-center" role="status">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-primary" />
        <p className="mt-2">લોડ થઈ રહ્યું છે...</p>
      </div>
    );
  }

  if (user && isError) {
    return (
      <div className="space-y-4 p-6 text-center">
        <p role="alert">તમારી નોંધણી લોડ થઈ શકી નથી.</p>
        <Button onClick={() => refetch()}>ફરી પ્રયત્ન કરો</Button>
      </div>
    );
  }

  return (
    <StudentRegistrationForm
      key={user?.id ?? "guest"}
      userId={user?.id}
      registration={user ? registration : null}
    />
  );
}

function StudentRegistrationForm({
  userId,
  registration,
}: {
  userId?: number;
  registration?: StudentRegistrationRecord | null;
}) {
  const { toast } = useToast();
  const marksheetInput = useRef<HTMLInputElement>(null);
  const [marksheetFile, setMarksheetFile] = useState<File | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const form = useForm<InsertStudentRegistration>({
    resolver: zodResolver(insertStudentRegistrationSchema),
    defaultValues: registration ? {
      name: registration.name,
      surname: registration.surname,
      email: registration.email ?? "",
      fatherName: registration.fatherName,
      mobileNo: registration.mobileNo,
      address: registration.address,
      grade: insertStudentRegistrationSchema.shape.grade.safeParse(registration.grade).data,
      branchName: registration.branchName ?? "",
      boardUniversity: registration.boardUniversity,
      totalMarks: registration.totalMarks,
      obtainedMarks: registration.obtainedMarks,
      percentage: registration.percentage,
      opinion: registration.opinion,
      suggestions: registration.suggestions ?? "",
    } : {},
  });

  const saveMutation = useMutation({
    mutationFn: async (data: InsertStudentRegistration) => {
      const body = new FormData();
      body.append("details", JSON.stringify(data));
      if (marksheetFile) body.append("marksheet", marksheetFile);
      const response = await fetch("/api/student-registrations", {
        method: "POST",
        headers: { "X-Student-Registration": "1" },
        body,
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.error ?? "નોંધણી સાચવતી વખતે ભૂલ");
      }
    },
    onSuccess: () => {
      if (userId === undefined) {
        setSubmitted(true);
        return;
      }
      queryClient.invalidateQueries({ queryKey: ["/api/student-registrations/mine", userId] });
      setMarksheetFile(null);
      if (marksheetInput.current) marksheetInput.current.value = "";
      toast({
        title: "સફળતા",
        description: "તમારી નોંધણી સફળતાપૂર્વક સાચવવામાં આવી.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "ભૂલ",
        description: error.message || "નોંધણી સાચવતી વખતે ભૂલ",
        variant: "destructive",
      });
    },
  });

  const handleMarksheetUpload = (file: File | null) => {
    if (file && file.size > STUDENT_MARKSHEET_MAX_BYTES) {
      if (marksheetInput.current) marksheetInput.current.value = "";
      setMarksheetFile(null);
      toast({ title: "માર્કશીટ 5 MB થી મોટી ન હોવી જોઈએ", variant: "destructive" });
      return;
    }
    setMarksheetFile(file);
  };

  if (submitted) {
    return (
      <Card className="mx-auto mt-6 max-w-2xl">
        <CardContent className="flex items-center gap-3 p-6" role="status">
          <CheckCircle className="h-6 w-6 shrink-0 text-green-600" />
          <p>તમારી વિદ્યાર્થી નોંધણી સફળતાપૂર્વક મોકલવામાં આવી છે.</p>
        </CardContent>
      </Card>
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
            <form onSubmit={form.handleSubmit((data) => saveMutation.mutate(data))} className="space-y-6">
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
                <div className="mt-4 space-y-2">
                  <label className="block cursor-pointer rounded-lg border-2 border-dashed p-6 text-center transition-colors hover:border-primary focus-within:ring-2 focus-within:ring-ring">
                    <File className="mx-auto mb-2 h-8 w-8 text-gray-400" aria-hidden="true" />
                    <span className="block text-sm font-medium">માર્કશીટ ફાઈલ પસંદ કરો</span>
                    <span className="block text-xs text-gray-500">PDF, JPG અથવા PNG (સર્વોચ્ચ 5MB)</span>
                    <input
                      ref={marksheetInput}
                      id="marksheet-input"
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => handleMarksheetUpload(e.target.files?.[0] ?? null)}
                      className="sr-only"
                    />
                  </label>
                  {marksheetFile ? (
                    <p className="break-all rounded bg-green-50 p-3 text-sm text-green-800">{marksheetFile.name}</p>
                  ) : registration?.marksheetUrl ? (
                    <p className="rounded bg-blue-50 p-3 text-sm text-blue-800">માર્કશીટ અપલોડ થઈ ગઈ</p>
                  ) : null}
                </div>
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
