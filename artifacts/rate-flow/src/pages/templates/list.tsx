import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/ui/page-header";
import { useListTemplates, useDeleteTemplate } from "@workspace/api-client-react";
import { Link, Redirect } from "wouter";
import { Plus, Edit, Trash2, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@workspace/replit-auth-web";
import { format } from "date-fns";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { getListTemplatesQueryKey } from "@workspace/api-client-react";

export default function TemplatesList() {
  const { data: templates, isLoading } = useListTemplates();
  const deleteMutation = useDeleteTemplate();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  if (user?.role !== "super") {
    return <Redirect to="/" />;
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this template? All associated entries will also be deleted.")) return;
    
    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("Template deleted");
      queryClient.invalidateQueries({ queryKey: getListTemplatesQueryKey() });
    } catch (error) {
      toast.error("Failed to delete template");
    }
  };

  return (
    <AppLayout>
      <PageHeader 
        title="Templates" 
        description="Manage data entry forms and their fields"
        action={
          <Link href="/templates/new">
            <Button className="shadow-lg shadow-primary/20 hover:-translate-y-0.5 transition-transform">
              <Plus className="w-4 h-4 mr-2" />
              New Template
            </Button>
          </Link>
        }
      />

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      ) : !templates || templates.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/60 p-12 text-center shadow-sm">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-900 mb-2">No templates yet</h3>
          <p className="text-slate-500 mb-6">Create a template to define fields for data entry.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50/80 text-slate-500 font-medium border-b border-slate-200/60">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Fields</th>
                  <th className="px-6 py-4">Created</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {templates.map((template) => (
                  <tr key={template.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900">{template.name}</div>
                      <div className="text-slate-500 text-xs mt-1 truncate max-w-xs">{template.description}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                        {template.fields.length} fields
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {format(new Date(template.createdAt), "MMM d, yyyy")}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/templates/${template.id}`}>
                          <Button variant="outline" size="sm" className="h-8">
                            <Edit className="w-4 h-4 mr-1.5" />
                            Edit
                          </Button>
                        </Link>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-8 text-red-600 hover:text-red-700 hover:bg-red-50 border-transparent hover:border-red-200"
                          onClick={() => handleDelete(template.id)}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
