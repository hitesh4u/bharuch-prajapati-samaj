import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home-page";
import Donors from "@/pages/donors";
import Matrimonial from "@/pages/matrimonial";
import AdminMatrimonial from "@/pages/admin/matrimonial";
import AdminBackups from "@/pages/admin/backups";
import AdminUsers from "@/pages/admin/users";
import Profile from "@/pages/profile";
import AuthPage from "@/pages/auth-page";
import Nav from "@/components/layout/nav";
import "./lib/i18n";
import { AuthProvider } from "@/hooks/use-auth";
import { ProtectedRoute } from "@/components/auth/protected-route";

function Router() {
  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main>
        <Switch>
          <Route path="/" component={HomePage} />
          <Route path="/donors" component={Donors} />
          <Route path="/auth" component={AuthPage} />

          {/* Protected matrimonial routes */}
          <Route path="/matrimonial">
            <ProtectedRoute>
              <Matrimonial />
            </ProtectedRoute>
          </Route>
          <Route path="/admin/matrimonial">
            <ProtectedRoute>
              <AdminMatrimonial />
            </ProtectedRoute>
          </Route>
          <Route path="/admin/users">
            <ProtectedRoute>
              <AdminUsers />
            </ProtectedRoute>
          </Route>
          <Route path="/admin/backups">
            <ProtectedRoute>
              <AdminBackups />
            </ProtectedRoute>
          </Route>
          <Route path="/profile">
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          </Route>
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;