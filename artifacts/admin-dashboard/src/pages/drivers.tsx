import { useListDrivers } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";

export default function Drivers() {
  const { data: drivers, isLoading } = useListDrivers();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Drivers</h1>
      </div>
      
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Truck</TableHead>
              <TableHead>License</TableHead>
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
            ) : drivers?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  No drivers found.
                </TableCell>
              </TableRow>
            ) : (
              drivers?.map((driver) => (
                <TableRow key={driver.id}>
                  <TableCell>
                    <Link href={`/drivers/${driver.id}`} className="font-medium hover:underline text-primary">
                      {driver.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">{driver.phone}</div>
                    <div className="text-xs text-muted-foreground">{driver.email}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={
                      driver.status === 'active' ? 'default' :
                      driver.status === 'on_route' ? 'secondary' : 'outline'
                    }>
                      {driver.status.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {driver.truckId ? (
                      <span className="text-sm">Truck #{driver.truckId}</span>
                    ) : (
                      <span className="text-sm text-muted-foreground">None</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-mono">{driver.licenseNumber}</span>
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
