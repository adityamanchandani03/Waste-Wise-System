import { useParams } from "wouter";
import { useGetDriver, getGetDriverQueryKey, useGetDriverBins, getGetDriverBinsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";

export default function DriverDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);

  const { data: driver, isLoading: isLoadingDriver } = useGetDriver(id, {
    query: { enabled: !!id, queryKey: getGetDriverQueryKey(id) }
  });

  const { data: bins, isLoading: isLoadingBins } = useGetDriverBins(id, {
    query: { enabled: !!id, queryKey: getGetDriverBinsQueryKey(id) }
  });

  if (isLoadingDriver) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-6 md:grid-cols-3">
          <Skeleton className="h-48 col-span-1" />
          <Skeleton className="h-48 col-span-2" />
        </div>
      </div>
    );
  }

  if (!driver) return <div>Driver not found</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">{driver.name}</h1>
        <Badge variant={
          driver.status === 'active' ? 'default' :
          driver.status === 'on_route' ? 'secondary' : 'outline'
        } className="text-sm px-3 py-1">
          {driver.status.replace('_', ' ').toUpperCase()}
        </Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Contact & Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm font-medium text-muted-foreground">Phone</div>
              <div className="font-medium">{driver.phone}</div>
            </div>
            <div>
              <div className="text-sm font-medium text-muted-foreground">Email</div>
              <div className="font-medium">{driver.email}</div>
            </div>
            <div>
              <div className="text-sm font-medium text-muted-foreground">License Number</div>
              <div className="font-mono">{driver.licenseNumber}</div>
            </div>
            <div>
              <div className="text-sm font-medium text-muted-foreground">Current Truck</div>
              <div className="font-medium">{driver.truckId ? `Truck #${driver.truckId}` : "Unassigned"}</div>
            </div>
            {driver.lat && driver.lng && (
              <div>
                <div className="text-sm font-medium text-muted-foreground">Live Location</div>
                <div className="font-mono text-sm">{driver.lat.toFixed(4)}, {driver.lng.toFixed(4)}</div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Assigned Bins ({bins?.length || 0})</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingBins ? (
              <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : bins?.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center py-8">
                No bins currently assigned to this driver.
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Location</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Fill Level</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bins?.map((bin) => (
                      <TableRow key={bin.id}>
                        <TableCell>
                          <Link href={`/bins/${bin.id}`} className="font-medium hover:underline text-primary">
                            {bin.location}
                          </Link>
                        </TableCell>
                        <TableCell>
                          <Badge variant={
                            bin.status === 'overflow' ? 'destructive' :
                            bin.status === 'full' ? 'destructive' :
                            bin.status === 'half' ? 'secondary' : 'outline'
                          }>
                            {bin.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="w-[150px]">
                          <div className="flex items-center gap-2">
                            <Progress value={bin.fillLevel} className="h-2" />
                            <span className="text-xs">{bin.fillLevel}%</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
