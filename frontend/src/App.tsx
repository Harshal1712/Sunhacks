import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { RepoProvider } from "@/context/RepoContext";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import { DeveloperHealthPage } from "./components/dashboard/DeveloperHealthPage";
import { FileRiskPage } from "./components/dashboard/FileRiskPage";
import { TechDebtPage } from "./components/dashboard/TechDebtPage";
import { BusinessReportPage } from "./components/dashboard/BusinessReportPage";
import { SettingsPage } from "./components/dashboard/SettingsPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <RepoProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/"          element={<Index />} />
            <Route path="/health"    element={<DeveloperHealthPage />} />
            <Route path="/risk"      element={<FileRiskPage />} />
            <Route path="/tech-debt" element={<TechDebtPage />} />
            <Route path="/report"    element={<BusinessReportPage />} />
            <Route path="/settings"  element={<SettingsPage />} />
            <Route path="*"          element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </RepoProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
