import { useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/ui/page-header";
import { useListEntries, useListTemplates, useDeleteEntry, useGetSettings } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, Trash2, Database, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { useAuth } from "@workspace/replit-auth-web";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { getListEntriesQueryKey } from "@workspace/api-client-react";
import { exportToCsv } from "@/lib/export";

export default function EntriesList() {
  const { user } = useAuth();
  const isSuper = user?.role === "super";
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("all");
  
  const queryClient = useQueryClient();
  const { data: settings } = useGetSettings();
  const { data: templates } = useListTemplates();
  const { data: entries, isLoading } = useListEntries(
    selectedTemplateId !== "all" ? { templateId: selectedTemplateId } : undefined
  );
  
  const deleteMutation = useDeleteEntry();

  const canDownload = isSuper || settings?.allowSubUserDownload;

  const handleDownload = () => {
    if (!entries || entries.length === 0) return toast.error("No entries to download");
    if (!templates) return;

    // Build flat array for CSV
    const rows: any[][] = [];
    
    // If a specific template is selected, we use its fields as headers. 
    // If "All", we export standard meta columns + raw JSON string
    if (selectedTemplateId !== "all") {
      const template = templates.find(t => t.id === selectedTemplateId);
      if (!template) return;
      
      const headers = ["ID", "Submitted By", "Date", ...template.fields.map(f => f.name)];
      rows.push(headers);

      entries.forEach(entry => {
        const row = [
          entry.id,
          entry.submittedBy,
          format(new Date(entry.createdAt), "yyyy-MM-dd HH:mm"),
          ...template.fields.map(f => entry.data[f.id] || "")
        ];
        rows.push(row);
      });
      exportToCsv(`${template.name.replace(/\s+/g, '_')}_export.csv`, rows);
    } else {
      rows.push(["ID", "Template ID", "Submitted By", "Date", "Data (JSON)"]);
      entries.forEach(entry => {
        rows.push([
          entry.id,
          entry.templateId,
          entry.submittedBy,
          format(new Date(entry.createdAt), "yyyy-MM-dd HH:mm"),
          JSON.stringify(entry.data)
        ]);
      });
      exportToCsv(`all_entries_export.csv`, rows);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure?")) return;
    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("Entry deleted");
      queryClient.invalidateQueries({ queryKey: getListEntriesQueryKey() });
    } catch (e) {
      toast.error("Failed to delete");
    }
  };

  // Find the template for an entry to display its fields in the table (when specific template selected)
  const currentTemplate = selectedTemplateId !== "all" 
    ? templates?.find(t => t.id === selectedTemplateId) 
    : null;

  return (
    <AppLayout>
      <PageHeader 
        title="Entries" 
        description="View and export collected data"
        action={
          <div className="flex items-center gap-3">
            <Select value={selectedTemplateId} onValueChange={setSelectedTemplateId}>
              <SelectTrigger className="w-[200px] bg-white">
                <SelectValue placeholder="All Templates" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Templates</SelectItem>
                {templates?.map(t => (
                  <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            {canDownload && (
              <Button onClick={handleDownload} variant="outline" className="bg-white">
                <Download className="w-4 h-4 mr-2" /> Export CSV
              </Button>
            )}
          </div>
        }
      />

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
      ) : !entries || entries.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/60 p-16 text-center shadow-sm">
          <Database className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-900 mb-2">No entries found</h3>
          <p className="text-slate-500">There is no data to display for the selected filter.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50/80 text-slate-500 font-medium border-b border-slate-200/60 whitespace-nowrap">
                <tr>
                  <th className="px-6 py-4">Submitted By</th>
                  <th className="px-6 py-4">Date</th>
                  {currentTemplate ? (
                    currentTemplate.fields.slice(0, 4).map(f => (
                      <th key={f.id} className="px-6 py-4">{f.name}</th>
                    ))
                  ) : (
                    <th className="px-6 py-4">Template</th>
                  )}
                  {isSuper && <th className="px-6 py-4 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {entries.map(entry => (
                  <tr key={entry.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {entry.submittedBy}
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {format(new Date(entry.createdAt), "MMM d, yyyy HH:mm")}
                    </td>
                    
                    {currentTemplate ? (
                      currentTemplate.fields.slice(0, 4).map(f => (
                        <td key={f.id} className="px-6 py-4 text-slate-600 truncate max-w-[200px]">
                          {String(entry.data[f.id] || "-")}
                        </td>
                      ))
                    ) : (
                      <td className="px-6 py-4 text-slate-600">
                        {templates?.find(t => t.id === entry.templateId)?.name || entry.templateId}
                      </td>
                    )}
                    
                    {isSuper && (
                      <td className="px-6 py-4 text-right">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0 text-slate-400 hover:text-red-600 hover:bg-red-50"
                          onClick={() => handleDelete(entry.id)}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    )}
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
