import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  insertCricketTeamSchema, 
  insertCricketPlayerSchema,
  type InsertCricketTeam, 
  type InsertCricketPlayer 
} from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

const registrationSchema = z.object({
  teamName: z.string().min(3, "ટીમનું નામ ઓછામાં ઓછા 3 અક્ષર હોવા જોઈએ").max(50, "ટીમનું નામ 50 અક્ષરથી વધારે ન હોઈ શકે"),
  captainName: z.string().min(2, "કેપ્ટનનું નામ ઓછામાં ઓછા 2 અક્ષર હોવા જોઈએ").max(100, "નામ 100 અક્ષરથી વધારે ન હોઈ શકે"),
  captainMobile: z.string()
    .min(10, "મોબાઇલ નંબર ઓછામાં ઓછા 10 અંક હોવા જોઈએ")
    .max(15, "મોબાઇલ નંબર 15 અંકથી વધારે ન હોઈ શકે")
    .regex(/^[0-9+\-\s]+$/, "અયોગ્ય મોબાઇલ નંબર ફોર્મેટ"),
  viceCaptainName: z.string().min(2, "વાઇસ કેપ્ટનનું નામ ઓછામાં ઓછા 2 અક્ષર હોવા જોઈએ").max(100, "નામ 100 અક્ષરથી વધારે ન હોઈ શકે").optional(),
  captainPanCard: z.string()
    .length(10, "PAN કાર્ડ બરાબર 10 અક્ષર હોવા જોઈએ")
    .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "અયોગ્ય PAN કાર્ડ ફોર્મેટ")
    .optional(),
  players: z.array(z.object({
    playerName: z.string().min(2, "ખેલાડીનું નામ ઓછામાં ઓછા 2 અક્ષર હોવા જોઈએ").max(100, "નામ 100 અક્ષરથી વધારે ન હોઈ શકે"),
    mobileNumber: z.string()
      .min(10, "મોબાઇલ નંબર ઓછામાં ઓછા 10 અંક હોવા જોઈએ")
      .max(15, "મોબાઇલ નંબર 15 અંકથી વધારે ન હોઈ શકે")
      .regex(/^[0-9+\-\s]+$/, "અયોગ્ય મોબાઇલ નંબર ફોર્મેટ")
      .optional(),
    tshirtSize: z.enum(["S", "M", "L", "XL", "XXL", "XXXL"], { errorMap: () => ({ message: "ટી-શર્ટ સાઇઝ પસંદ કરો" }) }),
  })).min(1, "ઓછામાં ઓછા 1 ખેલાડી જરૂરી છે").max(12, "મહત્તમ 12 ખેલાડીઓ જ"),
});

type RegistrationData = z.infer<typeof registrationSchema>;

interface CricketRegistrationFormProps {
  tournament: {
    id: number;
    name: string;
    season: string;
    registrationFee: string;
  };
  onSuccess?: () => void;
}

