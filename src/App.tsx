
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

// Page imports
import Dashboard from "./pages/Dashboard";
import TransactionsList from "./pages/Transactions/TransactionsList";
import TransactionDetails from "./pages/Transactions/TransactionDetails";
import CreateTransaction from "./pages/Transactions/CreateTransaction";
import TransactionStats from "./pages/Transactions/TransactionStats";
import KYCManagement from "./pages/KYC/KYCManagement";
import AlertsList from "./pages/Alerts/AlertsList";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";

// Create a new QueryClient for React Query
const queryClient = new QueryClient();

const App = () => {
  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <Routes>
            <Route path="/" element={<Index />} />
            
            {/* Dashboard routes */}
            <Route path="/dashboard" element={<Dashboard />} />
            
            {/* Transaction routes */}
            <Route path="/transactions" element={<TransactionsList />} />
            <Route path="/transactions/create" element={<CreateTransaction />} />
            <Route path="/transactions/stats" element={<TransactionStats />} />
            <Route path="/transactions/:id" element={<TransactionDetails />} />
            
            {/* KYC routes */}
            <Route path="/kyc" element={<KYCManagement />} />
            
            {/* Alerts routes */}
            <Route path="/alerts" element={<AlertsList />} />
            
            {/* Auth routes */}
            <Route path="/auth/login" element={<Login />} />
            <Route path="/auth/register" element={<Register />} />
            
            {/* Catch-all route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </TooltipProvider>
      </QueryClientProvider>
    </BrowserRouter>
  );
};

export default App;
