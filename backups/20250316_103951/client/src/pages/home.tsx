import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, Droplet, Users, Heart } from "lucide-react";
import { motion } from "framer-motion";
import { ImageCarousel } from "@/components/ui/image-carousel";
import { useTranslation } from "react-i18next";

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 }
};

const stats = [
  { icon: Droplet, label: "home.stats.activeDonors", value: "100+" },
  { icon: Users, label: "home.stats.livesImpacted", value: "500+" },
  { icon: Heart, label: "home.stats.bloodTypes", value: "All" },
];

const carouselImages = [
  "/images/1735710800413.jpg",
  "/images/1735710800017.jpg",
  "/images/1735710799665.jpg",
  "/images/1735710799494.jpg",
  "/images/1735710799441.jpg"
];

export default function Home() {
  const { t } = useTranslation();

  return (
    <div>
      <div className="relative">
        <ImageCarousel images={carouselImages} />
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <motion.div 
            className="text-center text-white"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <h1 className="text-5xl font-bold mb-6 drop-shadow-lg">
              {t("home.title")}
            </h1>
            <p className="text-xl mb-8 max-w-2xl mx-auto drop-shadow-md">
              {t("home.subtitle")}
            </p>
            <Link href="/donors">
              <Button 
                size="lg" 
                className="bg-red-600 hover:bg-red-700 transform hover:scale-105 transition-all"
              >
                {t("home.findDonorsButton")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.2, duration: 0.5 }}
              className="bg-white rounded-lg shadow-lg p-6 text-center hover:shadow-xl transition-shadow"
            >
              <stat.icon className="mx-auto h-12 w-12 text-red-500 mb-4" />
              <h3 className="text-2xl font-bold mb-2">{stat.value}</h3>
              <p className="text-muted-foreground">{t(stat.label)}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <motion.div 
            className="space-y-4"
            {...fadeIn}
          >
            <h2 className="text-3xl font-semibold">{t("home.mission.title")}</h2>
            <p className="text-muted-foreground text-lg leading-relaxed">
              {t("home.mission.description")}
            </p>
          </motion.div>

          <motion.div 
            className="space-y-4"
            {...fadeIn}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-3xl font-semibold">{t("home.getInvolved.title")}</h2>
            <p className="text-muted-foreground text-lg leading-relaxed">
              {t("home.getInvolved.description")}
            </p>
            <Link href="/donors">
              <Button variant="outline" className="mt-4">
                {t("home.getInvolved.joinButton")}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  );
}