import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import DashboardLayout from "./components/DashboardLayout";
import PredictionPage from "./pages/PredictionPage";
import ExplainabilityPage from "./pages/ExplainabilityPage";
import FederatedPage from "./pages/FederatedPage";
import InfoPage from "./pages/InfoPage";
import AdminPage from "./pages/AdminPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Home Landing Page */}
          <Route path="/" element={<Index />} />

          {/* Dashboard Structure */}
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Navigate to="/dashboard/prediction" replace />} />
            <Route path="prediction" element={<PredictionPage />} />
            <Route path="explainability" element={<ExplainabilityPage />} />
            <Route path="federated" element={<FederatedPage />} />
            <Route path="info" element={<InfoPage />} />
            <Route path="admin" element={<AdminPage />} />
          </Route>

          {/* Clean URL Slugs */}
          <Route element={<DashboardLayout />}>
            <Route path="/prediction" element={<PredictionPage />} />
            <Route path="/explainability" element={<ExplainabilityPage />} />
            <Route path="/federated" element={<FederatedPage />} />
            <Route path="/dataset" element={<InfoPage />} />
            <Route path="/info" element={<InfoPage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Route>

          {/* Custom 404 Not Found Page */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
