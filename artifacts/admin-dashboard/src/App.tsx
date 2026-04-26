import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout/layout";
import Dashboard from "@/pages/dashboard";
import Bins from "@/pages/bins";
import BinDetail from "@/pages/bin-detail";
import Drivers from "@/pages/drivers";
import DriverDetail from "@/pages/driver-detail";
import Trucks from "@/pages/trucks";
import Complaints from "@/pages/complaints";
import Alerts from "@/pages/alerts";
import IotSimulator from "@/pages/iot-simulator";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/bins" component={Bins} />
        <Route path="/bins/:id" component={BinDetail} />
        <Route path="/drivers" component={Drivers} />
        <Route path="/drivers/:id" component={DriverDetail} />
        <Route path="/trucks" component={Trucks} />
        <Route path="/complaints" component={Complaints} />
        <Route path="/alerts" component={Alerts} />
        <Route path="/iot-simulator" component={IotSimulator} />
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
