import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Brain, ArrowLeft, Save, LogOut, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

export default function ProfilePage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fullName, setFullName] = useState("");
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [role, setRole] = useState<"candidate" | "recruiter">("candidate");

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, headline, bio, role")
        .eq("id", user.id)
        .maybeSingle();
      if (!error && data) {
        setFullName(data.full_name ?? "");
        setHeadline(data.headline ?? "");
        setBio(data.bio ?? "");
        setRole((data.role as "candidate" | "recruiter") ?? "candidate");
      }
      setLoading(false);
    })();
  }, [user]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName, headline, bio })
      .eq("id", user.id);
    setSaving(false);
    if (error) toast({ title: "Save failed", description: error.message, variant: "destructive" });
    else toast({ title: "Profile saved" });
  };

  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <Link to={role === "recruiter" ? "/recruiter" : "/candidate"} className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-1">
            <LogOut className="w-4 h-4" /> Logout
          </Button>
        </div>
      </nav>

      <main className="pt-24 pb-12 px-6">
        <div className="container mx-auto max-w-2xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center gap-4 mb-8">
              <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center">
                <UserIcon className="w-8 h-8 text-primary-foreground" />
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold">{fullName || "Your Profile"}</h1>
                <p className="text-sm text-muted-foreground capitalize">{role} • {user?.email}</p>
              </div>
            </div>
          </motion.div>

          <form onSubmit={save} className="glass-card p-6 md:p-8 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)}
                disabled={loading} className="bg-secondary/50 border-border" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="headline">Headline</Label>
              <Input id="headline" value={headline} placeholder="e.g. Aspiring Frontend Engineer"
                onChange={(e) => setHeadline(e.target.value)} disabled={loading}
                className="bg-secondary/50 border-border" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea id="bio" value={bio} rows={5} placeholder="Tell us about your background, skills, and goals..."
                onChange={(e) => setBio(e.target.value)} disabled={loading}
                className="bg-secondary/50 border-border" />
            </div>
            <Button type="submit" disabled={saving || loading}
              className="w-full bg-gradient-primary text-primary-foreground gap-2">
              <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save Changes"}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}