import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Trophy, Calendar, Phone, CheckCircle, Clock, XCircle, Eye, FileSpreadsheet } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface Team {
  id: number;
  teamName: string;
  captainName: string;
  captainMobile: string;
  totalPlayers: number;
  registrationStatus: string;
  paymentStatus: string;
  paymentAmount: string;
  createdAt: string;
  tournamentName: string;
  tournamentSeason: string;
}

interface TeamDetails {
  team: Team & {
    viceCaptainName: string;
    captainPanCard: string;
    tournamentId: number;
    adminComment: string | null;
  };
  players: Array<{
    id: number;
    playerNumber: number;
    playerName: string;
    mobileNumber?: string;
    tshirtSize: string;
  }>;
}

export default function CricketAdmin() {
  const [selectedTeam, setSelectedTeam] = useState<number | null>(null);
  const [editStatusTeam, setEditStatusTeam] = useState<number | null>(null);
  const { toast } = useToast();

  const { data: teams, isLoading } = useQuery({
    queryKey: ["/api/cricket/admin/teams"],
  });

  const { data: teamDetails } = useQuery<TeamDetails>({
    queryKey: [`/api/cricket/teams/${selectedTeam}`],
    enabled: !!selectedTeam,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ teamId, data }: { teamId: number; data: any }) => {
      const response = await apiRequest("PATCH", `/api/cricket/teams/${teamId}/status`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cricket/admin/teams"] });
      queryClient.invalidateQueries({ queryKey: [`/api/cricket/teams/${editStatusTeam}`] });
      setEditStatusTeam(null);
      toast({
        title: "સફળતા",
        description: "ટીમની સ્થિતિ અપડેટ થઈ ગઈ છે",
      });
    },
    onError: (error: any) => {
      toast({
        title: "ભૂલ",
        description: error.message || "સ્થિતિ અપડેટ કરતી વખતે ભૂલ આવી",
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
      <div className="p-6">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2">લોડ થઈ રહ્યું છે...</p>
        </div>
      </div>
    );
  }

  const handleExportExcel = async () => {
    try {
      const response = await fetch('/api/cricket/admin/export-excel');
      if (!response.ok) throw new Error('Export failed');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cricket-teams-${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "સફળતા",
        description: "Excel ફાઇલ ડાઉનલોડ થઈ ગઈ છે",
      });
    } catch (error) {
      toast({
        title: "ભૂલ",
        description: "Excel ફાઇલ ડાઉનલોડ કરતી વખતે ભૂલ આવી",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">ક્રિકેટ ટુર્નામેન્ટ વહીવટ</h1>
          <p className="text-gray-600 mt-1">બધી રજીસ્ટર થયેલી ટીમોનું સંચાલન કરો</p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            onClick={handleExportExcel}
            variant="outline"
            className="flex items-center gap-2"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Excel માં Export કરો
          </Button>
          <Badge variant="outline" className="text-lg px-4 py-2">
            <Trophy className="h-4 w-4 mr-2" />
            કુલ ટીમો: {teams?.length || 0}
          </Badge>
        </div>
      </div>

      {!teams || teams.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Users className="h-16 w-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-semibold mb-2">કોઈ ટીમ રજીસ્ટર થઈ નથી</h3>
              <p className="text-gray-600">હજુ સુધી કોઈ ટીમે રજીસ્ટ્રેશન કર્યું નથી</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {teams.map((team: Team) => (
            <Card key={team.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{team.teamName}</CardTitle>
                    <p className="text-sm text-gray-600 mt-1">
                      {team.tournamentName} - {team.tournamentSeason}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2">
                    {getStatusBadge(team.registrationStatus, 'registration')}
                    {getStatusBadge(team.paymentStatus, 'payment')}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">કેપ્ટન: {team.captainName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">{team.captainMobile}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">ખેલાડીઓ: {team.totalPlayers}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">
                      {new Date(team.createdAt).toLocaleDateString('gu-IN')}
                    </span>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedTeam(selectedTeam === team.id ? null : team.id)}
                    data-testid={`button-view-team-${team.id}`}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    {selectedTeam === team.id ? "વિગતો છુપાવો" : "વિગતો જુઓ"}
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => setEditStatusTeam(team.id)}
                    data-testid={`button-edit-status-${team.id}`}
                  >
                    સ્થિતિ બદલો
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Team Details */}
      {selectedTeam && teamDetails && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              {teamDetails.team.teamName} - સંપૂર્ણ વિગતો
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
              {teamDetails.team.adminComment && (
                <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded">
                  <span className="text-gray-600 font-medium">એડમિન કોમેન્ટ:</span>
                  <p className="mt-1 text-sm">{teamDetails.team.adminComment}</p>
                </div>
              )}
            </div>

            {/* Players List */}
            <h3 className="font-semibold text-lg mb-3">ખેલાડીઓની યાદી</h3>
            <div className="space-y-2">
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
          </CardContent>
        </Card>
      )}

      {/* Edit Status Dialog */}
      {editStatusTeam && (
        <EditStatusDialog
          teamId={editStatusTeam}
          onClose={() => setEditStatusTeam(null)}
          onSubmit={(data) => updateStatusMutation.mutate({ teamId: editStatusTeam, data })}
          isPending={updateStatusMutation.isPending}
        />
      )}
    </div>
  );
}

function EditStatusDialog({ teamId, onClose, onSubmit, isPending }: {
  teamId: number;
  onClose: () => void;
  onSubmit: (data: any) => void;
  isPending: boolean;
}) {
  const [registrationStatus, setRegistrationStatus] = useState("pending");
  const [paymentStatus, setPaymentStatus] = useState("pending");
  const [adminComment, setAdminComment] = useState("");

  const { data: teamDetails } = useQuery<TeamDetails>({
    queryKey: [`/api/cricket/teams/${teamId}`],
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      registrationStatus,
      paymentStatus,
      adminComment: adminComment || null
    });
  };

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>ટીમની સ્થિતિ બદલો</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {teamDetails && (
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="font-medium">{teamDetails.team.teamName}</p>
              <p className="text-sm text-gray-600">કેપ્ટન: {teamDetails.team.captainName}</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">રજીસ્ટ્રેશન સ્થિતિ</label>
            <Select value={registrationStatus} onValueChange={setRegistrationStatus}>
              <SelectTrigger data-testid="select-registration-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">બાકી</SelectItem>
                <SelectItem value="approved">મંજૂર</SelectItem>
                <SelectItem value="rejected">નકારવામાં આવ્યું</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">પેમેન્ટ સ્થિતિ</label>
            <Select value={paymentStatus} onValueChange={setPaymentStatus}>
              <SelectTrigger data-testid="select-payment-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">પેમેન્ટ બાકી</SelectItem>
                <SelectItem value="paid">ચૂકવણી થઈ</SelectItem>
                <SelectItem value="failed">પેમેન્ટ નિષ્ફળ</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">એડમિન કોમેન્ટ (વૈકલ્પિક)</label>
            <Textarea
              value={adminComment}
              onChange={(e) => setAdminComment(e.target.value)}
              placeholder="ટીમ વિશે કોઈ નોંધ અથવા કોમેન્ટ..."
              rows={3}
              data-testid="textarea-admin-comment"
            />
          </div>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
              રદ કરો
            </Button>
            <Button type="submit" disabled={isPending} data-testid="button-save-status">
              {isPending ? "સેવ થઈ રહ્યું છે..." : "સેવ કરો"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
