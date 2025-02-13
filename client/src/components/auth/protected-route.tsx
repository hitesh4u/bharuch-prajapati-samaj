import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { Redirect } from "wouter";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowSearch?: boolean;
}

export function ProtectedRoute({ children, allowSearch = false }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // Allow access to search functionality without authentication if allowSearch is true
  if (!user && !allowSearch) {
    return <Redirect to="/auth" />;
  }

  return <>{children}</>;
}