import { useListComplaints, useUpdateComplaint, getListComplaintsQueryKey } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Complaints() {
  const { data: complaints, isLoading } = useListComplaints();
  const updateComplaint = useUpdateComplaint();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleResolve = (id: number) => {
    updateComplaint.mutate(
      { id, data: { status: 'resolved' } },
      {
        onSuccess: () => {
          toast({ title: "Complaint resolved" });
          queryClient.invalidateQueries({ queryKey: getListComplaintsQueryKey() });
        }
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Citizen Complaints</h1>
      </div>
      
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Citizen</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Bin Ref</TableHead>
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
            ) : complaints?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  No complaints found.
                </TableCell>
              </TableRow>
            ) : (
              complaints?.map((complaint) => (
                <TableRow key={complaint.id}>
                  <TableCell className="whitespace-nowrap">
                    {format(new Date(complaint.createdAt), "MMM d, yyyy")}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{complaint.citizenName}</div>
                    <div className="text-xs text-muted-foreground">{complaint.citizenEmail}</div>
                  </TableCell>
                  <TableCell>
                    <span className="capitalize">{complaint.type.replace('_', ' ')}</span>
                  </TableCell>
                  <TableCell className="max-w-xs truncate" title={complaint.description}>
                    {complaint.description}
                  </TableCell>
                  <TableCell>
                    {complaint.binId ? (
                      <Link href={`/bins/${complaint.binId}`} className="text-primary hover:underline">
                        Bin #{complaint.binId}
                      </Link>
                    ) : (
                      <span className="text-muted-foreground text-sm">None</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={
                      complaint.status === 'open' ? 'destructive' :
                      complaint.status === 'in_progress' ? 'secondary' : 'outline'
                    }>
                      {complaint.status.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {complaint.status !== 'resolved' && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleResolve(complaint.id)}
                        disabled={updateComplaint.isPending}
                      >
                        Resolve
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
