
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { UserDataProvider } from "@/contexts/UserDataContext";
import Index from "./pages/Index";
import DemoStudent from "./pages/DemoStudent";
import NotFound from "./pages/NotFound";
import { AuthPage } from "./components/Auth/AuthPage";
import { PublicPortfolio } from "./pages/PublicPortfolio";
import { SalesROILesson } from "./components/MiniLessons/SalesROILesson";
import { SocialMediaLesson } from "./components/MiniLessons/SocialMediaLesson";
import { NetworkingLesson } from "./components/MiniLessons/NetworkingLesson";
import { CreativityLesson } from "./components/MiniLessons/CreativityLesson";
import { ConfettiSystem } from "@/components/Celebrations/ConfettiSystem";
import { SoundEffects } from "@/components/Celebrations/SoundEffects";
import { CelebrationModal } from "@/components/CelebrationModal";
import { CelebrationProvider, useGlobalCelebration } from "@/contexts/CelebrationContext";

const queryClient = new QueryClient();

const AppWithCelebrations = () => {
  const { celebrationState, stopCelebration } = useGlobalCelebration();

  // Debug logging
  console.log('🎊 App celebration state:', celebrationState);

  return (
    <>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/demo/*" element={<DemoStudent />} />
          <Route path="/portfolio/:username" element={<PublicPortfolio />} />
          <Route path="/lessons/sales-roi" element={<SalesROILesson />} />
          <Route path="/lessons/social-media" element={<SocialMediaLesson />} />
          <Route path="/lessons/networking" element={<NetworkingLesson />} />
          <Route path="/lessons/creativity" element={<CreativityLesson />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
      
      {/* Global celebration components */}
      {celebrationState.isActive && celebrationState.confettiType && (
        <ConfettiSystem
          isActive={celebrationState.isActive}
          type={celebrationState.confettiType}
          duration={celebrationState.duration}
          intensity={celebrationState.intensity}
        />
      )}
      {celebrationState.isActive && celebrationState.soundType && (
        <SoundEffects
          soundType={celebrationState.soundType}
          volume={0.5}
        />
      )}
      
      {/* Global celebration modal */}
      <CelebrationModal
        isOpen={celebrationState.isActive}
        onClose={stopCelebration}
        title="🎉 Challenge Complete!"
        description="You've successfully completed a challenge!"
      />
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <UserDataProvider>
        <CelebrationProvider>
          <TooltipProvider>
            <AppWithCelebrations />
          </TooltipProvider>
        </CelebrationProvider>
      </UserDataProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
