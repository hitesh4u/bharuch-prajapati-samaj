import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Donors from "@/pages/donors";
import Matrimonial from "@/pages/matrimonial";
import AdminMatrimonial from "@/pages/admin/matrimonial";
import Nav from "@/components/layout/nav";
import "./lib/i18n";

function Router() {
  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main className="container mx-auto px-4 py-8">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/donors" component={Donors} />
          <Route path="/matrimonial" component={Matrimonial} />
          <Route path="/admin/matrimonial" component={AdminMatrimonial} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router />
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;