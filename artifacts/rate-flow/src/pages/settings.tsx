import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/ui/page-header";
import { useGetSettings, useUpdateSettings } from "@workspace/api-client-react";
import { Redirect } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Loader2, Save, Settings2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetSettingsQueryKey } from "@workspace/api-client-react";

export default function Settings() {
  const { user } = useAuth();
  const { data: settings, isLoading } = useGetSettings();
  const updateMutation = useUpdateSettings();
  const queryClient = useQueryClient();

  const [appName, setAppName] = useState("");
  const [allowDownload, setAllowDownload] = useState(false);

  useEffect(() => {
    if (settings) {
      setAppName(settings.appName);
      setAllowDownload(settings.allowSubUserDownload);
    }
  }, [settings]);

  if (user?.role !== "super") return <Redirect to="/" />;

  const handleSave = async () => {
    try {
      await updateMutation.mutateAsync({
        data: {
          appName,
          allowSubUserDownload: allowDownload
        }
      });
      toast.success("Settings updated");
      queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
    } catch (e) {
      toast.error("Failed to update settings");
    }
  };

  return (
    <AppLayout>
      <PageHeader 
        title="Application Settings" 
        description="Configure global app behavior"
      />

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
      ) : (
        <div className="max-w-2xl">
          <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6 md:p-8">
            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                <Settings2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">General Configuration</h2>
                <p className="text-sm text-slate-500">Manage basic application info</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="appName" className="text-slate-700 font-semibold">Application Name</Label>
                <Input 
                  id="appName" 
                  value={appName} 
                  onChange={e => setAppName(e.target.value)} 
                  className="max-w-md bg-slate-50 h-11"
                />
                <p className="text-xs text-slate-500 mt-1">This name appears in emails and external communications.</p>
              </div>

              <div className="space-y-4 pt-6 border-t border-slate-100">
                <h3 className="font-semibold text-slate-900">Permissions</h3>
                
                <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div>
                    <Label className="text-sm font-semibold text-slate-800 cursor-pointer" htmlFor="allow-dl">
                      Sub-User Exports
                    </Label>
                    <p className="text-xs text-slate-500 mt-0.5 max-w-sm">
                      Allow users with "sub" role to download their own entries as CSV files.
                    </p>
                  </div>
                  <Switch 
                    id="allow-dl"
                    checked={allowDownload}
                    onCheckedChange={setAllowDownload}
                  />
                </div>
              </div>

              <div className="pt-8 flex justify-end">
                <Button 
                  onClick={handleSave} 
                  disabled={updateMutation.isPending}
                  className="shadow-lg shadow-primary/20 px-8"
                >
                  {updateMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Save Settings
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
