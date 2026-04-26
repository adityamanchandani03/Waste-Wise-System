import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useSubmitIotData } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  deviceId: z.string().min(1, "Device ID is required"),
  fillLevel: z.coerce.number().min(0).max(100),
  batteryLevel: z.coerce.number().min(0).max(100).optional(),
  temperature: z.coerce.number().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function IotSimulator() {
  const { toast } = useToast();
  const submitIot = useSubmitIotData();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      deviceId: "ESP32-BIN-001",
      fillLevel: 85,
      batteryLevel: 90,
      temperature: 24
    },
  });

  function onSubmit(values: FormValues) {
    submitIot.mutate(
      { data: values },
      {
        onSuccess: (res) => {
          toast({ 
            title: "Data submitted successfully", 
            description: res.message
          });
          if (res.alertTriggered) {
            toast({
              title: "Alert Triggered!",
              description: `An alert was created for Bin #${res.binId}`,
              variant: "destructive"
            });
          }
        },
        onError: (err) => {
          toast({
            title: "Submission failed",
            description: "Could not submit IoT data",
            variant: "destructive"
          });
        }
      }
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">IoT Sensor Simulator</h1>
        <p className="text-muted-foreground mt-2">
          Test the system by submitting mock data as if you were an ESP32 sensor inside a smart bin.
        </p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Send Telemetry Data</CardTitle>
          <CardDescription>
            Submit an HTTP POST request to /api/iot/data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="deviceId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Device ID</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="fillLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fill Level (%)</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="batteryLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Battery Level (%)</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="temperature"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Temperature (°C)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <Button type="submit" disabled={submitIot.isPending} className="w-full">
                {submitIot.isPending ? "Sending..." : "Transmit Data"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
