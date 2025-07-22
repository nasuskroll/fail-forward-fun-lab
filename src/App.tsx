
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { AuthPage } from "./components/Auth/AuthPage";
import { SalesROILesson } from "./components/MiniLessons/SalesROILesson";
import { SocialMediaLesson } from "./components/MiniLessons/SocialMediaLesson";
import { NetworkingLesson } from "./components/MiniLessons/NetworkingLesson";
import { CreativityLesson } from "./components/MiniLessons/CreativityLesson";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/lessons/sales-roi" element={<SalesROILesson />} />
            <Route path="/lessons/social-media" element={<SocialMediaLesson />} />
            <Route path="/lessons/networking" element={<NetworkingLesson />} />
            <Route path="/lessons/creativity" element={<CreativityLesson />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
