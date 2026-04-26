import { useListAlerts } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, AlertTriangle, Info, Bell, ShieldAlert } from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

export default function Alerts() {
  // Only fetch unresolved alerts for public view
  const { data: alerts, isLoading } = useListAlerts({ resolved: false });

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
            <Activity className="w-8 h-8 text-primary" />
            System Alerts
          </h1>
          <p className="text-muted-foreground mt-2">
            Live public feed of active service interruptions and critical bin status alerts.
          </p>
        </div>
        <div className="bg-card px-4 py-2 rounded-full border shadow-sm flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-sm font-medium">Live Feed</span>
        </div>
      </div>

      <div className="grid gap-4">
        {isLoading ? (
          Array(4).fill(0).map((_, i) => (
            <Card key={i} className="border-none shadow-sm">
              <CardContent className="p-6"><Skeleton className="h-16 w-full" /></CardContent>
            </Card>
          ))
        ) : !alerts || alerts.length === 0 ? (
          <div className="py-20 text-center bg-card rounded-2xl border border-dashed">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <Bell className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-medium text-foreground">All Clear</h3>
            <p className="text-muted-foreground mt-2 max-w-md mx-auto">
              There are currently no active alerts in the system. Everything is running smoothly.
            </p>
          </div>
        ) : (
          alerts.map(alert => (
            <Card key={alert.id} className="border-none shadow-sm overflow-hidden border-l-4" style={{
              borderLeftColor: 
                alert.priority === 'critical' ? 'hsl(var(--destructive))' : 
                alert.priority === 'high' ? '#f97316' : 
                alert.priority === 'medium' ? '#eab308' : 'hsl(var(--primary))'
            }}>
              <CardContent className="p-6 flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between">
                <div className="flex gap-4 items-start flex-1">
                  <div className={`p-3 rounded-full mt-1 ${
                    alert.priority === 'critical' ? 'bg-destructive/10 text-destructive' : 
                    alert.priority === 'high' ? 'bg-orange-500/10 text-orange-500' : 
                    'bg-primary/10 text-primary'
                  }`}>
                    {alert.priority === 'critical' || alert.priority === 'high' ? (
                      <ShieldAlert className="w-6 h-6" />
                    ) : (
                      <AlertTriangle className="w-6 h-6" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <Badge variant="outline" className={`capitalize font-semibold border-0 ${
                        alert.priority === 'critical' ? 'bg-destructive/10 text-destructive' : 
                        alert.priority === 'high' ? 'bg-orange-500/10 text-orange-500' : 
                        alert.priority === 'medium' ? 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-500' : 
                        'bg-primary/10 text-primary'
                      }`}>
                        {alert.priority} Priority
                      </Badge>
                      <span className="text-sm font-medium capitalize text-muted-foreground">
                        {alert.type.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-lg font-medium text-foreground leading-snug">{alert.message}</p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2 font-mono">
                      <span>Bin ID: {alert.binId}</span>
                    </div>
                  </div>
                </div>
                
                <div className="text-sm text-muted-foreground whitespace-nowrap bg-muted/30 px-4 py-2 rounded-lg self-end sm:self-center text-right">
                  <div className="font-medium text-foreground mb-0.5">
                    {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
                  </div>
                  <div className="text-xs">
                    {format(new Date(alert.createdAt), 'h:mm a')}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
