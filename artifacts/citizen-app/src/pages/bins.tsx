import { useState } from "react";
import { Link } from "wouter";
import { useListBins } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Filter } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Bins() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  
  const { data: bins, isLoading } = useListBins();

  const filteredBins = bins?.filter(bin => {
    const matchesSearch = bin.location.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          bin.deviceId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || bin.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Local Bins</h1>
          <p className="text-muted-foreground mt-1">Find public waste bins and check their current status.</p>
        </div>
        
        <div className="flex w-full md:w-auto items-center gap-2">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search location..."
              className="pl-9 bg-card border-none shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px] bg-card border-none shadow-sm">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4" />
                <SelectValue placeholder="Status" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="empty">Empty</SelectItem>
              <SelectItem value="half">Half Full</SelectItem>
              <SelectItem value="full">Full</SelectItem>
              <SelectItem value="overflow">Overflowing</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {isLoading ? (
          Array(8).fill(0).map((_, i) => (
            <Card key={i} className="border-none shadow-sm h-[200px]">
              <CardHeader className="pb-2"><Skeleton className="h-6 w-3/4" /></CardHeader>
              <CardContent><Skeleton className="h-24 w-full" /></CardContent>
            </Card>
          ))
        ) : filteredBins.length === 0 ? (
          <div className="col-span-full py-20 text-center bg-card rounded-2xl border border-dashed">
            <MapPin className="w-12 h-12 mx-auto text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-lg font-medium text-foreground">No bins found</h3>
            <p className="text-muted-foreground">Try adjusting your search or filters.</p>
            <Button 
              variant="outline" 
              className="mt-4"
              onClick={() => { setSearchTerm(""); setStatusFilter("all"); }}
            >
              Clear filters
            </Button>
          </div>
        ) : (
          filteredBins.map(bin => (
            <Link key={bin.id} href={`/bins/${bin.id}`}>
              <Card className="border-none shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer overflow-hidden group h-full flex flex-col">
                <CardHeader className="pb-3 bg-card relative">
                  <div className="absolute top-4 right-4">
                    <Badge variant={
                      bin.status === "empty" ? "secondary" : 
                      bin.status === "half" ? "default" : 
                      "destructive"
                    } className="shadow-sm">
                      {bin.status}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg font-semibold pr-20 line-clamp-2 leading-tight">
                    {bin.location}
                  </CardTitle>
                  <p className="text-xs text-muted-foreground font-mono mt-1">ID: {bin.deviceId}</p>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-end">
                  <div className="space-y-3 mt-auto">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted-foreground">Fill Level</span>
                      <span className="font-semibold">{bin.fillLevel}%</span>
                    </div>
                    <div className="h-3 w-full bg-muted rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-500 ${bin.fillLevel > 80 ? 'bg-destructive' : bin.fillLevel > 50 ? 'bg-amber-500' : 'bg-primary'}`} 
                        style={{ width: `${bin.fillLevel}%` }} 
                      />
                    </div>
                    <div className="pt-2 text-xs text-muted-foreground flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {bin.lat.toFixed(4)}, {bin.lng.toFixed(4)}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
