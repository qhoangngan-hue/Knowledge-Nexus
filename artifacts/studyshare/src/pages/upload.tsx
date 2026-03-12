import { useUploadResource, CreateResourceRequestLevel, CreateResourceRequestType } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { UploadCloud, FileType, CheckCircle2 } from "lucide-react";
import { useState } from "react";

const uploadSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Please provide a detailed description"),
  subject: z.string().min(2, "Subject is required"),
  level: z.nativeEnum(CreateResourceRequestLevel),
  type: z.nativeEnum(CreateResourceRequestType),
  fileUrl: z.string().url().optional().or(z.literal("")),
  isAnonymous: z.boolean().default(false),
});

export default function Upload() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isSuccess, setIsSuccess] = useState(false);
  const uploadMutation = useUploadResource();

  const form = useForm<z.infer<typeof uploadSchema>>({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
      title: "", description: "", subject: "", level: "IGCSE", type: "notes", fileUrl: "https://example.com/dummy.pdf", isAnonymous: false
    }
  });

  function onSubmit(values: z.infer<typeof uploadSchema>) {
    // Make fileUrl null if empty to match schema
    const payload = { ...values, fileUrl: values.fileUrl || null };
    
    uploadMutation.mutate({ data: payload }, {
      onSuccess: () => {
        setIsSuccess(true);
        toast({ title: "Success!", description: "Resource uploaded and pending review. You earned coins!" });
      },
      onError: (err: any) => {
        toast({ title: "Upload failed", description: err.message, variant: "destructive" });
      }
    });
  }

  if (isSuccess) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20 animate-in zoom-in-95 duration-500">
        <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-green-100">
          <CheckCircle2 className="w-12 h-12" />
        </div>
        <h1 className="text-4xl font-display font-bold text-foreground mb-4">Upload Successful!</h1>
        <p className="text-xl text-muted-foreground mb-8">
          Thank you for sharing your knowledge. Your resource is pending mentor review. You'll receive your coins once approved.
        </p>
        <Button size="lg" onClick={() => setLocation('/resources')} className="rounded-xl h-14 px-8 text-lg">
          Browse Library
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
      <div>
        <h1 className="text-4xl font-display font-extrabold text-foreground mb-2 flex items-center gap-3">
          <div className="p-3 bg-primary/10 rounded-2xl text-primary"><UploadCloud className="w-8 h-8" /></div>
          Share Resource
        </h1>
        <p className="text-muted-foreground text-lg ml-14">Upload your notes and earn coins to redeem rewards.</p>
      </div>

      <Card className="p-8 rounded-[2rem] shadow-xl shadow-black/5 border border-border">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base">Resource Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. A Level Biology Complete Revision Guide" className="h-12 rounded-xl bg-muted/50" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subject</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Mathematics" className="h-12 rounded-xl bg-muted/50" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="level"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Level</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-12 rounded-xl bg-muted/50">
                          <SelectValue placeholder="Select level" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.values(CreateResourceRequestLevel).map(l => (
                          <SelectItem key={l} value={l}>{l}</SelectItem>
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
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Resource Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-12 rounded-xl bg-muted/50">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.values(CreateResourceRequestType).map(t => (
                        <SelectItem key={t} value={t} className="capitalize">{t.replace('-', ' ')}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Briefly describe what these notes cover..." 
                      className="min-h-[120px] rounded-xl bg-muted/50 resize-none" 
                      {...field} 
                    />
                  </FormControl>
                  <FormDescription>Explain why these notes are helpful.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="fileUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>File URL (Mock Upload)</FormLabel>
                  <FormControl>
                    <Input type="url" placeholder="https://..." className="h-12 rounded-xl bg-muted/50" {...field} />
                  </FormControl>
                  <FormDescription>In a real app, this would be a file dropzone.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="pt-4 border-t border-border">
              <FormField
                control={form.control}
                name="isAnonymous"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-xl border border-primary/20 bg-primary/5 p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base font-bold text-primary">Upload Anonymously</FormLabel>
                      <FormDescription>
                        Hide your name from other students. Mentors can still see it.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" size="lg" disabled={uploadMutation.isPending} className="w-full h-14 text-lg font-bold rounded-xl bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg transition-transform hover:-translate-y-1">
              {uploadMutation.isPending ? "Uploading..." : "Submit Resource"}
            </Button>
          </form>
        </Form>
      </Card>
    </div>
  );
}
