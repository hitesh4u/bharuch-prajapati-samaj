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
import Auth from "@/pages/auth";
import Profile from "@/pages/profile";
import Nav from "@/components/layout/nav";
import { AuthProvider } from "@/hooks/use-auth";
import "./lib/i18n";

function Router() {
  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main>
        <Switch>
          <Route path="/" component={HomePage} />
          <Route path="/donors" component={Donors} />
          <Route path="/matrimonial" component={Matrimonial} />
          <Route path="/admin/matrimonial" component={AdminMatrimonial} />
          <Route path="/admin/backups" component={AdminBackups} />
          <Route path="/auth" component={Auth} />
          <Route path="/profile" component={Profile} />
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