import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import Home from "@/pages/Home";
import Chat from "@/pages/Chat";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

function Router() {
  const base = "/FaMex-AI";
  return (
    <Switch>
      <Route path={base + "/"} component={Home} />
      <Route path={base + "/chat"} component={Chat} />
      <Route path={base + "/404"} component={NotFound} />
      {/* Fallback for root and subpaths */}
      <Route path={"/"} component={Home} />
      <Route path={"/chat"} component={Chat} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
