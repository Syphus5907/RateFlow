import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { Redirect, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LayoutDashboard, Activity, ShieldCheck, Database, Eye, EyeOff, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function Login() {
  const { isAuthenticated, login, isLoading } = useAuth();
  const [, navigate] = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isLoading) return null;
  if (isAuthenticated) return <Redirect to="/" />;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const result = await login(username, password);
    setSubmitting(false);
    if (result.error) {
      setError(result.error);
    } else {
      navigate("/");
    }
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 font-sans">
      {/* Left side - Login panel */}
      <div className="w-full md:w-5/12 lg:w-1/3 p-8 md:p-12 lg:p-16 flex flex-col justify-between bg-white shadow-[20px_0_40px_-15px_rgba(0,0,0,0.05)] z-10 relative">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center shadow-lg shadow-primary/20">
              <LayoutDashboard className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-slate-900 tracking-tight">Rate Flow</span>
          </div>
        </div>

        <div className="my-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight mb-2">
              Welcome back
            </h1>
            <p className="text-slate-500 mb-8">
              Sign in to your Rate Flow account
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                  className="h-11"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                    className="h-11 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="text-sm text-red-600 bg-red-50 border border-red-100 px-3 py-2 rounded-lg">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                disabled={submitting}
                className="w-full h-11 text-base font-semibold"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>
          </motion.div>

          <div className="mt-12 space-y-5">
            <Feature icon={Activity} title="Dynamic Templates" desc="Build custom forms instantly" />
            <Feature icon={Database} title="Structured Data" desc="Collect consistent, clean entries" />
            <Feature icon={ShieldCheck} title="Role-based Access" desc="Control exactly who sees what" />
          </div>
        </div>

        <div className="text-sm text-slate-400 font-medium">
          © {new Date().getFullYear()} Rate Flow Enterprise
        </div>
      </div>

      {/* Right side - Decoration */}
      <div className="hidden md:block flex-1 relative bg-slate-900 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 to-slate-900/80 z-10" />
        <img
          src={`${import.meta.env.BASE_URL}images/login-bg.png`}
          alt="Dashboard background"
          className="w-full h-full object-cover opacity-80"
        />

        <div className="absolute inset-0 z-20 flex items-center justify-center p-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="w-full max-w-2xl aspect-video bg-slate-800/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-8 flex flex-col gap-6"
          >
            <div className="flex gap-3">
              <div className="w-3 h-3 rounded-full bg-red-400/80" />
              <div className="w-3 h-3 rounded-full bg-yellow-400/80" />
              <div className="w-3 h-3 rounded-full bg-green-400/80" />
            </div>
            <div className="grid grid-cols-3 gap-6 flex-1">
              <div className="col-span-2 space-y-4">
                <div className="h-8 bg-slate-700/50 rounded-lg w-1/3" />
                <div className="h-32 bg-slate-700/30 rounded-xl w-full border border-slate-700/50" />
                <div className="h-4 bg-slate-700/50 rounded w-3/4" />
                <div className="h-4 bg-slate-700/50 rounded w-1/2" />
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

function Feature({ icon: Icon, title, desc }: { icon: any; title: string; desc: string }) {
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
