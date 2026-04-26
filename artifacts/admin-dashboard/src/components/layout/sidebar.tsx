import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Trash2, 
  Users, 
  Truck, 
  AlertCircle, 
  MessageSquareWarning,
  Activity
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Bins", href: "/bins", icon: Trash2 },
  { name: "Drivers", href: "/drivers", icon: Users },
  { name: "Fleet", href: "/trucks", icon: Truck },
  { name: "Alerts", href: "/alerts", icon: AlertCircle },
  { name: "Complaints", href: "/complaints", icon: MessageSquareWarning },
  { name: "IoT Simulator", href: "/iot-simulator", icon: Activity },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="flex h-full w-64 flex-col border-r bg-sidebar text-sidebar-foreground">
      <div className="flex h-14 items-center border-b border-sidebar-border px-6">
        <Activity className="mr-2 h-6 w-6 text-primary" />
        <span className="font-bold tracking-tight">EcoCommand</span>
      </div>
      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-3">
          {navigation.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "group flex items-center rounded-md px-3 py-2 text-sm font-medium",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                )}
              >
                <item.icon
                  className={cn(
                    "mr-3 h-5 w-5 flex-shrink-0",
                    isActive ? "text-primary" : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground/70"
                  )}
                  aria-hidden="true"
                />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
