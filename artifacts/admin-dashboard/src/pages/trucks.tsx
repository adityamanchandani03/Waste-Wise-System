import { useListTrucks } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function Trucks() {
  const { data: trucks, isLoading } = useListTrucks();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Fleet Management</h1>
      </div>
      
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Plate Number</TableHead>
              <TableHead>Model</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Capacity (kg)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <Skeleton className="h-4 w-[250px]" />
                    <Skeleton className="h-4 w-[200px]" />
                  </div>
                </TableCell>
              </TableRow>
            ) : trucks?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  No trucks found.
                </TableCell>
              </TableRow>
            ) : (
              trucks?.map((truck) => (
                <TableRow key={truck.id}>
                  <TableCell>
                    <span className="font-mono font-medium">{truck.plateNumber}</span>
                  </TableCell>
                  <TableCell>{truck.model}</TableCell>
                  <TableCell>
                    <Badge variant={
                      truck.status === 'available' ? 'default' :
                      truck.status === 'maintenance' ? 'destructive' : 'secondary'
                    }>
                      {truck.status.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell>{truck.capacity.toLocaleString()}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
