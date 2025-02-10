import { Link, useLocation } from "wouter";

export default function Nav() {
  const [location] = useLocation();

  return (
    <nav className="border-b">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/">
            <span className="text-xl font-semibold cursor-pointer">
              Bharuch Prajapati Samaj
            </span>
          </Link>

          <div className="flex gap-6">
            <Link href="/">
              <span className={`cursor-pointer ${location === "/" ? "text-red-600" : ""}`}>
                Home
              </span>
            </Link>
            <Link href="/donors">
              <span className={`cursor-pointer ${location === "/donors" ? "text-red-600" : ""}`}>
                Donors
              </span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}