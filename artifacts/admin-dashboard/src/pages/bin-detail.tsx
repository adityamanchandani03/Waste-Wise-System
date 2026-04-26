import { useParams } from "wouter";
import { useGetBin, getGetBinQueryKey, useListComplaints } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

export default function BinDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);

  const { data: bin, isLoading: isLoadingBin } = useGetBin(id, {
    query: { enabled: !!id, queryKey: getGetBinQueryKey(id) }
  });

  const { data: complaints, isLoading: isLoadingComplaints } = useListComplaints({ binId: id });

  if (isLoadingBin) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  if (!bin) return <div>Bin not found</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Bin: {bin.deviceId}</h1>
        <Badge variant={
          bin.status === 'overflow' ? 'destructive' :
          bin.status === 'full' ? 'destructive' :
          bin.status === 'half' ? 'secondary' : 'outline'
        } className="text-sm px-3 py-1">
          {bin.status.toUpperCase()}
        </Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Status & Location</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm font-medium text-muted-foreground mb-1">Fill Level</div>
              <div className="flex items-center gap-4">
                <Progress value={bin.fillLevel} className="flex-1" />
                <span className="font-bold">{bin.fillLevel}%</span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 pt-4 border-t">
              <div>
                <div className="text-sm font-medium text-muted-foreground">Location</div>
                <div className="font-medium">{bin.location}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-muted-foreground">Coordinates</div>
                <div className="font-mono text-sm">{bin.lat.toFixed(4)}, {bin.lng.toFixed(4)}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-muted-foreground">Priority</div>
                <Badge variant={bin.priority === 'high' ? 'destructive' : bin.priority === 'medium' ? 'secondary' : 'outline'}>
                  {bin.priority}
                </Badge>
              </div>
              <div>
                <div className="text-sm font-medium text-muted-foreground">Last Collected</div>
                <div className="text-sm">{bin.lastCollectedAt ? format(new Date(bin.lastCollectedAt), "PP p") : "Never"}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Assignment & History</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm font-medium text-muted-foreground">Assigned Driver</div>
              <div className="font-medium">{bin.driverId ? `Driver #${bin.driverId}` : "Unassigned"}</div>
            </div>
            
            <div className="pt-4 border-t">
              <div className="text-sm font-medium text-muted-foreground mb-3">Linked Complaints</div>
              {isLoadingComplaints ? (
                <Skeleton className="h-12 w-full" />
              ) : complaints?.length === 0 ? (
                <div className="text-sm text-muted-foreground">No complaints linked to this bin.</div>
              ) : (
                <div className="space-y-3">
                  {complaints?.map(complaint => (
                    <div key={complaint.id} className="text-sm border-l-2 pl-3 py-1 border-primary">
                      <div className="font-medium">{complaint.type.replace('_', ' ')}</div>
                      <div className="text-muted-foreground">{complaint.description}</div>
                      <Badge variant="outline" className="mt-1">{complaint.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
