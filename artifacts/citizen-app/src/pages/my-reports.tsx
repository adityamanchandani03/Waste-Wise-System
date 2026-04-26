import { useState } from "react";
import { useListComplaints } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow, format } from "date-fns";
import { ClipboardList, Search, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function MyReports() {
  const [email, setEmail] = useState("");
  const [searchedEmail, setSearchedEmail] = useState("");
  
  const { data: complaints, isLoading } = useListComplaints(
    {}, 
    { query: { enabled: !!searchedEmail, queryKey: ['/api/complaints', 'search', searchedEmail] } }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSearchedEmail(email.trim());
    }
  };

  const filteredComplaints = complaints?.filter(c => c.citizenEmail.toLowerCase() === searchedEmail.toLowerCase()) || [];

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      <div className="text-center space-y-4 mb-10">
        <div className="inline-flex items-center justify-center p-4 bg-primary/10 rounded-full mb-2">
          <ClipboardList className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Track Your Reports</h1>
        <p className="text-muted-foreground max-w-xl mx-auto">
          Enter the email address you used when submitting a report to check its current status.
        </p>
      </div>

      <Card className="border-none shadow-md bg-card mx-auto max-w-lg">
        <CardContent className="p-6">
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
              <Input
                type="email"
                placeholder="Enter your email address..."
                className="pl-10 py-6 text-base bg-background"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <Button type="submit" size="lg" className="px-8 h-auto">Track</Button>
          </form>
        </CardContent>
      </Card>

      {searchedEmail && (
        <div className="mt-12 space-y-6">
          <h2 className="text-xl font-semibold flex items-center justify-between border-b pb-2">
            <span>Results for <span className="text-primary">{searchedEmail}</span></span>
            <Badge variant="outline" className="font-normal text-sm bg-background">
              {filteredComplaints.length} reports found
            </Badge>
          </h2>

          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          ) : filteredComplaints.length === 0 ? (
            <div className="text-center py-16 bg-muted/30 rounded-2xl border border-dashed">
              <ClipboardList className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-40" />
              <h3 className="text-lg font-medium">No reports found</h3>
              <p className="text-muted-foreground">We couldn't find any reports associated with this email address.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredComplaints.map(complaint => (
                <Card key={complaint.id} className="border-none shadow-sm overflow-hidden group">
                  <div className={`h-1 w-full ${
                    complaint.status === 'resolved' ? 'bg-primary' : 
                    complaint.status === 'in_progress' ? 'bg-amber-500' : 'bg-destructive'
                  }`} />
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row gap-6 justify-between md:items-center">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-lg capitalize">{complaint.type.replace('_', ' ')}</span>
                          <span className="text-muted-foreground text-sm border-l pl-2 border-border">
                            {format(new Date(complaint.createdAt), 'MMM d, yyyy')}
                          </span>
                        </div>
                        <p className="text-muted-foreground text-sm line-clamp-2 md:line-clamp-none">
                          "{complaint.description}"
                        </p>
                        {complaint.binId && (
                          <div className="text-xs font-mono text-muted-foreground pt-1">
                            Bin ID: {complaint.binId}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex flex-col items-start md:items-end gap-2 shrink-0 bg-muted/30 p-4 rounded-xl min-w-[160px]">
                        <Badge variant={
                          complaint.status === 'resolved' ? 'default' : 
                          complaint.status === 'in_progress' ? 'secondary' : 'destructive'
                        } className={`px-3 py-1 ${complaint.status === 'resolved' ? 'bg-primary' : ''}`}>
                          {complaint.status === 'open' && <AlertCircle className="w-3 h-3 mr-1.5" />}
                          {complaint.status === 'in_progress' && <Clock className="w-3 h-3 mr-1.5" />}
                          {complaint.status === 'resolved' && <CheckCircle2 className="w-3 h-3 mr-1.5" />}
                          {complaint.status.replace('_', ' ').toUpperCase()}
                        </Badge>
                        <span className="text-xs text-muted-foreground font-medium">
                          {formatDistanceToNow(new Date(complaint.updatedAt), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
