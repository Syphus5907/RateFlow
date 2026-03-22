import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AuthProvider } from "@/lib/auth";

import Login from "./pages/login";
import Dashboard from "./pages/dashboard";
import TemplatesList from "./pages/templates/list";
import TemplateBuilder from "./pages/templates/builder";
import NewEntry from "./pages/entries/new";
import EntriesList from "./pages/entries/list";
import UsersList from "./pages/users/list";
import Settings from "./pages/settings";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/" component={Dashboard} />
      <Route path="/templates" component={TemplatesList} />
      <Route path="/templates/:id" component={TemplateBuilder} />
      <Route path="/entries/new" component={NewEntry} />
      <Route path="/entries" component={EntriesList} />
      <Route path="/users" component={UsersList} />
      <Route path="/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster position="top-center" richColors />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
