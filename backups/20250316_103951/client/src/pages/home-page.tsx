import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { Search, Heart, Users, Award } from "lucide-react";
import { motion } from "framer-motion";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { useEffect, useState } from "react";

export default function HomePage() {
  const { t } = useTranslation();
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  const slides = [
    {
      image: "/assets/1735710800413.jpg",
      title: "Young Leaders of Tomorrow",
      description: "Empowering our youth with knowledge and opportunities",
    },
    {
      image: "/assets/1735710800017.jpg",
      title: "Cultural Heritage",
      description: "Preserving and celebrating our rich traditions",
    },
    {
      image: "/assets/1735710799665.jpg",
      title: "Community Crafts",
      description: "Showcasing the artistry of our community members",
    },
    {
      image: "/assets/1735710799494.jpg",
      title: "Community Leadership",
      description: "Working together for a stronger Prajapati Samaj",
    },
    {
      image: "/assets/1735710799441.jpg",
      title: "Community Events",
      description: "Bringing our community together through cultural celebrations",
    },
  ];

  useEffect(() => {
    if (!api) return;

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap());
    });

    // Auto-advance slides every 5 seconds
    const autoAdvance = setInterval(() => {
      api.scrollNext();
    }, 5000);

    return () => clearInterval(autoAdvance);
  }, [api]);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-b from-red-50 to-white">
        <Carousel 
          className="w-full max-w-5xl mx-auto"
          setApi={setApi}
          opts={{
            loop: true,
            align: "start",
          }}
        >
          <CarouselContent>
            {slides.map((slide, index) => (
              <CarouselItem key={index}>
                <motion.div 
                  className="relative h-[500px] flex items-center justify-center p-6"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <div 
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-500 hover:scale-105"
                    style={{ backgroundImage: `url(${slide.image})` }}
                  />
                  <div className="absolute inset-0 bg-black/40" />
                  <div className="relative z-10 text-center max-w-3xl mx-auto">
                    <motion.h1
                      className="text-4xl md:text-5xl font-bold text-white mb-4"
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.2, duration: 0.5 }}
                    >
                      {slide.title}
                    </motion.h1>
                    <motion.p
                      className="text-xl text-white/90 mb-8"
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.4, duration: 0.5 }}
                    >
                      {slide.description}
                    </motion.p>
                  </div>
                </motion.div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="left-4 bg-white/20 hover:bg-white/40 border-none text-white" />
          <CarouselNext className="right-4 bg-white/20 hover:bg-white/40 border-none text-white" />

          {/* Slide indicators */}
          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
            {slides.map((_, index) => (
              <button
                key={index}
                className={`w-2 h-2 rounded-full transition-all ${
                  current === index ? "bg-white w-4" : "bg-white/50"
                }`}
                onClick={() => api?.scrollTo(index)}
              />
            ))}
          </div>
        </Carousel>

        <div className="relative z-10 text-center max-w-3xl mx-auto px-4 py-8">
          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
          >
            <Link href="/matrimonial">
              <Button size="lg" className="bg-red-600 hover:bg-red-700 w-full sm:w-auto">
                <Search className="mr-2 h-4 w-4" />
                {t("home.cta.search", "Find Matches")}
              </Button>
            </Link>
            <Link href="/matrimonial?register=true">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                <Heart className="mr-2 h-4 w-4" />
                {t("home.cta.register", "Create Profile")}
              </Button>
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            {t("home.features.title", "Our Community Features")}
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Link href="/matrimonial">
              <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                <Search className="h-12 w-12 text-red-600 mb-4" />
                <h3 className="text-xl font-semibold mb-2">
                  {t("home.features.matrimonial.title", "Smart Match Search")}
                </h3>
                <p className="text-gray-600">
                  {t("home.features.matrimonial.description", 
                    "Find your perfect match with our advanced search features tailored for the Prajapati community.")}
                </p>
              </Card>
            </Link>
            <Link href="/donors">
              <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                <Users className="h-12 w-12 text-red-600 mb-4" />
                <h3 className="text-xl font-semibold mb-2">
                  {t("home.features.community.title", "Community Support")}
                </h3>
                <p className="text-gray-600">
                  {t("home.features.community.description",
                    "Connect with fellow community members and build lasting relationships.")}
                </p>
              </Card>
            </Link>
            <Link href="/matrimonial?register=true">
              <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                <Award className="h-12 w-12 text-red-600 mb-4" />
                <h3 className="text-xl font-semibold mb-2">
                  {t("home.features.verified.title", "Verified Profiles")}
                </h3>
                <p className="text-gray-600">
                  {t("home.features.verified.description",
                    "Trust in our verified profiles system ensuring authentic connections.")}
                </p>
              </Card>
            </Link>
          </div>
        </div>
      </div>

      {/* Call to Action Section */}
      <div className="bg-red-50 py-16">
        <div className="max-w-3xl mx-auto text-center px-4">
          <Heart className="h-16 w-16 text-red-600 mx-auto mb-6" />
          <h2 className="text-3xl font-bold mb-4">
            {t("home.cta.title", "Ready to Find Your Perfect Match?")}
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            {t("home.cta.description", 
              "Join our growing community of Prajapati families and start your journey today.")}
          </p>
          <Link href="/matrimonial?register=true">
            <Button size="lg" className="bg-red-600 hover:bg-red-700">
              {t("home.cta.button", "Create Your Profile")}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}