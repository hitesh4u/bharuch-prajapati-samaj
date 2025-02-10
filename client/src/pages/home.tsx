import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function Home() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-red-600 to-red-400 bg-clip-text text-transparent">
          Bharuch Prajapati Samaj
        </h1>
        <p className="text-muted-foreground text-lg mb-6">
          Together in service of our community through blood donation
        </p>
        <Link href="/donors">
          <Button size="lg" className="bg-red-600 hover:bg-red-700">
            Find Blood Donors
          </Button>
        </Link>
      </div>

      <div className="grid gap-8 md:grid-cols-2 mt-12">
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold">Our Mission</h2>
          <p className="text-muted-foreground">
            To create a robust network of blood donors within our community,
            ensuring that help is always at hand when needed. We believe in the
            power of community service and saving lives through voluntary blood
            donation.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-semibold">Get Involved</h2>
          <p className="text-muted-foreground">
            Whether you're a donor or someone in need, our platform makes it easy
            to connect. Register as a donor today or search our database to find
            compatible donors in your area.
          </p>
        </div>
      </div>
    </div>
  );
}
