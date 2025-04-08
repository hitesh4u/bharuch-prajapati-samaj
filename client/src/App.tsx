import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home-page";
import Donors from "@/pages/donors";
import Matrimonial from "@/pages/matrimonial";
import Members from "@/pages/members";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminMatrimonial from "@/pages/admin/matrimonial";
import AdminUsers from "@/pages/admin/users";
import AdminSettings from "@/pages/admin/settings";
import AdminCareerGuidance from "@/pages/admin/career-guidance";
import AdminMembers from "@/pages/admin/members";
import AdminAnalytics from "@/pages/admin/analytics";
import WhatsappBroadcast from "@/pages/admin/whatsapp-broadcast";
import Profile from "@/pages/profile";
import AuthPage from "@/pages/auth-page";
import CareerGuidance from "@/pages/career-guidance";
import NotificationsPage from "@/pages/notifications";
import Nav from "@/components/layout/nav";
import "./lib/i18n";
import { AuthProvider } from "@/hooks/use-auth";
import { ProtectedRoute } from "@/components/auth/protected-route";
import GoogleAnalytics from "@/components/analytics/GoogleAnalytics";

function Router() {
  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main>
        <Switch>
          <Route path="/" component={HomePage} />
          <Route path="/donors" component={Donors} />
          <Route path="/auth" component={AuthPage} />
          <Route path="/career-guidance" component={CareerGuidance} />

          {/* Regular matrimonial route - accessible to all authenticated users */}
          <Route path="/matrimonial">
            <ProtectedRoute>
              <Matrimonial />
            </ProtectedRoute>
          </Route>

          {/* Members routes - public access */}
          <Route path="/members" component={Members} />

          {/* Admin routes - protected with adminOnly */}
          <Route path="/admin">
            <ProtectedRoute adminOnly>
              <AdminDashboard />
            </ProtectedRoute>
          </Route>
          <Route path="/admin/matrimonial">
            <ProtectedRoute adminOnly>
              <AdminMatrimonial />
            </ProtectedRoute>
          </Route>
          <Route path="/admin/users">
            <ProtectedRoute adminOnly>
              <AdminUsers />
            </ProtectedRoute>
          </Route>
          <Route path="/admin/settings">
            <ProtectedRoute adminOnly>
              <AdminSettings />
            </ProtectedRoute>
          </Route>
          <Route path="/admin/career-guidance">
            <ProtectedRoute adminOnly>
              <AdminCareerGuidance />
            </ProtectedRoute>
          </Route>
          
          <Route path="/admin/members">
            <ProtectedRoute adminOnly>
              <AdminMembers />
            </ProtectedRoute>
          </Route>

          <Route path="/admin/whatsapp-broadcast">
            <ProtectedRoute adminOnly>
              <WhatsappBroadcast />
            </ProtectedRoute>
          </Route>

          <Route path="/admin/analytics">
            <ProtectedRoute adminOnly>
              <AdminAnalytics />
            </ProtectedRoute>
          </Route>

          <Route path="/profile">
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          </Route>
          
          <Route path="/notifications">
            <ProtectedRoute>
              <NotificationsPage />
            </ProtectedRoute>
          </Route>
          
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  // Replace with your actual Google Analytics Measurement ID when available
  const GOOGLE_ANALYTICS_ID = import.meta.env.VITE_GOOGLE_ANALYTICS_ID || "G-MEASUREMENT-ID";
  
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router />
        <Toaster />
        <GoogleAnalytics measurementId={GOOGLE_ANALYTICS_ID} />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;