export default function CricketRegistrationForm({ tournament, onSuccess }: CricketRegistrationFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<RegistrationData>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      teamName: "",
      captainName: "",
      captainMobile: "",
      viceCaptainName: "",
      captainPanCard: "",
      players: [
        { playerName: "", mobileNumber: "", tshirtSize: "M" }
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "players",
  });

  const { mutate, isPending } = useMutation({
    mutationFn: async (data: RegistrationData) => {
      console.log('🏏 Submitting team registration:', data);
      
      try {
        const res = await apiRequest("POST", `/api/cricket/tournaments/${tournament.id}/teams`, data);
        
        if (!res.ok) {
          const errorData = await res.json().catch(() => ({ error: "રજીસ્ટ્રેશન નિષ્ફળ" }));
          console.error('❌ Registration failed:', errorData);
          throw new Error(errorData.error || "રજીસ્ટ્રેશન નિષ્ફળ");
        }
        
        console.log('✅ Registration successful');
        return res.json();
      } catch (error) {
        console.error('❌ Registration error:', error);
        throw error;
      }
    },
    onSuccess: () => {
      toast({
        title: "સફળતા!",
        description: "તમારી ટીમ સફળતાપૂર્વક રજીસ્ટર થઈ ગઈ છે",
      });
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/cricket/my-teams"] });
      onSuccess?.();
    },
    onError: (error) => {
      console.error('🔴 Registration mutation error:', error);
      
      // Check if it's an authentication error
      const errorMessage = error.message || "રજીસ્ટ્રેશન કરવામાં ભૂલ";
      
      if (errorMessage.includes("Unauthorized") || errorMessage.includes("401")) {
        toast({
          title: "ભૂલ!",
          description: "તમારું સત્ર સમાપ્ત થઈ ગયું છે. કૃપા કરીને ફરીથી લોગિન કરો.",
          variant: "destructive",
        });
        // Optionally redirect to login after a delay
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
      } else {
        toast({
          title: "ભૂલ!",
          description: errorMessage,
          variant: "destructive",
        });
      }
    },
  });

  const onSubmit = (data: RegistrationData) => {
    mutate(data);
  };

  const addPlayer = () => {
    if (fields.length < 12) {
      append({ playerName: "", mobileNumber: "", tshirtSize: "M" });
    }
  };

  const removePlayer = (index: number) => {
    if (fields.length > 1) {
      remove(index);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-6 w-6" />
          ટીમ રજીસ્ટ્રેશન ફોર્મ
        </CardTitle>
        <p className="text-sm text-gray-600">
          {tournament.name} - {tournament.season} માટે તમારી ટીમ રજીસ્ટર કરો
        </p>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Team Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">ટીમની માહિતી</h3>
              
              <FormField
                control={form.control}
                name="teamName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ટીમ નામ *</FormLabel>
                    <FormControl>
                      <Input placeholder="તમારી ટીમનું નામ દાખલ કરો" {...field} data-testid="input-team-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="captainName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>કેપ્ટન નુ નામ *</FormLabel>
                      <FormControl>
                        <Input placeholder="કેપ્ટનનું પૂરું નામ" {...field} data-testid="input-captain-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="captainMobile"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>કેપ્ટન નુ નંબર *</FormLabel>
                      <FormControl>
                        <Input placeholder="મોબાઇલ નંબર" {...field} data-testid="input-captain-mobile" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="viceCaptainName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>વાઇસ કેપ્ટન નામ</FormLabel>
                      <FormControl>
                        <Input placeholder="વાઇસ કેપ્ટનનું પૂરું નામ" {...field} data-testid="input-vice-captain-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="captainPanCard"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>કેપ્ટન નો પાન કાર્ડ નંબર</FormLabel>
                      <FormControl>
                        <Input placeholder="ABCDE1234F" {...field} data-testid="input-captain-pan" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Players Section */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">ખેલાડીઓની વિગતો ({fields.length}/12)</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addPlayer}
                  disabled={fields.length >= 12}
                  data-testid="button-add-player"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  ખેલાડી ઉમેરો
                </Button>
              </div>

              <div className="space-y-4">
                {fields.map((field, index) => (
                  <Card key={field.id} className="p-4">
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="font-medium">ખેલાડી {index + 1}</h4>
                      {fields.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removePlayer(index)}
                          data-testid={`button-remove-player-${index}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <FormField
                        control={form.control}
                        name={`players.${index}.playerName`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>ખેલાડી નુ પુરુ નામ *</FormLabel>
                            <FormControl>
                              <Input placeholder="ખેલાડીનું પૂરું નામ" {...field} data-testid={`input-player-name-${index}`} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`players.${index}.mobileNumber`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>મોબાઇલ નંબર</FormLabel>
                            <FormControl>
                              <Input placeholder="મોબાઇલ નંબર" {...field} data-testid={`input-player-mobile-${index}`} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`players.${index}.tshirtSize`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>ટી શર્ટ નો સાઇઝ *</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid={`select-tshirt-size-${index}`}>
                                  <SelectValue placeholder="સાઇઝ પસંદ કરો" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="S">એસ (S)</SelectItem>
                                <SelectItem value="M">એમ (M)</SelectItem>
                                <SelectItem value="L">એલ (L)</SelectItem>
                                <SelectItem value="XL">એક્સએલ (XL)</SelectItem>
                                <SelectItem value="XXL">એક્સએક્સએલ (XXL)</SelectItem>
                                <SelectItem value="XXXL">એક્સએક્સએક્સએલ (XXXL)</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            {/* Registration Fee Info */}
            <Card className="bg-yellow-50 border-yellow-200">
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="font-medium text-lg">રજીસ્ટ્રેશન ફી: ₹{tournament.registrationFee}</p>
                  <p className="text-sm text-gray-600 mt-2">
                    ટીમ રજીસ્ટર કર્યા પછી એડમિન દ્વારા પેમેન્ટની ચકાસણી કરવામાં આવશે
                  </p>
                </div>
              </CardContent>
            </Card>

            <Button 
              type="submit" 
              className="w-full" 
              disabled={isPending}
              data-testid="button-submit-team"
            >
              {isPending ? "રજીસ્ટર કરી રહ્યા છીએ..." : "ટીમ રજીસ્ટર કરો"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}