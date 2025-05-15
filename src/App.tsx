import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Navigation } from "@/components/Navigation";
import AlertNotification from "@/components/AlertNotification";
import Home from "@/pages/Index";
import Login from "@/pages/Auth/Login";
import Register from "@/pages/Auth/Register";
import Dashboard from "@/pages/Dashboard";
import TransactionsList from "@/pages/Transactions/TransactionsList";
import CreateTransaction from "@/pages/Transactions/CreateTransaction";
import KYCManagement from "@/pages/KYC/KYCManagement";
import KYCSubmission from "@/pages/KYC/KYCSubmission";
import KYCStatus from "@/pages/KYC/KYCStatus";
import AlertsList from "./pages/Alerts/AlertsList";
import TransactionDetails from "./pages/Transactions/TransactionDetails";
import TransactionStats from "./pages/Transactions/TransactionStats";

// Create a new QueryClient for React Query
const queryClient = new QueryClient();

// List of public routes that don't need the Navigation component
const publicRoutes = ['/', '/auth/login', '/auth/register'];

const AppContent = () => {
  const { user } = useAuth();
  const location = useLocation();
  const isPublicRoute = publicRoutes.includes(location.pathname);

  return (
    <div className="min-h-screen bg-gray-50">
      {!isPublicRoute && <Navigation />}
      <div className={`${!isPublicRoute ? 'pt-16' : ''}`}>
        <div className="container mx-auto px-4">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/auth/login" element={<Login />} />
            <Route path="/auth/register" element={<Register />} />

            {/* Protected Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />

            {/* Transaction Routes */}
            <Route path="/transactions" element={
              <ProtectedRoute>
                <TransactionsList />
              </ProtectedRoute>
            } />
            <Route path="/transactions/create" element={
              <ProtectedRoute>
                <CreateTransaction />
              </ProtectedRoute>
            } />
            <Route path="/transactions/stats" element={
              <ProtectedRoute allowedRoles={['admin', 'compliance_officer']}>
                <TransactionStats />
              </ProtectedRoute>
            } />
            <Route path="/transactions/:id" element={
              <ProtectedRoute>
                <TransactionDetails />
              </ProtectedRoute>
            } />

            {/* KYC Routes */}
            <Route path="/kyc" element={
              <ProtectedRoute>
                <KYCManagement />
              </ProtectedRoute>
            } />
            <Route path="/kyc/submit" element={
              <ProtectedRoute>
                <KYCSubmission />
              </ProtectedRoute>
            } />
            <Route path="/kyc/status" element={
              <ProtectedRoute>
                <KYCStatus />
              </ProtectedRoute>
            } />

            {/* Alerts Routes */}
            <Route path="/alerts" element={
              <ProtectedRoute allowedRoles={['admin', 'compliance_officer']}>
                <AlertsList />
              </ProtectedRoute>
            } />

            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AuthProvider>
            <AppContent />
          </AuthProvider>
          <Toaster />
          <Sonner />
        </TooltipProvider>
      </QueryClientProvider>
    </Router>
  );
};

export default App;
