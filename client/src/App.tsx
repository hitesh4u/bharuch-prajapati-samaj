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
import AdminSystemSettings from "@/pages/admin/system-settings";
import AdminCareerGuidance from "@/pages/admin/career-guidance";
import AdminMembers from "@/pages/admin/members";
import WhatsappBroadcast from "@/pages/admin/whatsapp-broadcast";
import PaymentVerificationPage from "@/pages/admin/payment-verification";
import AdminNotebookRegistrations from "@/pages/admin/notebook-registrations";
import BackupPage from "@/pages/admin/backup";
import CricketAdmin from "@/pages/admin/cricket";
import StudentRegistration from "@/pages/student-registration";
import StudentAdmin from "@/pages/admin/students";
import PaymentCollection from "@/pages/payment-collection";
import PaymentRequestsAdmin from "@/pages/admin/payment-requests";
import BoardStudentRegistration from "@/pages/board-student-registration";
import BoardStudentsAdmin from "@/pages/admin/board-students";
import BannerGenerator from "@/pages/admin/banner-generator";
import ReceiptGenerator from "@/pages/admin/receipt-generator";
import Profile from "@/pages/profile";
import AuthPage from "@/pages/auth-page";
import CareerGuidance from "@/pages/career-guidance";
import NotificationsPage from "@/pages/notifications";
import NotebookRegistration from "@/pages/notebook-registration";
import NotificationRecipients from "@/pages/admin/notification-recipients";
import FamilyTree from "@/pages/family-tree";
import CricketTournament from "@/pages/cricket-tournament";
import Nav from "@/components/layout/nav";
import "./lib/i18n";
import { AuthProvider } from "@/hooks/use-auth";
import { ProtectedRoute } from "@/components/auth/protected-route";
import ScreenshotProtection from "@/components/ui/screenshot-protection";
import { Suspense } from "react";


function Router() {
  return (
    <div className="min-h-screen bg-background">
      <ScreenshotProtection enabled={true} />
      <Nav />
      <main>
        <Switch>
          <Route path="/" component={HomePage} />
          <Route path="/donors" component={Donors} />
          <Route path="/auth" component={AuthPage} />
          <Route path="/career-guidance" component={CareerGuidance} />
          <Route path="/notebook-registration" component={NotebookRegistration} />

          {/* Regular matrimonial route - accessible to all authenticated users */}
          <Route path="/matrimonial">
            <ProtectedRoute>
              <Matrimonial />
            </ProtectedRoute>
          </Route>

          {/* Members routes - protected access */}
          <Route path="/members">
            <ProtectedRoute>
              <Members />
            </ProtectedRoute>
          </Route>

          {/* Family Tree - protected access */}
          <Route path="/family-tree">
            <ProtectedRoute>
              <FamilyTree />
            </ProtectedRoute>
          </Route>

          {/* Cricket Tournament - protected access */}
          <Route path="/cricket-tournament">
            <ProtectedRoute>
              <CricketTournament />
            </ProtectedRoute>
          </Route>

          {/* Student Registration - protected access */}
          <Route path="/student-registration">
            <ProtectedRoute>
              <StudentRegistration />
            </ProtectedRoute>
          </Route>

          {/* Payment Collection - open for all */}
          <Route path="/payment-collection" component={PaymentCollection} />

          {/* Board Student Registration - open for all */}
          <Route path="/board-student-registration" component={BoardStudentRegistration} />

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

          <Route path="/admin/system-settings">
            <ProtectedRoute adminOnly>
              <AdminSystemSettings />
            </ProtectedRoute>
          </Route>

          <Route path="/admin/payment-verification">
            <ProtectedRoute adminOnly>
              <PaymentVerificationPage />
            </ProtectedRoute>
          </Route>

          <Route path="/admin/notebook-registrations">
            <ProtectedRoute adminOnly>
              <AdminNotebookRegistrations />
            </ProtectedRoute>
          </Route>

          <Route path="/admin/notification-recipients">
            <ProtectedRoute adminOnly>
              <NotificationRecipients />
            </ProtectedRoute>
          </Route>

          <Route path="/admin/backup">
            <ProtectedRoute adminOnly>
              <BackupPage />
            </ProtectedRoute>
          </Route>
          <Route path="/admin/cricket">
            <ProtectedRoute requiredRoles={["admin", "cricketadmin"]}>
              <CricketAdmin />
            </ProtectedRoute>
          </Route>

          <Route path="/admin/students">
            <ProtectedRoute adminOnly>
              <StudentAdmin />
            </ProtectedRoute>
          </Route>

          <Route path="/admin/payment-requests">
            <ProtectedRoute adminOnly>
              <PaymentRequestsAdmin />
            </ProtectedRoute>
          </Route>

          <Route path="/admin/board-students">
            <ProtectedRoute adminOnly>
              <BoardStudentsAdmin />
            </ProtectedRoute>
          </Route>

          <Route path="/admin/banner-generator">
            <ProtectedRoute adminOnly>
              <BannerGenerator />
            </ProtectedRoute>
          </Route>

          <Route path="/admin/receipt-generator">
            <ProtectedRoute adminOnly>
              <ReceiptGenerator />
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
  return (
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={<div>Loading...</div>}>
        <AuthProvider>
          <Router />
          <Toaster />
        </AuthProvider>
      </Suspense>
    </QueryClientProvider>
  );
}

export default App;