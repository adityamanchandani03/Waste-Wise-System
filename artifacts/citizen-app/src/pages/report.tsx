import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateComplaint, useListBins } from "@workspace/api-client-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

const complaintSchema = z.object({
  citizenName: z.string().min(2, "Name must be at least 2 characters"),
  citizenEmail: z.string().email("Invalid email address"),
  type: z.enum(["overflow", "missed_pickup", "damaged_bin", "bad_smell", "other"]),
  description: z.string().min(10, "Please provide more details (at least 10 characters)"),
  binId: z.string().optional(),
});

type ComplaintFormValues = z.infer<typeof complaintSchema>;

export default function Report() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // Extract binId from URL if present
  const urlParams = new URLSearchParams(window.location.search);
  const initialBinId = urlParams.get("binId") || undefined;

  const { data: bins } = useListBins();
  const createComplaint = useCreateComplaint();

  const form = useForm<ComplaintFormValues>({
    resolver: zodResolver(complaintSchema),
    defaultValues: {
      citizenName: "",
      citizenEmail: "",
      type: "overflow",
      description: "",
      binId: initialBinId,
    },
  });

  async function onSubmit(data: ComplaintFormValues) {
    try {
      await createComplaint.mutateAsync({
        data: {
          citizenName: data.citizenName,
          citizenEmail: data.citizenEmail,
          type: data.type,
          description: data.description,
          binId: data.binId ? parseInt(data.binId, 10) : null,
        }
      });
      
      toast({
        title: "Report Submitted Successfully",
        description: "Thank you! We've received your report and will look into it.",
      });
      
      setLocation("/my-reports");
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Submission Failed",
        description: "There was an error submitting your report. Please try again.",
      });
    }
  }

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4">
          <AlertTriangle className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Report an Issue</h1>
        <p className="text-muted-foreground mt-2 max-w-lg mx-auto">
          Help us keep the city clean. Let us know about overflowing bins, missed pickups, or damaged equipment.
        </p>
      </div>

      <Card className="border-none shadow-lg bg-card">
        <CardContent className="p-6 md:p-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="citizenName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Jane Doe" className="bg-background" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="citizenEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input placeholder="jane@example.com" type="email" className="bg-background" {...field} />
                      </FormControl>
                      <FormDescription>We'll send updates about your report here.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Issue Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-background">
                            <SelectValue placeholder="Select issue type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="overflow">Overflowing Bin</SelectItem>
                          <SelectItem value="missed_pickup">Missed Pickup</SelectItem>
                          <SelectItem value="damaged_bin">Damaged Bin</SelectItem>
                          <SelectItem value="bad_smell">Bad Smell / Hygiene</SelectItem>
                          <SelectItem value="other">Other Issue</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="binId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location / Bin (Optional)</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-background">
                            <SelectValue placeholder="Select a nearby bin" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="none">I don't know the exact bin</SelectItem>
                          {bins?.map(bin => (
                            <SelectItem key={bin.id} value={bin.id.toString()}>
                              {bin.location} ({bin.deviceId})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Please provide details about the issue..." 
                        className="min-h-[120px] bg-background resize-none"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                size="lg" 
                className="w-full text-base py-6 rounded-xl"
                disabled={createComplaint.isPending}
              >
                {createComplaint.isPending ? "Submitting..." : "Submit Report"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
