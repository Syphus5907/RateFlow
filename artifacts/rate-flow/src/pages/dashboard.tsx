import { AppLayout } from "@/components/layout/app-layout";
import { PageHeader } from "@/components/ui/page-header";
import { useListTemplates } from "@workspace/api-client-react";
import { Link } from "wouter";
import { FileText, Plus, ArrowRight, Loader2, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@workspace/replit-auth-web";
import { format } from "date-fns";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: templates, isLoading } = useListTemplates();
  const { user } = useAuth();
  const isSuper = user?.role === "super";

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <AppLayout>
      <div className="mb-10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-display font-bold text-slate-900">
            {getGreeting()}, {user?.firstName || "there"}
          </h1>
          <p className="text-slate-500 mt-2 text-lg">
            Welcome to your Rate Flow dashboard. What would you like to do today?
          </p>
        </motion.div>
      </div>

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-slate-900">Available Templates</h2>
        {isSuper && (
          <Link href="/templates/new">
            <Button variant="outline" className="gap-2 bg-white hover:bg-slate-50 border-slate-200">
              <Plus className="w-4 h-4" />
              Manage Templates
            </Button>
          </Link>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64 bg-white rounded-2xl border border-slate-200/60 shadow-sm">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      ) : !templates || templates.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/60 p-12 text-center shadow-sm flex flex-col items-center">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
            <FileText className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">No templates found</h3>
          <p className="text-slate-500 mb-6 max-w-md mx-auto">
            {isSuper 
              ? "Get started by creating your first data entry template." 
              : "There are no templates available for data entry yet. Please contact an administrator."}
          </p>
          {isSuper && (
            <Link href="/templates/new">
              <Button className="shadow-lg shadow-primary/20">
                <Plus className="w-4 h-4 mr-2" />
                Create Template
              </Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((template, i) => (
            <motion.div 
              key={template.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link href={`/entries/new?templateId=${template.id}`}>
                <div className="group bg-white rounded-2xl p-6 border border-slate-200/60 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300 cursor-pointer h-full flex flex-col">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowRight className="w-4 h-4 text-primary" />
                    </div>
                  </div>
                  
                  <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-primary transition-colors">
                    {template.name}
                  </h3>
                  
                  <p className="text-sm text-slate-500 flex-1 mb-6 line-clamp-2">
                    {template.description || "No description provided."}
                  </p>
                  
                  <div className="flex items-center justify-between text-xs text-slate-400 pt-4 border-t border-slate-100">
                    <span className="font-medium bg-slate-100 px-2 py-1 rounded-md">
                      {template.fields.length} Fields
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {format(new Date(template.createdAt), "MMM d, yyyy")}
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
