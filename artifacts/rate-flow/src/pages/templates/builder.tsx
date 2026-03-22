import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/ui/page-header";
import { useCreateTemplate, useUpdateTemplate, useGetTemplate } from "@workspace/api-client-react";
import { useRoute, useLocation, Redirect } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, GripVertical, ArrowLeft, Loader2, ArrowUp, ArrowDown } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { toast } from "sonner";
import { useAuth } from "@workspace/replit-auth-web";
import { useQueryClient } from "@tanstack/react-query";
import { getListTemplatesQueryKey, getGetTemplateQueryKey } from "@workspace/api-client-react";

type FieldType = "text" | "number" | "date" | "select" | "textarea";

interface Field {
  id: string;
  name: string;
  type: FieldType;
  required: boolean;
  options?: string[] | null;
}

export default function TemplateBuilder() {
  const [, params] = useRoute("/templates/:id");
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const isEditing = params?.id && params.id !== "new";
  
  const { data: existingTemplate, isLoading: isFetching } = useGetTemplate(params?.id || "", {
    query: { enabled: !!isEditing }
  });

  const createMutation = useCreateTemplate();
  const updateMutation = useUpdateTemplate();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [fields, setFields] = useState<Field[]>([]);

  useEffect(() => {
    if (existingTemplate) {
      setName(existingTemplate.name);
      setDescription(existingTemplate.description || "");
      // Need to cast to compatible type
      setFields(existingTemplate.fields as any);
    } else if (!isEditing && fields.length === 0) {
      // Default initial field for new templates
      setFields([{ id: uuidv4(), name: "New Field", type: "text", required: false }]);
    }
  }, [existingTemplate, isEditing]);

  if (user?.role !== "super") return <Redirect to="/" />;
  if (isEditing && isFetching) {
    return (
      <AppLayout>
        <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
      </AppLayout>
    );
  }

  const addField = () => {
    setFields([...fields, { id: uuidv4(), name: "New Field", type: "text", required: false }]);
  };

  const updateField = (id: string, updates: Partial<Field>) => {
    setFields(fields.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const removeField = (id: string) => {
    setFields(fields.filter(f => f.id !== id));
  };

  const moveField = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index > 0) {
      const newFields = [...fields];
      [newFields[index - 1], newFields[index]] = [newFields[index], newFields[index - 1]];
      setFields(newFields);
    } else if (direction === 'down' && index < fields.length - 1) {
      const newFields = [...fields];
      [newFields[index + 1], newFields[index]] = [newFields[index], newFields[index + 1]];
      setFields(newFields);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) return toast.error("Template name is required");
    if (fields.length === 0) return toast.error("Add at least one field");
    if (fields.some(f => !f.name.trim())) return toast.error("All fields must have a name");

    try {
      const payload = {
        name,
        description,
        fields: fields as any // Cast for API schema
      };

      if (isEditing) {
        await updateMutation.mutateAsync({ id: params!.id, data: payload });
        toast.success("Template updated");
        queryClient.invalidateQueries({ queryKey: getGetTemplateQueryKey(params!.id) });
      } else {
        await createMutation.mutateAsync({ data: payload });
        toast.success("Template created");
      }
      
      queryClient.invalidateQueries({ queryKey: getListTemplatesQueryKey() });
      navigate("/templates");
    } catch (error) {
      toast.error("Failed to save template");
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        <button 
          onClick={() => navigate("/templates")}
          className="flex items-center text-sm font-medium text-slate-500 hover:text-slate-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Templates
        </button>

        <PageHeader 
          title={isEditing ? "Edit Template" : "Create Template"} 
          description="Design the form fields for data entry"
          action={
            <Button onClick={handleSave} disabled={isSaving} className="shadow-lg shadow-primary/20 px-8">
              {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              {isEditing ? "Save Changes" : "Create Template"}
            </Button>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Main config */}
          <div className="md:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 text-lg border-b border-slate-100 pb-2 mb-4">Settings</h3>
              <div>
                <Label htmlFor="name" className="text-slate-700">Template Name *</Label>
                <Input 
                  id="name" 
                  value={name} 
                  onChange={e => setName(e.target.value)} 
                  className="mt-1.5 bg-slate-50 focus:bg-white transition-colors"
                  placeholder="e.g. Weekly Sales Report"
                />
              </div>
              <div>
                <Label htmlFor="desc" className="text-slate-700">Description</Label>
                <Textarea 
                  id="desc" 
                  value={description} 
                  onChange={e => setDescription(e.target.value)}
                  className="mt-1.5 bg-slate-50 focus:bg-white transition-colors min-h-[100px]"
                  placeholder="Optional instructions..."
                />
              </div>
            </div>
          </div>

          {/* Fields Builder */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200/60 shadow-sm">
              <h3 className="font-bold text-slate-900">Form Fields</h3>
              <Button onClick={addField} variant="secondary" size="sm" className="bg-blue-50 text-blue-700 hover:bg-blue-100">
                <Plus className="w-4 h-4 mr-1.5" /> Add Field
              </Button>
            </div>

            <div className="space-y-4">
              {fields.map((field, index) => (
                <div key={field.id} className="bg-white rounded-xl border border-slate-200/60 shadow-sm overflow-hidden group">
                  <div className="flex items-center gap-2 bg-slate-50/80 p-2 border-b border-slate-100">
                    <div className="flex items-center gap-1 text-slate-400 px-2">
                      <button 
                        onClick={() => moveField(index, 'up')} 
                        disabled={index === 0}
                        className="hover:text-slate-800 disabled:opacity-30 disabled:hover:text-slate-400 p-1 rounded hover:bg-slate-200 transition-colors"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => moveField(index, 'down')} 
                        disabled={index === fields.length - 1}
                        className="hover:text-slate-800 disabled:opacity-30 disabled:hover:text-slate-400 p-1 rounded hover:bg-slate-200 transition-colors"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex-1 text-xs font-medium uppercase tracking-wider text-slate-500">
                      Field {index + 1}
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-8 w-8 p-0 text-slate-400 hover:text-red-600 hover:bg-red-50"
                      onClick={() => removeField(field.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs text-slate-500">Field Label</Label>
                      <Input 
                        value={field.name} 
                        onChange={e => updateField(field.id, { name: e.target.value })}
                        placeholder="e.g. Amount"
                        className="h-9 text-sm"
                      />
                    </div>
                    
                    <div className="space-y-1.5">
                      <Label className="text-xs text-slate-500">Field Type</Label>
                      <Select 
                        value={field.type} 
                        onValueChange={(val: any) => updateField(field.id, { type: val })}
                      >
                        <SelectTrigger className="h-9 text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="text">Text (Short)</SelectItem>
                          <SelectItem value="textarea">Textarea (Long)</SelectItem>
                          <SelectItem value="number">Number</SelectItem>
                          <SelectItem value="date">Date</SelectItem>
                          <SelectItem value="select">Dropdown Select</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {field.type === "select" && (
                      <div className="sm:col-span-2 space-y-1.5 bg-slate-50 p-3 rounded-lg border border-slate-100 mt-2">
                        <Label className="text-xs text-slate-500">Dropdown Options (comma separated)</Label>
                        <Input 
                          value={field.options?.join(", ") || ""} 
                          onChange={e => updateField(field.id, { 
                            options: e.target.value.split(",").map(s => s.trim()).filter(Boolean) 
                          })}
                          placeholder="e.g. Option A, Option B, Option C"
                          className="h-9 text-sm bg-white"
                        />
                      </div>
                    )}

                    <div className="sm:col-span-2 flex items-center justify-between pt-2">
                      <Label className="text-sm font-medium text-slate-700 cursor-pointer" htmlFor={`req-${field.id}`}>
                        Required Field
                      </Label>
                      <Switch 
                        id={`req-${field.id}`}
                        checked={field.required}
                        onCheckedChange={checked => updateField(field.id, { required: checked })}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
