import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetAnalyticsSummary, useListBins } from "@workspace/api-client-react";
import { MapPin, AlertTriangle, Recycle, ArrowRight, Leaf } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: analytics, isLoading: isLoadingAnalytics } = useGetAnalyticsSummary();
  const { data: bins, isLoading: isLoadingBins } = useListBins();

  const attentionBins = bins?.filter(b => b.status === "full" || b.status === "overflow" || b.fillLevel > 80) || [];
  const nearbyBins = bins?.slice(0, 4) || [];

  return (
    <div className="flex flex-col gap-10">
      {/* Hero Section */}
      <section className="relative rounded-3xl overflow-hidden bg-primary/5 border border-primary/10 px-6 py-16 md:py-24 text-center flex flex-col items-center">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent pointer-events-none" />
        <div className="relative z-10 max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary font-medium text-sm mb-4">
            <Leaf className="w-4 h-4" />
            Smart Waste Management
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-foreground tracking-tight">
            Keep our city clean, <br/><span className="text-primary">together.</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            Check local bin status, report issues instantly, and help us maintain a beautiful environment for everyone.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Button asChild size="lg" className="rounded-full px-8 text-base">
              <Link href="/report">Report an Issue</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-full px-8 text-base bg-background">
              <Link href="/bins">Find a Bin</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-card border-none shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <Recycle className="w-4 h-4 text-primary" />
              Monitored Bins
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingAnalytics ? (
              <Skeleton className="h-10 w-24" />
            ) : (
              <div className="text-4xl font-bold text-foreground">{analytics?.totalBins || 0}</div>
            )}
            <p className="text-sm text-muted-foreground mt-1">Across the city</p>
          </CardContent>
        </Card>
        
        <Card className="bg-card border-none shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-destructive" />
              Needing Attention
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingBins ? (
              <Skeleton className="h-10 w-24" />
            ) : (
              <div className="text-4xl font-bold text-foreground">{attentionBins.length}</div>
            )}
            <p className="text-sm text-muted-foreground mt-1">Full or overflowing</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-none shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-500" />
              Active Routes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingAnalytics ? (
              <Skeleton className="h-10 w-24" />
            ) : (
              <div className="text-4xl font-bold text-foreground">{analytics?.activeDrivers || 0}</div>
            )}
            <p className="text-sm text-muted-foreground mt-1">Drivers on duty</p>
          </CardContent>
        </Card>
      </section>

      {/* Nearby Bins */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Nearby Bins</h2>
          <Button asChild variant="ghost" className="text-primary hover:text-primary/80 hover:bg-primary/10">
            <Link href="/bins" className="flex items-center gap-2">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {isLoadingBins ? (
            Array(4).fill(0).map((_, i) => (
              <Card key={i} className="border-none shadow-sm">
                <CardHeader className="pb-2"><Skeleton className="h-5 w-3/4" /></CardHeader>
                <CardContent><Skeleton className="h-20 w-full" /></CardContent>
              </Card>
            ))
          ) : nearbyBins.length === 0 ? (
            <div className="col-span-full text-center py-10 text-muted-foreground bg-muted/30 rounded-xl">
              No bins found in your area.
            </div>
          ) : (
            nearbyBins.map(bin => (
              <Link key={bin.id} href={`/bins/${bin.id}`}>
                <Card className="border-none shadow-sm hover:shadow-md transition-shadow cursor-pointer h-full">
                  <CardHeader className="pb-2 flex flex-row items-start justify-between space-y-0">
                    <CardTitle className="text-base font-medium line-clamp-1">{bin.location}</CardTitle>
                    <Badge variant={
                      bin.status === "empty" ? "secondary" : 
                      bin.status === "half" ? "default" : 
                      bin.status === "full" ? "destructive" : "destructive"
                    }>
                      {bin.status}
                    </Badge>
                  </CardHeader>
                  <CardContent>
                    <div className="mt-4 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Fill Level</span>
                        <span className="font-medium">{bin.fillLevel}%</span>
                      </div>
                      <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${bin.fillLevel > 80 ? 'bg-destructive' : bin.fillLevel > 50 ? 'bg-amber-500' : 'bg-primary'}`} 
                          style={{ width: `${bin.fillLevel}%` }} 
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
