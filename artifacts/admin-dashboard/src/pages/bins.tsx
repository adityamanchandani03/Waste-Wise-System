import { useListBins, useListDrivers, useUpdateBin, getListBinsQueryKey } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";

export default function Bins() {
  const { data: bins, isLoading } = useListBins();
  const { data: drivers } = useListDrivers();
  const updateBin = useUpdateBin();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleAssignDriver = (binId: number, driverId: number | null) => {
    updateBin.mutate({
      id: binId,
      data: { driverId }
    }, {
      onSuccess: () => {
        toast({ title: "Driver assigned successfully" });
        queryClient.invalidateQueries({ queryKey: getListBinsQueryKey() });
      },
      onError: () => {
        toast({ title: "Failed to assign driver", variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Bins Inventory</h1>
      </div>
      
      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Location</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Fill Level</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Driver Assigned</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <Skeleton className="h-4 w-[250px]" />
                    <Skeleton className="h-4 w-[200px]" />
                  </div>
                </TableCell>
              </TableRow>
            ) : bins?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  No bins found.
                </TableCell>
              </TableRow>
            ) : (
              bins?.map((bin) => (
                <TableRow key={bin.id}>
                  <TableCell>
                    <Link href={`/bins/${bin.id}`} className="font-medium hover:underline text-primary">
                      {bin.location}
                    </Link>
                    <div className="text-xs text-muted-foreground">{bin.deviceId}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={
                      bin.status === 'overflow' ? 'destructive' :
                      bin.status === 'full' ? 'destructive' :
                      bin.status === 'half' ? 'secondary' : 'outline'
                    } className="capitalize">
                      {bin.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="w-[200px]">
                    <div className="flex items-center gap-2">
                      <Progress value={bin.fillLevel} className={
                        bin.fillLevel > 90 ? "[&>div]:bg-destructive" :
                        bin.fillLevel > 70 ? "[&>div]:bg-amber-500" : ""
                      } />
                      <span className="text-xs w-8 text-right font-medium">{bin.fillLevel}%</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={
                      bin.priority === 'high' ? 'destructive' :
                      bin.priority === 'medium' ? 'secondary' : 'outline'
                    } className="capitalize">
                      {bin.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="w-[180px] justify-between" disabled={updateBin.isPending}>
                          {bin.driverId ? drivers?.find(d => d.id === bin.driverId)?.name || `Driver #${bin.driverId}` : "Unassigned"}
                          <ChevronDown className="h-4 w-4 opacity-50" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-[180px]">
                        <DropdownMenuItem onClick={() => handleAssignDriver(bin.id, null)}>
                          <span className="text-muted-foreground">Unassign</span>
                        </DropdownMenuItem>
                        {drivers?.map(driver => (
                          <DropdownMenuItem key={driver.id} onClick={() => handleAssignDriver(bin.id, driver.id)}>
                            {driver.name}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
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
