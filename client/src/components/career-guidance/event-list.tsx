import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { Loader2 } from "lucide-react";
import type { CareerGuidanceEvent } from "@shared/schema";
import { format } from "date-fns";
import { gu } from "date-fns/locale";
import { useLocation } from "wouter";

export default function CareerGuidanceEventList() {
  const { t, i18n } = useTranslation();
  const [, setLocation] = useLocation();
  
  const { data: events, isLoading } = useQuery<CareerGuidanceEvent[]>({
    queryKey: ["/api/career-guidance/events"],
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!events?.length) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          No upcoming events
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {events.map((event) => (
        <Card key={event.id}>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle>
                  {i18n.language === "gu" ? event.titleGu : event.title}
                </CardTitle>
                <CardDescription>
                  {t("careerGuidance.eventDetails.date")}: {" "}
                  {format(new Date(event.date), "PPP", {
                    locale: i18n.language === "gu" ? gu : undefined,
                  })}
                  <br />
                  {t("careerGuidance.eventDetails.time")}: {event.time}
                  <br />
                  {t("careerGuidance.eventDetails.venue")}: {" "}
                  {i18n.language === "gu" ? event.venueGu : event.venue}
                </CardDescription>
              </div>
              <Badge variant={event.registrationOpen ? "default" : "secondary"}>
                {event.registrationOpen
                  ? t("careerGuidance.eventDetails.registrationOpen")
                  : t("careerGuidance.eventDetails.registrationClosed")}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              {i18n.language === "gu" ? event.descriptionGu : event.description}
            </p>
            {event.registrationOpen && (
              <Button
                onClick={() => setLocation(`/career-guidance?register=true&eventId=${event.id}`)}
                className="w-full md:w-auto"
              >
                {t("careerGuidance.tabs.register")}
              </Button>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
