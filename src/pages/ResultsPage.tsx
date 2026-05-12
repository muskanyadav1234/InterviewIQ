import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Brain, Download, ArrowLeft, Eye, Volume2, MessageSquare, Smile, Target, TrendingUp, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell,
} from "recharts";
import { supabase } from "@/integrations/supabase/client";

type Recording = {
  id: string;
  title: string | null;
  created_at: string;
  storage_path: string;
  scores: {
    overall?: number; eyeContact?: number; confidence?: number;
    communication?: number; emotionControl?: number; hesitation?: number;
    headMovement?: number; emotionCounts?: Record<string, number>;
    questionScores?: number[];
  };
};

const EMOTION_COLORS: Record<string, string> = {
  happy: "hsl(142, 72%, 45%)",
  neutral: "hsl(215, 20%, 55%)",
  surprised: "hsl(170, 80%, 50%)",
  sad: "hsl(217, 91%, 60%)",
  angry: "hsl(0, 72%, 55%)",
  fearful: "hsl(38, 92%, 55%)",
  disgusted: "hsl(280, 60%, 55%)",
  "no face": "hsl(222, 30%, 30%)",
};

export default function ResultsPage() {
  const { id } = useParams();
  const [rec, setRec] = useState<Recording | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      let q = supabase.from("recordings").select("*").order("created_at", { ascending: false }).limit(1);
      if (id) q = supabase.from("recordings").select("*").eq("id", id).limit(1);
      const { data } = await q;
      const row = data?.[0] as Recording | undefined;
      if (row) {
        setRec(row);
        const { data: signed } = await supabase.storage.from("recordings").createSignedUrl(row.storage_path, 3600);
        if (signed?.signedUrl) setVideoUrl(signed.signedUrl);
      }
      setLoading(false);
    })();
  }, [id]);

  const s = rec?.scores ?? {};
  const overall = s.overall ?? 0;

  const radarData = useMemo(() => [
    { metric: "Eye Contact", value: s.eyeContact ?? 0 },
    { metric: "Confidence", value: s.confidence ?? 0 },
    { metric: "Communication", value: s.communication ?? 0 },
    { metric: "Emotion Control", value: s.emotionControl ?? 0 },
    { metric: "Clarity", value: Math.max(0, 100 - (s.hesitation ?? 0)) },
    { metric: "Steadiness", value: Math.max(0, 100 - (s.headMovement ?? 0)) },
  ], [s]);

  const emotionData = useMemo(() => {
    const counts = s.emotionCounts ?? {};
    const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
    return Object.entries(counts).map(([k, v]) => ({
      emotion: k.charAt(0).toUpperCase() + k.slice(1),
      value: Math.round((v / total) * 100),
      color: EMOTION_COLORS[k.toLowerCase()] ?? "hsl(217, 91%, 60%)",
    })).filter((e) => e.value > 0);
  }, [s]);

  const questionScores = useMemo(() =>
    (s.questionScores ?? []).map((score, i) => ({ q: `Q${i + 1}`, score })),
    [s]);

  const feedback = useMemo(() => {
    const out: { type: "success" | "warning"; text: string }[] = [];
    if ((s.eyeContact ?? 0) >= 70) out.push({ type: "success", text: `Strong eye contact maintained (${s.eyeContact}%)` });
    else out.push({ type: "warning", text: `Improve eye contact — currently ${s.eyeContact ?? 0}%. Look directly at the camera.` });
    if ((s.confidence ?? 0) >= 60) out.push({ type: "success", text: `Confident vocal delivery (${s.confidence}%)` });
    else out.push({ type: "warning", text: `Speak louder and more assertively (voice confidence ${s.confidence ?? 0}%)` });
    if ((s.hesitation ?? 0) <= 30) out.push({ type: "success", text: "Good speaking pace with minimal pauses" });
    else out.push({ type: "warning", text: `Reduce silent pauses (${s.hesitation}% of time)` });
    if ((s.headMovement ?? 0) <= 30) out.push({ type: "success", text: "Steady head posture throughout" });
    else out.push({ type: "warning", text: `Try to keep head movements minimal (${s.headMovement}%)` });
    return out;
  }, [s]);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading results…</div>;
  if (!rec) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 text-muted-foreground">
      <p>No interview found.</p>
      <Link to="/candidate" className="text-primary underline text-sm">Go back</Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/candidate" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          {videoUrl && (
            <a href={videoUrl} download={`interview-${rec.id}.webm`}>
              <Button variant="outline" size="sm" className="gap-2">
                <Download className="w-4 h-4" /> Download Recording
              </Button>
            </a>
          )}
        </div>
      </nav>

      <main className="pt-24 pb-12 px-6">
        <div className="container mx-auto max-w-6xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
            <h1 className="font-display text-3xl font-bold mb-2">Interview Results</h1>
            <p className="text-muted-foreground mb-6">
              {rec.title ?? "Mock Interview"} — {new Date(rec.created_at).toLocaleString()}
            </p>
            <div className="inline-flex items-center justify-center w-32 h-32 rounded-full border-4 border-primary/30 relative">
              <div className="absolute inset-2 rounded-full bg-gradient-primary opacity-10" />
              <div className="text-center relative">
                <span className="text-4xl font-display font-bold text-primary">{overall}</span>
                <span className="block text-xs text-muted-foreground">/ 100</span>
              </div>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">Overall Performance Score</p>
          </motion.div>

          {videoUrl && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-4 mb-8">
              <h2 className="font-display font-semibold mb-3 text-sm">Your Recording</h2>
              <video src={videoUrl} controls className="w-full rounded-lg max-h-[420px] bg-black" />
            </motion.div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: "Eye Contact", value: s.eyeContact ?? 0, icon: Eye, color: "text-primary" },
              { label: "Voice Confidence", value: s.confidence ?? 0, icon: Volume2, color: "text-accent" },
              { label: "Communication", value: s.communication ?? 0, icon: MessageSquare, color: "text-success" },
              { label: "Emotion Control", value: s.emotionControl ?? 0, icon: Smile, color: "text-warning" },
            ].map((m, i) => (
              <motion.div key={m.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }} className="glass-card p-5 text-center">
                <m.icon className={`w-6 h-6 ${m.color} mx-auto mb-2`} />
                <p className="text-2xl font-display font-bold">{m.value}%</p>
                <p className="text-xs text-muted-foreground mt-1">{m.label}</p>
              </motion.div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            <motion.div className="glass-card p-6">
              <h2 className="font-display font-semibold mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" /> Strengths & Weaknesses
              </h2>
              <ResponsiveContainer width="100%" height={280}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="hsl(222, 30%, 16%)" />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} />
                  <Radar name="Score" dataKey="value" stroke="hsl(217, 91%, 60%)"
                    fill="hsl(217, 91%, 60%)" fillOpacity={0.2} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </motion.div>

            <motion.div className="glass-card p-6">
              <h2 className="font-display font-semibold mb-4 flex items-center gap-2">
                <Smile className="w-5 h-5 text-warning" /> Emotion Distribution
              </h2>
              {emotionData.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-12">No emotion data captured.</p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={emotionData} dataKey="value" nameKey="emotion" cx="50%" cy="50%"
                      outerRadius={90} innerRadius={50}
                      label={({ emotion, value }) => `${emotion} ${value}%`} labelLine={false}>
                      {emotionData.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: "hsl(222, 47%, 9%)", border: "1px solid hsl(222, 30%, 16%)", borderRadius: "8px" }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </motion.div>
          </div>

          {questionScores.length > 0 && (
            <motion.div className="glass-card p-6 mb-8">
              <h2 className="font-display font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-accent" /> Performance by Question
              </h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={questionScores}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 16%)" />
                  <XAxis dataKey="q" tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: "hsl(222, 47%, 9%)", border: "1px solid hsl(222, 30%, 16%)", borderRadius: "8px" }} />
                  <Bar dataKey="score" fill="hsl(217, 91%, 60%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>
          )}

          <motion.div className="glass-card p-6">
            <h2 className="font-display font-semibold mb-4 flex items-center gap-2">
              <Brain className="w-5 h-5 text-primary" /> AI Feedback & Suggestions
            </h2>
            <div className="space-y-3">
              {feedback.map((f, i) => (
                <div key={i} className={`flex gap-3 p-3 rounded-lg ${f.type === "success" ? "bg-success/5" : "bg-warning/5"}`}>
                  {f.type === "success"
                    ? <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
                    : <AlertCircle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />}
                  <p className="text-sm text-muted-foreground">{f.text}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}