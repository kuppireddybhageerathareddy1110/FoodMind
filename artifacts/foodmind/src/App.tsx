import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/Layout";
import Home from "@/pages/Home";
import Trucks from "@/pages/Trucks";
import TruckDetail from "@/pages/TruckDetail";
import Menu from "@/pages/Menu";
import OrderTracking from "@/pages/OrderTracking";
import Admin from "@/pages/Admin";
import Chat from "@/pages/Chat";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/trucks" component={Trucks} />
        <Route path="/trucks/:id" component={TruckDetail} />
        <Route path="/menu" component={Menu} />
        <Route path="/order/:code" component={OrderTracking} />
        <Route path="/admin" component={Admin} />
        <Route path="/chat" component={Chat} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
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
