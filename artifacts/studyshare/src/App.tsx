import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { Layout } from "./components/layout";
import { AuthGuard } from "./components/auth-guard";

// Pages
import Dashboard from "./pages/dashboard";
import Library from "./pages/library";
import ResourceDetail from "./pages/resource-detail";
import Upload from "./pages/upload";
import Channels from "./pages/channels";
import ChannelDetail from "./pages/channel-detail";
import Leaderboard from "./pages/leaderboard";
import Mentors from "./pages/mentors";
import Calendar from "./pages/calendar";
import Profile from "./pages/profile";
import Admin from "./pages/admin";
import Login from "./pages/login";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoutes() {
  return (
    <AuthGuard>
      <Layout>
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/resources" component={Library} />
          <Route path="/resources/:id" component={ResourceDetail} />
          <Route path="/upload" component={Upload} />
          <Route path="/channels" component={Channels} />
          <Route path="/channels/:id" component={ChannelDetail} />
          <Route path="/leaderboard" component={Leaderboard} />
          <Route path="/mentors" component={Mentors} />
          <Route path="/calendar" component={Calendar} />
          <Route path="/profile" component={Profile} />
          <Route path="/admin" component={Admin} />
          <Route component={NotFound} />
        </Switch>
      </Layout>
    </AuthGuard>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/.*" component={ProtectedRoutes} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
