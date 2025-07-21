import { createContext, ReactNode, useContext, useState, useEffect, startTransition } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { insertUserSchema, type User, type InsertUser, UserRoles } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import UserAccountabilityModal from "@/components/matrimonial/user-accountability-modal";

type LoginData = {
  username: string;
  password: string;
};

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
  login: (data: LoginData) => Promise<void>;
  logout: () => Promise<void>;
  register: (data: InsertUser) => Promise<void>;
  refetchUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [safeUser, setSafeUser] = useState<User | null>(null);
  const [safeIsLoading, setSafeIsLoading] = useState(true);
  const [safeError, setSafeError] = useState<Error | null>(null);
  const [showAccountabilityModal, setShowAccountabilityModal] = useState(false);

  const { data: user, error, isLoading, refetch } = useQuery<User>({
    queryKey: ["/api/user"],
    queryFn: async () => {
      try {
        const res = await fetch("/api/user");
        if (res.status === 401) return null;
        const data = await res.json();
        return data;
      } catch (error) {
        return null;
      }
    },
  });
  
  // Use startTransition to avoid React suspense errors
  useEffect(() => {
    startTransition(() => {
      setSafeUser(user ?? null);
      setSafeIsLoading(isLoading);
      setSafeError(error as Error | null);
    });
  }, [user, isLoading, error]);

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginData) => {
      const res = await apiRequest("POST", "/api/login", credentials);
      const data = await res.json();
      // Check if user is approved and not blocked
      if (!data.isApproved) {
        throw new Error("Your account is pending approval. Please wait for admin approval.");
      }
      if (data.isBlocked) {
        throw new Error("Your account has been blocked. Please contact admin.");
      }
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["/api/user"], data);
      // Check if user needs to acknowledge accountability terms
      if (!data.accountabilityAcknowledged) {
        setShowAccountabilityModal(true);
      } else {
        toast({
          title: "Success",
          description: "Successfully logged in",
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: InsertUser) => {
      console.log("Sending registration data:", { ...data, password: '[REDACTED]' });
      const res = await apiRequest("POST", "/api/register", data);
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Registration failed');
      }
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Registration Successful",
        description: "Your account has been created successfully. You can now log in to access all features.",
      });
    },
    onError: (error: Error) => {
      console.error("Registration mutation error:", error);
      toast({
        title: "Error",
        description: error.message || "Registration failed. Please try again.",
        variant: "destructive",
      });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/logout");
    },
    onSuccess: () => {
      queryClient.setQueryData(["/api/user"], null);
      toast({
        title: "Success",
        description: "Successfully logged out",
      });
    },
  });

  // Function to refetch user data
  const refetchUser = async () => {
    try {
      await refetch();
    } catch (error) {
      console.error('Error refetching user data:', error);
    }
  };

  const handleAccountabilityAccept = async () => {
    try {
      const res = await apiRequest("POST", "/api/user/acknowledge-accountability");
      if (res.ok) {
        const updatedUser = await res.json();
        queryClient.setQueryData(["/api/user"], updatedUser);
        setShowAccountabilityModal(false);
        toast({
          title: "Success",
          description: "Successfully logged in",
        });
      }
    } catch (error) {
      console.error("Failed to acknowledge accountability:", error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user: safeUser,
        isLoading: safeIsLoading,
        error: safeError,
        login: loginMutation.mutateAsync,
        logout: logoutMutation.mutateAsync,
        register: registerMutation.mutateAsync,
        refetchUser,
      }}
    >
      {children}
      <UserAccountabilityModal
        open={showAccountabilityModal}
        onOpenChange={setShowAccountabilityModal}
        onAccept={handleAccountabilityAccept}
      />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  
  // Utility functions to check user roles
  const userRole = context.user?.role || '';
  
  const hasRole = (role: string) => {
    return userRole === role;
  };
  
  const isAdmin = () => hasRole(UserRoles.ADMIN);
  const isMatrimonialUser = () => hasRole(UserRoles.MATRIMONIAL);
  const isRegularUser = () => hasRole(UserRoles.USER);
  
  return {
    ...context,
    // Add role checking utilities
    hasRole,
    isAdmin,
    isMatrimonialUser,
    isRegularUser,
    userRole
  };
}