import { useAuth } from "@workspace/replit-auth-web";
import { Redirect } from "wouter";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, ArrowRight, Activity, ShieldCheck, Database } from "lucide-react";
import { motion } from "framer-motion";

export default function Login() {
  const { isAuthenticated, login, isLoading } = useAuth();

  if (isLoading) return null;
  if (isAuthenticated) return <Redirect to="/" />;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 font-sans">
      {/* Left side - Login panel */}
      <div className="w-full md:w-5/12 lg:w-1/3 p-8 md:p-12 lg:p-16 flex flex-col justify-between bg-white shadow-[20px_0_40px_-15px_rgba(0,0,0,0.05)] z-10 relative">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center shadow-lg shadow-primary/20">
              <LayoutDashboard className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-display font-bold text-slate-900 tracking-tight">Rate Flow</span>
          </div>
        </div>

        <div className="my-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-4xl md:text-5xl font-display font-bold text-slate-900 tracking-tight mb-4">
              Streamline your <br />
              <span className="text-gradient">data entry.</span>
            </h1>
            <p className="text-lg text-slate-500 mb-10 leading-relaxed max-w-sm">
              The professional way to capture, manage, and export templated datasets across your entire organization.
            </p>

            <Button 
              onClick={() => login()} 
              size="lg" 
              className="w-full sm:w-auto text-lg h-14 px-8 rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-200"
            >
              Sign In to Continue
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </motion.div>

          <div className="mt-16 space-y-6">
            <Feature icon={Activity} title="Dynamic Templates" desc="Build custom forms instantly" />
            <Feature icon={Database} title="Structured Data" desc="Collect consistent, clean entries" />
            <Feature icon={ShieldCheck} title="Role-based Access" desc="Control exactly who sees what" />
          </div>
        </div>

        <div className="text-sm text-slate-400 font-medium">
          © {new Date().getFullYear()} Rate Flow Enterprise
        </div>
      </div>

      {/* Right side - Image/Decoration */}
      <div className="hidden md:block flex-1 relative bg-slate-900 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 to-slate-900/80 z-10 mix-blend-multiply" />
        <img 
          src={`${import.meta.env.BASE_URL}images/login-bg.png`}
          alt="Abstract dashboard background" 
          className="w-full h-full object-cover opacity-80"
        />
        
        {/* Floating decorative elements */}
        <div className="absolute inset-0 z-20 flex items-center justify-center p-20">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="w-full max-w-2xl aspect-video glass-dark rounded-2xl p-8 flex flex-col gap-6"
          >
            <div className="flex gap-3">
              <div className="w-3 h-3 rounded-full bg-red-400/80" />
              <div className="w-3 h-3 rounded-full bg-yellow-400/80" />
              <div className="w-3 h-3 rounded-full bg-green-400/80" />
            </div>
            <div className="grid grid-cols-3 gap-6 flex-1">
              <div className="col-span-2 space-y-4">
                <div className="h-8 bg-slate-800/50 rounded-lg w-1/3" />
                <div className="h-32 bg-slate-800/30 rounded-xl w-full border border-slate-700/50" />
                <div className="h-4 bg-slate-800/50 rounded flex-1 w-3/4" />
                <div className="h-4 bg-slate-800/50 rounded flex-1 w-1/2" />
              </div>
              <div className="col-span-1 space-y-4">
                <div className="h-24 bg-blue-500/20 border border-blue-500/30 rounded-xl w-full" />
                <div className="h-24 bg-indigo-500/20 border border-indigo-500/30 rounded-xl w-full" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function Feature({ icon: Icon, title, desc }: { icon: any, title: string, desc: string }) {
  return (
    <div className="flex items-start gap-4">
      <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5 text-primary" />
      </div>
      <div>
        <h3 className="font-semibold text-slate-900">{title}</h3>
        <p className="text-sm text-slate-500">{desc}</p>
      </div>
    </div>
  );
}
