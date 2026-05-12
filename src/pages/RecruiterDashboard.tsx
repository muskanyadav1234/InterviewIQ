import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Brain, Search, LogOut, Users, BarChart3, Filter, ChevronRight, Eye, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { useAuth } from "@/hooks/useAuth";

const candidates = [
  { id: 1, name: "Alice Chen", role: "Frontend Developer", score: 85, interviews: 3, trend: "up", email: "alice@email.com" },
  { id: 2, name: "Bob Martinez", role: "Full Stack Engineer", score: 78, interviews: 2, trend: "up", email: "bob@email.com" },
  { id: 3, name: "Carol Patel", role: "Backend Developer", score: 72, interviews: 4, trend: "down", email: "carol@email.com" },
  { id: 4, name: "David Kim", role: "React Developer", score: 88, interviews: 2, trend: "up", email: "david@email.com" },
  { id: 5, name: "Emma Wilson", role: "DevOps Engineer", score: 65, interviews: 1, trend: "neutral", email: "emma@email.com" },
  { id: 6, name: "Frank Lee", role: "ML Engineer", score: 91, interviews: 3, trend: "up", email: "frank@email.com" },
];

const trendData = [
  { week: "W1", avgScore: 68 },
  { week: "W2", avgScore: 72 },
  { week: "W3", avgScore: 70 },
  { week: "W4", avgScore: 76 },
  { week: "W5", avgScore: 79 },
  { week: "W6", avgScore: 82 },
];

export default function RecruiterDashboard() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const filtered = candidates.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) || c.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
              <Brain className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-lg text-foreground">InterviewAI</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Recruiter</span>
            <Button variant="ghost" size="sm" onClick={async () => { await signOut(); navigate("/"); }}
              className="text-muted-foreground hover:text-foreground gap-1">
              <LogOut className="w-4 h-4" /> Logout
            </Button>
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-12 px-6">
        <div className="container mx-auto max-w-6xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="font-display text-3xl font-bold mb-2">Recruiter Dashboard</h1>
            <p className="text-muted-foreground mb-8">Monitor and analyze candidate performance</p>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: "Total Candidates", value: "156", icon: Users, color: "text-primary" },
              { label: "Interviews This Week", value: "24", icon: BarChart3, color: "text-accent" },
              { label: "Avg Score", value: "76%", icon: TrendingUp, color: "text-success" },
              { label: "Top Performer", value: "91%", icon: Eye, color: "text-warning" },
            ].map((s, i) => (
              <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }} className="glass-card p-5">
                <s.icon className={`w-6 h-6 ${s.color} mb-2`} />
                <p className="text-2xl font-display font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Trend Chart */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="glass-card p-6 mb-8">
            <h2 className="font-display font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" /> Performance Trend
            </h2>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 16%)" />
                <XAxis dataKey="week" tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 12 }} />
                <YAxis domain={[60, 90]} tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 12 }} />
                <Tooltip contentStyle={{ background: "hsl(222, 47%, 9%)", border: "1px solid hsl(222, 30%, 16%)", borderRadius: "8px" }} />
                <Line type="monotone" dataKey="avgScore" stroke="hsl(217, 91%, 60%)" strokeWidth={2} dot={{ fill: "hsl(217, 91%, 60%)" }} />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Candidate Table */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="glass-card p-6">
            <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
              <h2 className="font-display font-semibold flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" /> Candidates
              </h2>
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search candidates..." value={search} onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 bg-secondary/50 border-border" />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/50">
                    <th className="text-left py-3 text-muted-foreground font-medium">Name</th>
                    <th className="text-left py-3 text-muted-foreground font-medium">Role</th>
                    <th className="text-center py-3 text-muted-foreground font-medium">Score</th>
                    <th className="text-center py-3 text-muted-foreground font-medium">Interviews</th>
                    <th className="text-center py-3 text-muted-foreground font-medium">Trend</th>
                    <th className="py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => (
                    <tr key={c.id} className="border-b border-border/30 hover:bg-secondary/20 transition-colors cursor-pointer"
                      onClick={() => navigate("/results")}>
                      <td className="py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center text-xs font-bold text-primary-foreground">
                            {c.name.split(" ").map(n => n[0]).join("")}
                          </div>
                          <div>
                            <p className="font-medium">{c.name}</p>
                            <p className="text-xs text-muted-foreground">{c.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 text-muted-foreground">{c.role}</td>
                      <td className="py-3 text-center">
                        <span className={`font-semibold ${c.score >= 80 ? "text-success" : c.score >= 70 ? "text-primary" : "text-warning"}`}>
                          {c.score}%
                        </span>
                      </td>
                      <td className="py-3 text-center text-muted-foreground">{c.interviews}</td>
                      <td className="py-3 text-center">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          c.trend === "up" ? "bg-success/10 text-success" : c.trend === "down" ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"
                        }`}>
                          {c.trend === "up" ? "↑ Improving" : c.trend === "down" ? "↓ Declining" : "→ Stable"}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
