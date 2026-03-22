import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/ui/page-header";
import { useGetTemplate, useCreateEntry } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { getListEntriesQueryKey } from "@workspace/api-client-react";

export default function NewEntry() {
  const [, navigate] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const templateId = searchParams.get("templateId");
  
  const queryClient = useQueryClient();

  const { data: template, isLoading } = useGetTemplate(templateId || "", {
    query: { enabled: !!templateId }
  });

  const createMutation = useCreateEntry();
  const [formData, setFormData] = useState<Record<string, any>>({});

  useEffect(() => {
    if (!templateId) {
      navigate("/");
    }
  }, [templateId, navigate]);

  if (isLoading || !template) {
    return (
      <AppLayout>
        <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
      </AppLayout>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    const missingFields = template.fields.filter(f => f.required && !formData[f.id]);
    if (missingFields.length > 0) {
      toast.error(`Please fill in all required fields: ${missingFields.map(f => f.name).join(', ')}`);
      return;
    }

    try {
      await createMutation.mutateAsync({
        data: {
          templateId: template.id,
          data: formData
        }
      });
      toast.success("Entry saved successfully!");
      queryClient.invalidateQueries({ queryKey: getListEntriesQueryKey() });
      navigate("/entries");
    } catch (error) {
      toast.error("Failed to save entry");
    }
  };

  const updateField = (id: string, value: any) => {
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <button 
          onClick={() => navigate("/")}
          className="flex items-center text-sm font-medium text-slate-500 hover:text-slate-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
        </button>

        <PageHeader 
          title={template.name} 
          description={template.description || "Complete the form below"}
        />

        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-xl shadow-slate-200/40 p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {template.fields.map(field => (
              <div key={field.id} className="space-y-2">
                <Label className="text-sm font-semibold text-slate-800 flex items-center">
                  {field.name}
                  {field.required && <span className="text-red-500 ml-1">*</span>}
                </Label>
                
                {field.type === "text" && (
                  <Input 
                    required={field.required}
                    value={formData[field.id] || ""}
                    onChange={e => updateField(field.id, e.target.value)}
                    className="bg-slate-50 focus:bg-white h-11 transition-colors"
                  />
                )}
                
                {field.type === "textarea" && (
                  <Textarea 
                    required={field.required}
                    value={formData[field.id] || ""}
                    onChange={e => updateField(field.id, e.target.value)}
                    className="bg-slate-50 focus:bg-white min-h-[100px] transition-colors"
                  />
                )}
                
                {field.type === "number" && (
                  <Input 
                    type="number"
                    required={field.required}
                    value={formData[field.id] || ""}
                    onChange={e => updateField(field.id, parseFloat(e.target.value))}
                    className="bg-slate-50 focus:bg-white h-11 transition-colors"
                  />
                )}
                
                {field.type === "date" && (
                  <Input 
                    type="date"
                    required={field.required}
                    value={formData[field.id] || ""}
                    onChange={e => updateField(field.id, e.target.value)}
                    className="bg-slate-50 focus:bg-white h-11 transition-colors"
                  />
                )}
                
                {field.type === "select" && (
                  <Select 
                    required={field.required}
                    value={formData[field.id] || ""}
                    onValueChange={val => updateField(field.id, val)}
                  >
                    <SelectTrigger className="bg-slate-50 focus:bg-white h-11 transition-colors">
                      <SelectValue placeholder={`Select ${field.name.toLowerCase()}`} />
                    </SelectTrigger>
                    <SelectContent>
                      {field.options?.map(opt => (
                        <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            ))}

            <div className="pt-6 border-t border-slate-100 flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => navigate("/")}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending} className="shadow-lg shadow-primary/20 px-8">
                {createMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Submit Entry
              </Button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
