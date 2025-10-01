import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, Trophy, Calendar, Phone, CheckCircle, Clock, XCircle } from "lucide-react";
import { useState } from "react";

interface Team {
  id: number;
  teamName: string;
  captainName: string;
  totalPlayers: number;
  registrationStatus: string;
  paymentStatus: string;
  createdAt: string;
  tournamentName: string;
  tournamentSeason: string;
  tournamentYear: number;
}

interface TeamDetails {
  team: Team;
  players: Array<{
    id: number;
    playerNumber: number;
    playerName: string;
    mobileNumber?: string;
    tshirtSize: string;
  }>;
}

export default function MyTeams() {
  const [selectedTeam, setSelectedTeam] = useState<number | null>(null);

  const { data: teams, isLoading } = useQuery({
    queryKey: ["/api/cricket/my-teams"],
  });

  const { data: teamDetails } = useQuery<TeamDetails>({
    queryKey: [`/api/cricket/teams/${selectedTeam}`],
    enabled: !!selectedTeam,
  });

  const getStatusBadge = (status: string, type: 'registration' | 'payment') => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-800",
      approved: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
      paid: "bg-green-100 text-green-800",
      failed: "bg-red-100 text-red-800",
    };

    const icons = {
      pending: <Clock className="h-3 w-3" />,
      approved: <CheckCircle className="h-3 w-3" />,
      rejected: <XCircle className="h-3 w-3" />,
      paid: <CheckCircle className="h-3 w-3" />,
      failed: <XCircle className="h-3 w-3" />,
    };

    const labels = {
      pending: type === 'registration' ? "બાકી" : "પેમેન્ટ બાકી",
      approved: "મંજૂર",
      rejected: "નકારવામાં આવ્યું",
      paid: "ચૂકવણી થઈ",
      failed: "પેમેન્ટ નિષ્ફળ",
    };

    return (
      <Badge className={`${styles[status as keyof typeof styles]} flex items-center gap-1`}>
        {icons[status as keyof typeof icons]}
        {labels[status as keyof typeof labels]}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        <p className="mt-2">લોડ થઈ રહ્યું છે...</p>
      </div>
    );
  }

  if (!teams || teams.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <Users className="h-16 w-16 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-semibold mb-2">તમે કોઈ ટીમ રજીસ્ટર કરી નથી</h3>
            <p className="text-gray-600">
              ટુર્નામેન્ટમાં ભાગ લેવા માટે તમારી ટીમ રજીસ્ટર કરો
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Teams List */}
      <div className="grid gap-4">
        {teams.map((team: Team) => (
          <Card key={team.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{team.teamName}</CardTitle>
                  <p className="text-sm text-gray-600">
                    {team.tournamentName} - {team.tournamentSeason} ({team.tournamentYear})
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  {getStatusBadge(team.registrationStatus, 'registration')}
                  {getStatusBadge(team.paymentStatus, 'payment')}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-gray-500" />
                  <span className="text-sm">કેપ્ટન: {team.captainName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-gray-500" />
                  <span className="text-sm">કુલ ખેલાડીઓ: {team.totalPlayers}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <span className="text-sm">
                    રજીસ્ટર: {new Date(team.createdAt).toLocaleDateString('gu-IN')}
                  </span>
                </div>
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedTeam(selectedTeam === team.id ? null : team.id)}
                data-testid={`button-view-team-${team.id}`}
              >
                {selectedTeam === team.id ? "વિગતો છુપાવો" : "વિગતો જુઓ"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Team Details Modal/Expansion */}
      {selectedTeam && teamDetails && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              {teamDetails.team.teamName} - ખેલાડીઓની વિગતો
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {teamDetails.players
                .sort((a, b) => a.playerNumber - b.playerNumber)
                .map((player) => (
                  <div
                    key={player.id}
                    className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium">
                        {player.playerNumber}
                      </div>
                      <div>
                        <p className="font-medium">{player.playerName}</p>
                        {player.mobileNumber && (
                          <p className="text-sm text-gray-600 flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {player.mobileNumber}
                          </p>
                        )}
                      </div>
                    </div>
                    <Badge variant="outline" className="font-medium">
                      {player.tshirtSize}
                    </Badge>
                  </div>
                ))}
            </div>
            
            {teamDetails.team.registrationStatus === 'pending' && (
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800">
                  <strong>નોંધ:</strong> તમારી ટીમની રજીસ્ટ્રેશન હજુ બાકી છે. 
                  એડમિન દ્વારા ચકાસણી થયા પછી તમને જાણ કરવામાં આવશે.
                </p>
              </div>
            )}

            {teamDetails.team.paymentStatus === 'pending' && teamDetails.team.registrationStatus === 'approved' && (
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>પેમેન્ટ બાકી:</strong> તમારી ટીમ મંજૂર થઈ ગઈ છે. 
                  કૃપા કરીને રજીસ્ટ્રેશન ફીની ચૂકવણી કરો.
                </p>
              </div>
            )}

            {teamDetails.team.registrationStatus === 'approved' && teamDetails.team.paymentStatus === 'paid' && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-800">
                  <strong>અભિનંદન!</strong> તમારી ટીમ સફળતાપૂર્વક રજીસ્ટર થઈ ગઈ છે અને પેમેન્ટ પણ પૂર્ણ થઈ ગઈ છે.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}