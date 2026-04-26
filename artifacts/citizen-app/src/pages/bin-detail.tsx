import { useParams, Link } from "wouter";
import { useGetBin, useListComplaints } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, AlertTriangle, ArrowLeft, Clock, Info, ShieldAlert } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function BinDetail() {
  const { id } = useParams();
  const binId = parseInt(id || "0", 10);
  
  const { data: bin, isLoading: isBinLoading, isError } = useGetBin(binId, { 
    query: { enabled: !!binId, queryKey: ['/api/bins', binId] } 
  });
  
  const { data: complaints, isLoading: isComplaintsLoading } = useListComplaints(
    { binId }, 
    { query: { enabled: !!binId, queryKey: ['/api/complaints', { binId }] } }
  );

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <AlertTriangle className="h-12 w-12 text-destructive mb-4" />
        <h2 className="text-2xl font-bold mb-2">Bin not found</h2>
        <p className="text-muted-foreground mb-6">The bin you're looking for doesn't exist or was removed.</p>
        <Button asChild><Link href="/bins">Return to Bins</Link></Button>
      </div>
    );
  }

  const linkedComplaints = complaints || [];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Button asChild variant="ghost" size="sm" className="-ml-4 text-muted-foreground">
        <Link href="/bins"><ArrowLeft className="w-4 h-4 mr-2" /> Back to Bins</Link>
      </Button>

      {isBinLoading || !bin ? (
        <div className="space-y-6">
          <Skeleton className="h-12 w-3/4" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton className="h-[300px] md:col-span-2" />
            <Skeleton className="h-[300px]" />
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-foreground">{bin.location}</h1>
                <Badge variant={
                  bin.status === "empty" ? "secondary" : 
                  bin.status === "half" ? "default" : 
                  "destructive"
                } className="text-sm px-3 py-1">
                  {bin.status.toUpperCase()}
                </Badge>
              </div>
              <p className="text-muted-foreground font-mono flex items-center gap-2">
                <Info className="w-4 h-4" /> Device ID: {bin.deviceId}
              </p>
            </div>
            <Button asChild>
              <Link href={`/report?binId=${bin.id}`}>Report Issue with this Bin</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 border-none shadow-md overflow-hidden bg-card">
              <div className="p-6 md:p-10 flex flex-col items-center justify-center min-h-[300px] relative">
                <div className="absolute inset-0 bg-muted/20" />
                <div className="relative z-10 flex flex-col items-center">
                  <div className="text-8xl font-bold tracking-tighter mb-2" style={{ 
                    color: bin.fillLevel > 80 ? 'hsl(var(--destructive))' : bin.fillLevel > 50 ? '#f59e0b' : 'hsl(var(--primary))' 
                  }}>
                    {bin.fillLevel}%
                  </div>
                  <p className="text-xl font-medium text-muted-foreground uppercase tracking-widest">Current Fill Level</p>
                  
                  <div className="w-64 h-4 bg-muted rounded-full mt-8 overflow-hidden shadow-inner">
                    <div 
                      className={`h-full transition-all duration-1000 ease-out ${bin.fillLevel > 80 ? 'bg-destructive' : bin.fillLevel > 50 ? 'bg-amber-500' : 'bg-primary'}`} 
                      style={{ width: `${bin.fillLevel}%` }} 
                    />
                  </div>
                </div>
              </div>
            </Card>

            <div className="space-y-6">
              <Card className="border-none shadow-md bg-card">
                <CardHeader>
                  <CardTitle className="text-lg">Location Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-3 items-start">
                    <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium">Coordinates</p>
                      <p className="text-sm text-muted-foreground font-mono">{bin.lat.toFixed(6)}, {bin.lng.toFixed(6)}</p>
                    </div>
                  </div>
                  <div className="flex gap-3 items-start">
                    <Clock className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium">Last Collected</p>
                      <p className="text-sm text-muted-foreground">
                        {bin.lastCollectedAt 
                          ? formatDistanceToNow(new Date(bin.lastCollectedAt), { addSuffix: true }) 
                          : "No recent collection"}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3 items-start">
                    <ShieldAlert className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium">Priority</p>
                      <p className="text-sm text-muted-foreground capitalize">{bin.priority}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="mt-12">
            <h3 className="text-2xl font-bold mb-6">Recent Reports</h3>
            {isComplaintsLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : linkedComplaints.length === 0 ? (
              <Card className="border-dashed bg-transparent border-2 shadow-none">
                <CardContent className="flex flex-col items-center justify-center py-10">
                  <div className="bg-primary/10 p-4 rounded-full mb-4">
                    <AlertTriangle className="w-8 h-8 text-primary opacity-50" />
                  </div>
                  <p className="text-lg font-medium text-foreground">No reports found</p>
                  <p className="text-muted-foreground mb-6 text-center max-w-sm">This bin has a clean record. Thanks to citizens for keeping it nice!</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {linkedComplaints.map(complaint => (
                  <Card key={complaint.id} className="border-none shadow-sm">
                    <CardContent className="p-5 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge variant={
                            complaint.status === "resolved" ? "secondary" : 
                            complaint.status === "in_progress" ? "default" : "destructive"
                          }>
                            {complaint.status.replace('_', ' ')}
                          </Badge>
                          <span className="text-sm font-medium capitalize text-muted-foreground border-l pl-2 border-border">
                            {complaint.type.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-foreground font-medium">{complaint.description}</p>
                        <p className="text-xs text-muted-foreground">
                          Reported by {complaint.citizenName} • {formatDistanceToNow(new Date(complaint.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
