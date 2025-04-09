import React, { Suspense } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { Redirect } from "wouter";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { UserRoles } from "@shared/schema";

interface ProtectedRouteProps {
  children: React.ReactNode;
  adminOnly?: boolean;
  matrimonialOnly?: boolean;
  requiredRoles?: string[];
}

// Loading fallback component
const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-[50vh]">
    <div className="text-center">
      <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
      <p className="text-muted-foreground">Loading page content...</p>
    </div>
  </div>
);

// The actual protected route content
const ProtectedRouteContent = ({ 
  children, 
  adminOnly = false, 
  matrimonialOnly = false,
  requiredRoles = []
}: ProtectedRouteProps) => {
  const { user, isLoading, hasRole, isAdmin, isMatrimonialUser } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // If not authenticated, redirect to auth page
  if (!user) {
    return <Redirect to="/auth" />;
  }

  // Check for admin access if route is admin-only
  if (adminOnly && !isAdmin()) {
    return (
      <div className="max-w-2xl mx-auto p-4">
        <Alert variant="destructive">
          <AlertDescription>
            You do not have permission to access this page. This section is restricted to administrators only.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // Check for matrimonial access if route is matrimonial-only
  if (matrimonialOnly && !isAdmin() && !isMatrimonialUser()) {
    return (
      <div className="max-w-2xl mx-auto p-4">
        <Alert variant="destructive">
          <AlertDescription>
            You do not have permission to access this page. This section is restricted to users with matrimonial access.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // Check for specific required roles
  if (requiredRoles.length > 0 && !requiredRoles.some(role => hasRole(role)) && !isAdmin()) {
    return (
      <div className="max-w-2xl mx-auto p-4">
        <Alert variant="destructive">
          <AlertDescription>
            You do not have permission to access this page. This section requires specific role permissions.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // If user is authenticated but not approved
  if (!adminOnly && !user.isApproved) {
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
  if (!adminOnly && user.isBlocked) {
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
};

// The exported component with Suspense handling
export function ProtectedRoute(props: ProtectedRouteProps) {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <ProtectedRouteContent {...props} />
    </Suspense>
  );
}