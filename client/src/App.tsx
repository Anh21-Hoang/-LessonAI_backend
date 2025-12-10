import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Landing from "@/pages/landing";
import AuthPage from "@/pages/auth-page";
import LessonPlans from "@/pages/lesson-plans";
import LessonPlanForm from "@/pages/lesson-plan-form";
import LessonPlanResult from "@/pages/lesson-plan-result";
import AdminPage from "@/pages/admin";
import AdminWebsite from "@/pages/admin-website";
import AdminPrompts from "@/pages/admin-prompts";
import AdminApiKeys from "@/pages/admin-api-keys";
import AdminReferenceMaterials from "@/pages/admin-reference-materials";
import ReferenceMaterials from "@/pages/reference-materials";
import ProgramsPage from "@/pages/programs";
import ProgramDetailPage from "@/pages/program-detail";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/auth" component={AuthPage} />
        </>
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/lesson-plans" component={LessonPlans} />
          <Route path="/create" component={LessonPlanForm} />
          <Route path="/lesson-plan/create" component={LessonPlanForm} />
          <Route path="/lesson-plan/:id" component={LessonPlanResult} />
          <Route path="/reference-materials" component={ReferenceMaterials} />
          <Route path="/admin" component={AdminPage} />
          <Route path="/admin/website" component={AdminWebsite} />
          <Route path="/admin/prompts" component={AdminPrompts} />
          <Route path="/admin/api-keys" component={AdminApiKeys} />
          <Route path="/admin/reference-materials" component={AdminReferenceMaterials} />
          <Route path="/programs" component={ProgramsPage} />
          <Route path="/programs/:id" component={ProgramDetailPage} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
