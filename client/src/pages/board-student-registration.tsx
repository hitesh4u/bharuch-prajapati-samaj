import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { GraduationCap, CheckCircle, BookOpen } from "lucide-react";

const boardStudentFormSchema = z.object({
  name: z.string().min(2, "નામ ઓછામાં ઓછા 2 અક્ષરો હોવા જોઈએ").max(100),
  fatherName: z.string().min(2, "પિતાનું નામ ઓછામાં ઓછા 2 અક્ષરો હોવા જોઈએ").max(100),
  surname: z.string().min(2, "અટક ઓછામાં ઓછા 2 અક્ષરો હોવા જોઈએ").max(100),
  mobileNo: z.string()
    .min(10, "મોબાઇલ નંબર ઓછામાં ઓછા 10 અંકો હોવા જોઈએ")
    .max(15, "મોબાઇલ નંબર 15 અંકોથી વધુ ન હોવો જોઈએ")
    .regex(/^[0-9+\-\s]+$/, "અમાન્ય મોબાઇલ નંબર ફોર્મેટ"),
  std: z.enum(["10", "12"], { errorMap: () => ({ message: "ધોરણ 10 અથવા 12 પસંદ કરો" }) }),
  board: z.enum(["Gujarat Board", "CBSE Board", "Other"], { errorMap: () => ({ message: "બોર્ડ પસંદ કરો" }) }),
  address: z.string().min(5, "સરનામું ઓછામાં ઓછા 5 અક્ષરો હોવા જોઈએ").max(500),
  areaTaluka: z.string().min(2, "વિસ્તાર/તાલુકો પસંદ કરો"),
  higherStudyGoal: z.string().max(1000).optional(),
  societyOpinion: z.string().max(1000).optional(),
});

type BoardStudentFormData = z.infer<typeof boardStudentFormSchema>;

const areaTalukaOptions = [
  "Bharuch City",
  "Zadeshwer",
  "Tavara",
  "Jamuser/Amod",
  "Hasot",
  "Valia/Netrang",
  "Jhagadia",
  "Ankleshwer",
  "Gadkhol-Andara",
  "Other"
];

export default function BoardStudentRegistration() {
  const { toast } = useToast();
  const [isSubmitted, setIsSubmitted] = useState(false);

  const form = useForm<BoardStudentFormData>({
    resolver: zodResolver(boardStudentFormSchema),
    defaultValues: {
      name: "",
      fatherName: "",
      surname: "",
      mobileNo: "",
      std: undefined,
      board: undefined,
      address: "",
      areaTaluka: "",
      higherStudyGoal: "",
      societyOpinion: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: BoardStudentFormData) => {
      const response = await apiRequest("POST", "/api/board-students", data);
      return response.json();
    },
    onSuccess: () => {
      setIsSubmitted(true);
      toast({
        title: "સફળતા",
        description: "તમારી નોંધણી સફળતાપૂર્વક થઈ ગઈ છે!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "ભૂલ",
        description: error.message || "નોંધણી કરવામાં નિષ્ફળ",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: BoardStudentFormData) => {
    createMutation.mutate(data);
  };

  const resetForm = () => {
    setIsSubmitted(false);
    form.reset();
  };

  if (isSubmitted) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <Card className="text-center">
          <CardContent className="pt-8 pb-8">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">નોંધણી સફળ!</h2>
            <p className="text-gray-600 mb-6">
              તમારી બોર્ડ પરીક્ષા નોંધણી સફળતાપૂર્વક થઈ ગઈ છે.
            </p>
            <Button onClick={resetForm}>નવી નોંધણી કરો</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div className="flex items-center gap-3">
        <GraduationCap className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">બોર્ડ પરીક્ષા નોંધણી</h1>
          <p className="text-gray-600">ધોરણ 10/12 બોર્ડ પરીક્ષા માટે નોંધણી</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            વિદ્યાર્થી માહિતી ફોર્મ
          </CardTitle>
          <CardDescription>
            આગામી બોર્ડ પરીક્ષા માટે નોંધણી કરો
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>નામ *</FormLabel>
                      <FormControl>
                        <Input placeholder="તમારું નામ" {...field} />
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
                      <FormLabel>પિતાનું નામ *</FormLabel>
                      <FormControl>
                        <Input placeholder="પિતાનું નામ" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="surname"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>અટક *</FormLabel>
                      <FormControl>
                        <Input placeholder="તમારી અટક" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="mobileNo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>મોબાઇલ નંબર *</FormLabel>
                      <FormControl>
                        <Input placeholder="10 અંકનો મોબાઇલ નંબર" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="std"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ધોરણ *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="ધોરણ પસંદ કરો" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="10">ધોરણ 10</SelectItem>
                          <SelectItem value="12">ધોરણ 12</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="board"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>બોર્ડ *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="બોર્ડ પસંદ કરો" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Gujarat Board">ગુજરાત બોર્ડ</SelectItem>
                          <SelectItem value="CBSE Board">CBSE બોર્ડ</SelectItem>
                          <SelectItem value="Other">અન્ય</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ઘરનું સરનામું *</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="તમારું સંપૂર્ણ સરનામું લખો" 
                        rows={2}
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="areaTaluka"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>વિસ્તાર/તાલુકો *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="વિસ્તાર/તાલુકો પસંદ કરો" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {areaTalukaOptions.map((area) => (
                          <SelectItem key={area} value={area}>{area}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="higherStudyGoal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>તમારુ ઉચ્ચ અભ્યાસ માટેનું ધ્યેય</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="તમે ઉચ્ચ અભ્યાસ માટે શું કરવા માંગો છો?" 
                        rows={3}
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="societyOpinion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>સમાજ માટે તમારા અભિપ્રાય</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="સમાજ માટે તમારા વિચારો શેર કરો" 
                        rows={3}
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                className="w-full" 
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? "નોંધણી થઈ રહી છે..." : "નોંધણી કરો"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
