import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Users, Trophy, Calendar, Phone, CheckCircle, Clock, XCircle } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, queryClient } from "@/lib/queryClient";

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
  const [editingTeam, setEditingTeam] = useState<number | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  const { data: teams, isLoading } = useQuery({
    queryKey: ["/api/cricket/my-teams"],
  });

  const { data: teamDetails } = useQuery<TeamDetails>({
    queryKey: [`/api/cricket/teams/${selectedTeam}`],
    enabled: !!selectedTeam,
  });

  const { data: editTeamDetails } = useQuery<TeamDetails>({
    queryKey: [`/api/cricket/teams/${editingTeam}`],
    enabled: !!editingTeam,
  });

  const updateTeamMutation = useMutation({
    mutationFn: async ({ teamId, data }: { teamId: number; data: any }) => {
      const response = await apiRequest("PATCH", `/api/cricket/teams/${teamId}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cricket/my-teams"] });
      queryClient.invalidateQueries({ queryKey: [`/api/cricket/teams/${editingTeam}`] });
      setEditingTeam(null);
      toast({
        title: "સફળતા",
        description: "ટીમની માહિતી અપડેટ થઈ ગઈ છે",
      });
    },
    onError: (error: any) => {
      toast({
        title: "ભૂલ",
        description: error.message || "ટીમ અપડેટ કરતી વખતે ભૂલ આવી",
        variant: "destructive",
      });
    },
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
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                {teamDetails.team.teamName} - સંપૂર્ણ વિગતો
              </div>
              {(teamDetails.team.registrationStatus === 'pending' || user?.role === 'admin' || user?.role === 'cricketadmin') && (
                <Button 
                  variant="default" 
                  size="sm"
                  onClick={() => setEditingTeam(teamDetails.team.id)}
                  data-testid={`button-edit-team-${teamDetails.team.id}`}
                >
                  એડિટ કરો
                </Button>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Team Information */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg space-y-3">
              <h3 className="font-semibold text-lg mb-2">ટીમની માહિતી</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-600">કેપ્ટન:</span>
                  <span className="ml-2 font-medium">{teamDetails.team.captainName}</span>
                </div>
                <div>
                  <span className="text-gray-600">કેપ્ટન મોબાઇલ:</span>
                  <span className="ml-2 font-medium">{teamDetails.team.captainMobile}</span>
                </div>
                <div>
                  <span className="text-gray-600">વાઇસ કેપ્ટન:</span>
                  <span className="ml-2 font-medium">{teamDetails.team.viceCaptainName}</span>
                </div>
                <div>
                  <span className="text-gray-600">પાન કાર્ડ નંબર:</span>
                  <span className="ml-2 font-medium">{teamDetails.team.captainPanCard}</span>
                </div>
                <div>
                  <span className="text-gray-600">કુલ ખેલાડીઓ:</span>
                  <span className="ml-2 font-medium">{teamDetails.team.totalPlayers}</span>
                </div>
                <div>
                  <span className="text-gray-600">રજીસ્ટ્રેશન ફી:</span>
                  <span className="ml-2 font-medium">₹{teamDetails.team.paymentAmount}</span>
                </div>
              </div>
            </div>

            {/* Players List */}
            <h3 className="font-semibold text-lg mb-3">ખેલાડીઓની યાદી</h3>
            <div className="space-y-4">
              {teamDetails.players
                .sort((a, b) => a.playerNumber - b.playerNumber)
                .map((player) => (
                  <div
                    key={player.id}
                    className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                    data-testid={`player-item-${player.playerNumber}`}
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

      {/* Edit Team Dialog */}
      <Dialog open={!!editingTeam} onOpenChange={(open) => !open && setEditingTeam(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>ટીમ એડિટ કરો</DialogTitle>
          </DialogHeader>
          {editTeamDetails && (
            <EditTeamForm
              teamDetails={editTeamDetails}
              onSubmit={(data) => {
                updateTeamMutation.mutate({
                  teamId: editingTeam!,
                  data
                });
              }}
              onCancel={() => setEditingTeam(null)}
              isPending={updateTeamMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Simple inline edit form
function EditTeamForm({ teamDetails, onSubmit, onCancel, isPending }: {
  teamDetails: TeamDetails;
  onSubmit: (data: any) => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  const [teamName, setTeamName] = useState(teamDetails.team.teamName);
  const [captainName, setCaptainName] = useState(teamDetails.team.captainName);
  const [captainMobile, setCaptainMobile] = useState(teamDetails.team.captainMobile);
  const [viceCaptainName, setViceCaptainName] = useState(teamDetails.team.viceCaptainName);
  const [captainPanCard, setCaptainPanCard] = useState(teamDetails.team.captainPanCard);
  const [players, setPlayers] = useState(teamDetails.players);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      teamName,
      captainName,
      captainMobile,
      viceCaptainName,
      captainPanCard,
      players: players.map(p => ({
        playerName: p.playerName,
        mobileNumber: p.mobileNumber,
        tshirtSize: p.tshirtSize,
        playerNumber: p.playerNumber
      }))
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">ટીમનું નામ</label>
          <input
            type="text"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            className="w-full p-2 border rounded-md"
            required
            data-testid="input-edit-team-name"
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">કેપ્ટનનું નામ</label>
            <input
              type="text"
              value={captainName}
              onChange={(e) => setCaptainName(e.target.value)}
              className="w-full p-2 border rounded-md"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">વાઇસ કેપ્ટનનું નામ</label>
            <input
              type="text"
              value={viceCaptainName}
              onChange={(e) => setViceCaptainName(e.target.value)}
              className="w-full p-2 border rounded-md"
              required
            />
          </div>
        </div>

        <h3 className="font-semibold mt-4">ખેલાડીઓ (કુલ: {players.length}/15)</h3>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {players.map((player, index) => (
            <div key={player.id} className="p-3 bg-gray-50 rounded-lg border">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium">
                  {player.playerNumber}
                </div>
                <span className="font-medium text-sm text-gray-600">ખેલાડી {player.playerNumber}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">નામ</label>
                  <input
                    type="text"
                    value={player.playerName}
                    onChange={(e) => {
                      const newPlayers = [...players];
                      newPlayers[index].playerName = e.target.value;
                      setPlayers(newPlayers);
                    }}
                    className="w-full p-2 border rounded-md text-sm"
                    placeholder="ખેલાડીનું નામ"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">મોબાઇલ નંબર</label>
                  <input
                    type="tel"
                    value={player.mobileNumber || ''}
                    onChange={(e) => {
                      const newPlayers = [...players];
                      newPlayers[index].mobileNumber = e.target.value;
                      setPlayers(newPlayers);
                    }}
                    className="w-full p-2 border rounded-md text-sm"
                    placeholder="મોબાઇલ નંબર"
                    data-testid={`input-edit-player-${player.playerNumber}-mobile`}
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">ટી-શર્ટ સાઇઝ</label>
                  <select
                    value={player.tshirtSize}
                    onChange={(e) => {
                      const newPlayers = [...players];
                      newPlayers[index].tshirtSize = e.target.value;
                      setPlayers(newPlayers);
                    }}
                    className="w-full p-2 border rounded-md text-sm"
                    data-testid={`select-edit-player-${player.playerNumber}-size`}
                  >
                    <option value="S">S</option>
                    <option value="M">M</option>
                    <option value="L">L</option>
                    <option value="XL">XL</option>
                    <option value="XXL">XXL</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-2 justify-end">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
          રદ કરો
        </Button>
        <Button type="submit" disabled={isPending} data-testid="button-save-team-edit">
          {isPending ? "સેવ થઈ રહ્યું છે..." : "સેવ કરો"}
        </Button>
      </div>
    </form>
  );
}