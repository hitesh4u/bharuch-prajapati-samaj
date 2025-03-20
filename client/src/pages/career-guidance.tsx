import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { CalendarDays, Clock, MapPin, Phone, Briefcase, BookOpen, GraduationCap, Building2 } from "lucide-react";
import CareerGuidanceEventList from "@/components/career-guidance/event-list";
import RegistrationForm from "@/components/career-guidance/registration-form";

export default function CareerGuidance() {
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState<string>("register");

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Banner Image */}
      <div className="relative w-full h-48 mb-8 rounded-lg overflow-hidden">
        <img
          src={`${import.meta.env.BASE_URL}attached_assets/DALL·E 2025-03-19 12.02.55 - A professional, rectangular banner image ideal for use as a header in Google Forms for an Academic Career Guidance Program. Include a diverse group of.webp`}
          alt="Career Guidance"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-primary/20 flex items-center justify-start p-8">
          <h1 className="text-3xl font-bold text-white">{t("careerGuidance.title")}</h1>
        </div>
      </div>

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

      {/* Career Paths Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-6">
          {i18n.language === 'gu' ? 'કારકિર્દી માર્ગો' : 'Career Paths'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="pt-6 text-center">
              <GraduationCap className="h-12 w-12 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold">
                {i18n.language === 'gu' ? 'શિક્ષણ' : 'Education'}
              </h3>
            </CardContent>
          </Card>
          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="pt-6 text-center">
              <Building2 className="h-12 w-12 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold">
                {i18n.language === 'gu' ? 'એન્જિનિયરિંગ' : 'Engineering'}
              </h3>
            </CardContent>
          </Card>
          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="pt-6 text-center">
              <BookOpen className="h-12 w-12 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold">
                {i18n.language === 'gu' ? 'મેડિકલ' : 'Medical'}
              </h3>
            </CardContent>
          </Card>
          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="pt-6 text-center">
              <Briefcase className="h-12 w-12 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold">
                {i18n.language === 'gu' ? 'વ્યવસાય' : 'Commerce'}
              </h3>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Guidance Benefits Section */}
      <div className="mb-8 grid md:grid-cols-2 gap-8 items-center">
        <div>
          <img
            src={`${import.meta.env.BASE_URL}attached_assets/DALL·E 2025-03-19 11.57.29 - An inviting, professional image illustrating an Academic Career Guidance Program. The scene shows a welcoming counselor or mentor seated at a desk, in.webp`}
            alt="Career Counselor"
            className="rounded-lg"
          />
        </div>
        <div>
          <h2 className="text-2xl font-semibold mb-4">
            {i18n.language === 'gu' ? 'માર્ગદર્શનના લાભો' : 'Benefits of Guidance'}
          </h2>
          <ul className="space-y-3">
            <li className="flex items-start gap-2">
              <div className="h-2 w-2 mt-2 rounded-full bg-primary" />
              <p>{i18n.language === 'gu' ? 'વ્યવસાયિક નિષ્ણાતો દ્વારા માર્ગદર્શન' : 'Expert guidance by professionals'}</p>
            </li>
            <li className="flex items-start gap-2">
              <div className="h-2 w-2 mt-2 rounded-full bg-primary" />
              <p>{i18n.language === 'gu' ? 'કારકિર્દીની તકો વિશે માહિતી' : 'Information about career opportunities'}</p>
            </li>
            <li className="flex items-start gap-2">
              <div className="h-2 w-2 mt-2 rounded-full bg-primary" />
              <p>{i18n.language === 'gu' ? 'યોગ્ય માર્ગદર્શન અને સલાહ' : 'Proper guidance and counseling'}</p>
            </li>
          </ul>
        </div>
      </div>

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