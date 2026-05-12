import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Brain, Play, Upload, Clock, TrendingUp, FileText, User, LogOut, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const suggestions = [
  "Maintain steady eye contact with the camera during responses",
  "Reduce filler words like 'um' and 'uh' for clearer communication",
  "Structure your answers using the STAR method",
  "Practice speaking at a moderate pace for better clarity",
];

export default function CandidateDashboard() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [resumeName, setResumeName] = useState<string | null>(null);
  const [fullName, setFullName] = useState("Candidate");
  const [recordings, setRecordings] = useState<Array<{ id: string; title: string | null; created_at: string; scores: Record<string, number> }>>([]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [{ data: prof }, { data: recs }] = await Promise.all([
        supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
        supabase.from("recordings").select("id, title, created_at, scores").order("created_at", { ascending: false }).limit(10),
      ]);
      if (prof?.full_name) setFullName(prof.full_name);
      if (recs) setRecordings(recs as never);
    })();
  }, [user]);

  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

  const handleResumeSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const okType = /\.(pdf|docx?|txt)$/i.test(file.name);
    if (!okType) {
      toast({ title: "Unsupported file", description: "Please upload PDF, DOC, DOCX or TXT.", variant: "destructive" });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max size is 5MB.", variant: "destructive" });
      return;
    }
    setResumeName(file.name);
    toast({ title: "Resume uploaded", description: `${file.name} ready for AI analysis.` });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar-style nav */}
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
              <Brain className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-lg text-foreground">InterviewAI</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:inline">Candidate</span>
            <Button variant="ghost" size="sm" onClick={handleLogout}
              className="text-muted-foreground hover:text-foreground gap-1">
              <LogOut className="w-4 h-4" /> Logout
            </Button>
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-12 px-6">
        <div className="container mx-auto max-w-6xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="font-display text-3xl font-bold mb-2">Welcome back, {fullName} 👋</h1>
            <p className="text-muted-foreground mb-8">Ready for your next practice interview?</p>
          </motion.div>

          {/* Quick Actions */}
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              onClick={() => navigate("/interview")}
              className="glass-card p-6 cursor-pointer glow-border hover:border-primary/50 transition-all group">
              <Play className="w-8 h-8 text-primary mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="font-display font-semibold text-lg mb-1">Start Interview</h3>
              <p className="text-sm text-muted-foreground">Begin a new AI practice session</p>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
              onClick={() => fileInputRef.current?.click()}
              className="glass-card p-6 cursor-pointer glow-border hover:border-accent/50 transition-all group">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                className="hidden"
                onChange={handleResumeSelect}
              />
              <Upload className="w-8 h-8 text-accent mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="font-display font-semibold text-lg mb-1">Upload Resume</h3>
              <p className="text-sm text-muted-foreground">
                {resumeName ? `Selected: ${resumeName}` : "Get AI-powered resume analysis"}
              </p>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              onClick={() => navigate("/profile")}
              className="glass-card p-6 cursor-pointer glow-border hover:border-warning/50 transition-all group">
              <User className="w-8 h-8 text-warning mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="font-display font-semibold text-lg mb-1">My Profile</h3>
              <p className="text-sm text-muted-foreground">Manage your profile settings</p>
            </motion.div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Past Interviews */}
            <div className="lg:col-span-2">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
                className="glass-card p-6">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-display font-semibold text-lg flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary" /> Interview History
                  </h2>
                </div>
                <div className="space-y-3">
                  {recordings.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      No interviews yet. Start your first practice session!
                    </p>
                  ) : (
                    recordings.map((iv) => {
                      const score = Math.round(Number(iv.scores?.overall ?? 0));
                      return (
                        <div key={iv.id} onClick={() => navigate(`/results/${iv.id}`)}
                          className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 hover:bg-secondary/50 cursor-pointer transition-colors group">
                          <div>
                            <p className="font-medium text-sm">{iv.title || "Mock Interview"}</p>
                            <p className="text-xs text-muted-foreground">{fmtDate(iv.created_at)}</p>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <p className="text-sm font-semibold text-primary">{score}%</p>
                              <p className="text-xs text-muted-foreground">Completed</p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </motion.div>
            </div>

            {/* Suggestions */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              className="glass-card p-6">
              <h2 className="font-display font-semibold text-lg flex items-center gap-2 mb-5">
                <TrendingUp className="w-5 h-5 text-accent" /> Improvement Tips
              </h2>
              <div className="space-y-3">
                {suggestions.map((s, i) => (
                  <div key={i} className="flex gap-3 p-3 rounded-lg bg-secondary/20">
                    <div className="w-6 h-6 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-accent">{i + 1}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{s}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Overall Progress */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="glass-card p-6 mt-6">
            <h2 className="font-display font-semibold text-lg mb-4">Overall Progress</h2>
            <div className="grid md:grid-cols-4 gap-6">
              {[
                { label: "Eye Contact", value: 78, color: "bg-primary" },
                { label: "Voice Confidence", value: 65, color: "bg-accent" },
                { label: "Communication", value: 82, color: "bg-success" },
                { label: "Emotion Control", value: 71, color: "bg-warning" },
              ].map((m) => (
                <div key={m.label}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">{m.label}</span>
                    <span className="text-sm font-semibold">{m.value}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-secondary">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${m.value}%` }}
                      transition={{ duration: 1, delay: 0.5 }}
                      className={`h-full rounded-full ${m.color}`} />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
