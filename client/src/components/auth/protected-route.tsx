import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { Redirect } from "wouter";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowSearch?: boolean;
}

export function ProtectedRoute({ children, allowSearch = false }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // If not authenticated or this is not a public search page
  if (!user && !allowSearch) {
    return <Redirect to="/auth" />;
  }

  // If user is authenticated but not approved
  if (user && !user.isApproved) {
    return (
      <div className="max-w-2xl mx-auto p-4">
        <Alert>
          <AlertDescription>
            Your account is pending approval. You will be notified once an admin approves your account.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // If user is authenticated but blocked
  if (user && user.isBlocked) {
    return (
      <div className="max-w-2xl mx-auto p-4">
        <Alert variant="destructive">
          <AlertDescription>
            Your account has been blocked. Please contact the administrator for more information.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return <>{children}</>;
}