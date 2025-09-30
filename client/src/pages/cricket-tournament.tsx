import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CalendarDays, Trophy, Users, Target } from "lucide-react";
import CricketRegistrationForm from "@/components/cricket/registration-form";
import MyTeams from "@/components/cricket/my-teams";

interface CricketTournament {
  id: number;
  name: string;
  season: string;
  year: number;
  startDate?: string;
  endDate?: string;
  registrationStartDate?: string;
  registrationEndDate?: string;
  maxTeams: number;
  registrationFee: string;
  status: string;
  description?: string;
  rules?: string;
  isActive: boolean;
}

export default function CricketTournament() {
  const [selectedTournament, setSelectedTournament] = useState<number | null>(null);

  const { data: tournaments, isLoading } = useQuery<CricketTournament[]>({
    queryKey: ["/api/cricket/tournaments"],
  });

  const activeTournament = tournaments?.find((t) => t.isActive);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header Banner */}
      <div className="relative w-full h-48 mb-8 rounded-lg overflow-hidden bg-gradient-to-r from-green-600 to-blue-600">
        <div className="absolute inset-0 flex items-center justify-center p-8">
          <div className="text-center text-white">
            <Trophy className="h-12 w-12 mx-auto mb-4" />
            <h1 className="text-4xl font-bold mb-2">
              ક્રિકેટ ટુર્નામેન્ટ
            </h1>
            <p className="text-xl opacity-90">
              પ્રજાપતિ સમાજ ક્રિકેટ ટુર્નામેન્ટ 2025
            </p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-8">લોડ થઈ રહ્યું છે...</div>
      ) : !activeTournament ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Trophy className="h-16 w-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-semibold mb-2">હાલમાં કોઈ સક્રિય ટુર્નામેન્ટ નથી</h3>
              <p className="text-gray-600">
                નવી ટુર્નામેન્ટની જાહેરાત માટે રાહ જુઓ
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Tournament Info */}
          <Card className="mb-8 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-6 w-6 text-primary" />
                {activeTournament.name} - {activeTournament.season}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="flex items-start gap-3">
                  <CalendarDays className="h-5 w-5 text-primary mt-1" />
                  <div>
                    <p className="font-medium">રજીસ્ટ્રેશન સમયમર્યાદા:</p>
                    <p className="text-sm text-gray-600">
                      {activeTournament.registrationEndDate 
                        ? new Date(activeTournament.registrationEndDate).toLocaleDateString('gu-IN')
                        : "ટૂંક સમયમાં જાહેર કરવામાં આવશે"
                      }
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="h-5 w-5 text-primary mt-1" />
                  <div>
                    <p className="font-medium">મહત્તમ ટીમો:</p>
                    <p className="text-sm text-gray-600">{activeTournament.maxTeams} ટીમો</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Target className="h-5 w-5 text-primary mt-1" />
                  <div>
                    <p className="font-medium">રજીસ્ટ્રેશન ફી:</p>
                    <p className="text-sm text-gray-600">₹{activeTournament.registrationFee}</p>
                  </div>
                </div>
              </div>
              {activeTournament.description && (
                <div className="mt-4">
                  <p className="text-sm text-gray-700">{activeTournament.description}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Tournament Rules */}
          {activeTournament.rules && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>નિયમો અને શરતો</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose max-w-none">
                  <pre className="whitespace-pre-wrap text-sm">{activeTournament.rules}</pre>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tabs for Registration and My Teams */}
          <Tabs defaultValue="register" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="register">ટીમ રજીસ્ટર કરો</TabsTrigger>
              <TabsTrigger value="my-teams">મારી ટીમો</TabsTrigger>
            </TabsList>
            
            <TabsContent value="register" className="mt-6">
              <CricketRegistrationForm 
                tournament={activeTournament} 
                onSuccess={() => {
                  // Refresh teams when registration is successful
                }}
              />
            </TabsContent>
            
            <TabsContent value="my-teams" className="mt-6">
              <MyTeams />
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}