import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { CalendarDays, Clock, MapPin, Phone } from "lucide-react";
import CareerGuidanceEventList from "@/components/career-guidance/event-list";
import RegistrationForm from "@/components/career-guidance/registration-form";

export default function CareerGuidance() {
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState<string>("register");

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">{t("careerGuidance.title")}</h1>

      {/* Event Details Card */}
      <Card className="mb-8 bg-primary/5">
        <CardContent className="pt-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <CalendarDays className="h-5 w-5 text-primary mt-1" />
                <div>
                  <p className="font-medium">
                    {i18n.language === 'gu' ? 'ઇવેન્ટની તારીખ:' : 'Event Date:'}
                  </p>
                  <p>{i18n.language === 'gu' ? '20-એપ્રિલ-2025' : '20-April-2025'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-primary mt-1" />
                <div>
                  <p className="font-medium">
                    {i18n.language === 'gu' ? 'ઇવેન્ટ રજીસ્ટ્રેશન:' : 'Event Registration:'}
                  </p>
                  <p>{i18n.language === 'gu' ? '8:30 થી 9:00' : '8:30 to 9:00'}</p>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary mt-1" />
                <div>
                  <p className="font-medium">
                    {i18n.language === 'gu' ? 'ઇવેન્ટનું સરનામું:' : 'Event Address:'}
                  </p>
                  <p>
                    {i18n.language === 'gu'
                      ? 'નારાયણ વિદ્યાલય શાળા, શક્તિનાથ, ભરૂચ'
                      : 'Narayan Vidhyalay School, Shaktinath, Bharuch'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-primary mt-1" />
                <div>
                  <p className="font-medium">
                    {i18n.language === 'gu' ? 'અમારો સંપર્ક કરો:' : 'Contact Us:'}
                  </p>
                  <p>9429427319, 9998946476</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="upcoming">{t("careerGuidance.tabs.upcoming")}</TabsTrigger>
          <TabsTrigger value="register">{t("careerGuidance.tabs.register")}</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-6">
          <CareerGuidanceEventList />
        </TabsContent>

        <TabsContent value="register">
          <RegistrationForm />
        </TabsContent>
      </Tabs>
    </div>
  );
}