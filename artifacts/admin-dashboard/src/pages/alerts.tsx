import { useListAlerts, useResolveAlert, getListAlertsQueryKey } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2 } from "lucide-react";

export default function Alerts() {
  const { data: alerts, isLoading } = useListAlerts();
  const resolveAlert = useResolveAlert();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleResolve = (id: number) => {
    resolveAlert.mutate(
      { id },
      {
        onSuccess: () => {
          toast({ title: "Alert marked as resolved" });
          queryClient.invalidateQueries({ queryKey: getListAlertsQueryKey() });
        }
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">System Alerts</h1>
      </div>
      
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Time</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Message</TableHead>
              <TableHead>Bin</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <Skeleton className="h-4 w-[250px]" />
                    <Skeleton className="h-4 w-[200px]" />
                  </div>
                </TableCell>
              </TableRow>
            ) : alerts?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  No alerts found.
                </TableCell>
              </TableRow>
            ) : (
              alerts?.map((alert) => (
                <TableRow key={alert.id} className={alert.resolved ? 'opacity-50' : ''}>
                  <TableCell className="whitespace-nowrap">
                    {format(new Date(alert.createdAt), "MMM d, HH:mm")}
                  </TableCell>
                  <TableCell>
                    <Badge variant={
                      alert.priority === 'critical' ? 'destructive' :
                      alert.priority === 'high' ? 'destructive' : 
                      alert.priority === 'medium' ? 'secondary' : 'outline'
                    }>
                      {alert.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="capitalize">{alert.type.replace('_', ' ')}</span>
                  </TableCell>
                  <TableCell>{alert.message}</TableCell>
                  <TableCell>
                    <Link href={`/bins/${alert.binId}`} className="text-primary hover:underline">
                      Bin #{alert.binId}
                    </Link>
                  </TableCell>
                  <TableCell>
                    {alert.resolved ? (
                      <span className="flex items-center text-sm text-green-600">
                        <CheckCircle2 className="mr-1 h-4 w-4" /> Resolved
                      </span>
                    ) : (
                      <span className="text-sm font-medium text-destructive">Active</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {!alert.resolved && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleResolve(alert.id)}
                        disabled={resolveAlert.isPending}
                      >
                        Mark Resolved
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
