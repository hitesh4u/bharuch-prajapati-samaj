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
} from "@/components/ui/carousel";

export default function HomePage() {
  const { t } = useTranslation();

  const slides = [
    {
      image: "/assets/image_1739367035303.png",
      title: t("home.slider.welcome", "Welcome to Bharuch Prajapati Samaj"),
      description: t("home.slider.description1", "Building stronger community bonds through unity and tradition"),
    },
    {
      image: "/assets/image_1739367035303.png",
      title: t("home.slider.matrimonial", "Find Your Perfect Match"),
      description: t("home.slider.description2", "Connect with compatible partners from our community"),
    },
    {
      image: "/assets/image_1739367035303.png",
      title: t("home.slider.community", "Community Support"),
      description: t("home.slider.description3", "Join our growing network of families and professionals"),
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section with Carousel */}
      <div className="relative bg-gradient-to-b from-red-50 to-white">
        <Carousel className="w-full max-w-5xl mx-auto">
          <CarouselContent>
            {slides.map((slide, index) => (
              <CarouselItem key={index}>
                <div className="relative h-[500px] flex items-center justify-center p-6">
                  <div className="absolute inset-0 opacity-10 bg-center bg-no-repeat bg-contain"
                    style={{ backgroundImage: `url(${slide.image})` }} />
                  <div className="relative z-10 text-center max-w-3xl mx-auto">
                    <motion.img
                      src={slide.image}
                      alt="Prajapati Samaj Logo"
                      className="w-32 h-32 mx-auto mb-6"
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.5 }}
                    />
                    <motion.h1
                      className="text-4xl font-bold text-gray-900 mb-4"
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.2, duration: 0.5 }}
                    >
                      {slide.title}
                    </motion.h1>
                    <motion.p
                      className="text-xl text-gray-600 mb-8"
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.4, duration: 0.5 }}
                    >
                      {slide.description}
                    </motion.p>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="left-4" />
          <CarouselNext className="right-4" />
        </Carousel>

        <div className="relative z-10 text-center max-w-3xl mx-auto px-4 pb-8">
          <motion.div
            className="flex gap-4 justify-center"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
          >
            <Link href="/matrimonial">
              <Button size="lg" className="bg-red-600 hover:bg-red-700">
                {t("home.cta.search", "Find Matches")}
              </Button>
            </Link>
            <Link href="/matrimonial?register=true">
              <Button size="lg" variant="outline">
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