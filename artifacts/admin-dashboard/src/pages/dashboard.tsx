import { useGetAnalyticsSummary, useListAlerts, useGetBinsByStatus, useGetRecentCollections } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2, Users, AlertTriangle, Truck, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { format } from "date-fns";

export default function Dashboard() {
  const { data: summary, isLoading: isLoadingSummary } = useGetAnalyticsSummary();
  const { data: alerts, isLoading: isLoadingAlerts } = useListAlerts({ resolved: false });
  const { data: binsByStatus, isLoading: isLoadingStatus } = useGetBinsByStatus();
  const { data: recentCollections, isLoading: isLoadingCollections } = useGetRecentCollections();

  if (isLoadingSummary) {
    return <div className="space-y-4">
      <Skeleton className="h-8 w-64" />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32" />)}
      </div>
    </div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Bins</CardTitle>
            <Trash2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary?.totalBins || 0}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-destructive font-medium">{summary?.fullBins || 0}</span> full, 
              <span className="text-destructive font-medium ml-1">{summary?.overflowBins || 0}</span> overflowing
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Drivers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary?.activeDrivers || 0}</div>
            <p className="text-xs text-muted-foreground">
              out of {summary?.totalDrivers || 0} total drivers
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Fleet</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary?.totalTrucks || 0}</div>
            <p className="text-xs text-muted-foreground">
              trucks in service
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Action Required</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{summary?.unresolvedAlerts || 0}</div>
            <p className="text-xs text-muted-foreground">
              unresolved alerts
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Bins by Status</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            {isLoadingStatus ? (
              <Skeleton className="h-[300px] w-full" />
            ) : (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={binsByStatus || []} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="status" 
                      tick={{ fill: 'hsl(var(--muted-foreground))' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(value) => value.charAt(0).toUpperCase() + value.slice(1)}
                    />
                    <YAxis 
                      tick={{ fill: 'hsl(var(--muted-foreground))' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <RechartsTooltip 
                      cursor={{ fill: 'hsl(var(--muted))' }}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    />
                    <Bar 
                      dataKey="count" 
                      fill="hsl(var(--primary))" 
                      radius={[4, 4, 0, 0]}
                      name="Bins"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Active Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingAlerts ? (
              <div className="space-y-4">
                <Skeleton className="h-12" />
                <Skeleton className="h-12" />
              </div>
            ) : alerts?.length === 0 ? (
              <div className="flex h-[250px] items-center justify-center text-sm text-muted-foreground">
                No active alerts. System is stable.
              </div>
            ) : (
              <div className="space-y-4 pr-2 max-h-[300px] overflow-y-auto">
                {alerts?.map(alert => (
                  <div key={alert.id} className="flex items-start justify-between border-b pb-4 last:border-0 last:pb-0">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant={alert.priority === 'critical' ? 'destructive' : alert.priority === 'high' ? 'destructive' : 'secondary'} className="text-[10px] h-5">
                          {alert.priority.toUpperCase()}
                        </Badge>
                        <span className="font-medium text-sm capitalize">{alert.type.replace('_', ' ')}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{alert.message}</p>
                      <p className="text-[10px] text-muted-foreground mt-2">Bin #{alert.binId} • {format(new Date(alert.createdAt), "HH:mm")}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-1">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Collections
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingCollections ? (
              <div className="space-y-2">
                <Skeleton className="h-12" />
                <Skeleton className="h-12" />
              </div>
            ) : recentCollections?.length === 0 ? (
              <p className="text-sm text-muted-foreground">No recent collections.</p>
            ) : (
              <div className="space-y-4">
                {recentCollections?.slice(0, 5).map((event, i) => (
                  <div key={i} className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Trash2 className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{event.location}</p>
                        <p className="text-xs text-muted-foreground">Bin #{event.binId} collected by {event.driverName}</p>
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {format(new Date(event.collectedAt), "h:mm a")}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
