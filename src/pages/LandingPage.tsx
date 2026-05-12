import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Brain, Video, BarChart3, Mic, Eye, Shield, ArrowRight, Sparkles, Users, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: "easeOut" as const },
  }),
};

const features = [
  { icon: Video, title: "Live Interview Simulation", desc: "Practice with AI-generated questions in a realistic interview environment" },
  { icon: Eye, title: "Eye Contact Tracking", desc: "Real-time analysis of your eye contact and engagement levels" },
  { icon: Mic, title: "Voice Confidence Analysis", desc: "AI-powered voice tone and confidence scoring" },
  { icon: Brain, title: "Emotion Detection", desc: "Facial emotion recognition to help manage interview nerves" },
  { icon: BarChart3, title: "Performance Analytics", desc: "Comprehensive dashboards with detailed performance metrics" },
  { icon: FileText, title: "Resume Analysis", desc: "Smart resume parsing with skill gap identification" },
];

const steps = [
  { num: "01", title: "Sign Up", desc: "Create your candidate or recruiter account" },
  { num: "02", title: "Start Interview", desc: "Begin a simulated interview with AI questions" },
  { num: "03", title: "AI Analysis", desc: "Get real-time feedback on behavior and responses" },
  { num: "04", title: "Review Results", desc: "Access detailed reports and improvement suggestions" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
              <Brain className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-lg text-foreground">InterviewAI</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                Log in
              </Button>
            </Link>
            <Link to="/signup">
              <Button size="sm" className="bg-gradient-primary hover:opacity-90 text-primary-foreground">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(217_91%_60%/0.08),transparent_50%)]" />
        <div className="container mx-auto text-center relative">
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 mb-8">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm text-primary font-medium">AI-Powered Interview Intelligence</span>
          </motion.div>
          <motion.h1 variants={fadeUp} custom={1} initial="hidden" animate="visible"
            className="font-display text-5xl md:text-7xl font-bold leading-tight mb-6 max-w-4xl mx-auto">
            Ace Every Interview with{" "}
            <span className="text-gradient-primary">AI Behavior Analysis</span>
          </motion.h1>
          <motion.p variants={fadeUp} custom={2} initial="hidden" animate="visible"
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            Practice interviews, get real-time feedback on your body language, voice confidence, and emotions. Land your dream job.
          </motion.p>
          <motion.div variants={fadeUp} custom={3} initial="hidden" animate="visible" className="flex items-center justify-center gap-4">
            <Link to="/signup">
              <Button size="lg" className="bg-gradient-primary hover:opacity-90 text-primary-foreground gap-2 px-8">
                Start Interview <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="outline" className="border-border hover:bg-secondary">
                Log In
              </Button>
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div variants={fadeUp} custom={4} initial="hidden" animate="visible"
            className="mt-20 grid grid-cols-3 max-w-lg mx-auto gap-8">
            {[["10K+", "Interviews"], ["95%", "Accuracy"], ["4.9★", "Rating"]].map(([val, label]) => (
              <div key={label}>
                <div className="text-2xl font-display font-bold text-foreground">{val}</div>
                <div className="text-sm text-muted-foreground">{label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="container mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }}
            variants={fadeUp} custom={0} className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">Powerful Features</h2>
            <p className="text-muted-foreground max-w-lg mx-auto">Everything you need to prepare for your next interview</p>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div key={f.title} variants={fadeUp} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true }}
                className="glass-card p-6 glow-border group hover:border-primary/40 transition-all">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <f.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 px-6 bg-secondary/30">
        <div className="container mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }}
            variants={fadeUp} custom={0} className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground">Four simple steps to better interviews</p>
          </motion.div>
          <div className="grid md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            {steps.map((s, i) => (
              <motion.div key={s.num} variants={fadeUp} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true }}
                className="text-center">
                <div className="text-4xl font-display font-bold text-gradient-primary mb-4">{s.num}</div>
                <h3 className="font-display font-semibold mb-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="container mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}
            className="glass-card p-12 text-center max-w-3xl mx-auto relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,hsl(217_91%_60%/0.06),transparent_70%)]" />
            <div className="relative">
              <Users className="w-12 h-12 text-primary mx-auto mb-6" />
              <h2 className="font-display text-3xl font-bold mb-4">Ready to Transform Your Interview Skills?</h2>
              <p className="text-muted-foreground mb-8 max-w-lg mx-auto">Join thousands of candidates who improved their interview performance with AI-powered insights.</p>
              <Link to="/signup">
                <Button size="lg" className="bg-gradient-primary hover:opacity-90 text-primary-foreground gap-2 px-8">
                  Get Started Free <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-border/50">
        <div className="container mx-auto flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Brain className="w-4 h-4 text-primary" />
            <span className="font-display font-semibold text-foreground">InterviewAI</span>
          </div>
          <span>© 2026 InterviewAI. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
