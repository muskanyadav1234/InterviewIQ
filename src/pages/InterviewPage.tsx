import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import * as faceapi from "face-api.js";
import {
  Brain, Video, VideoOff, Mic, MicOff, SkipForward, Square, Clock,
  Eye, Smile, Volume2, AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  QUESTION_CATEGORIES, getRandomQuestions,
  type QuestionCategory, type InterviewQuestion,
} from "@/data/questions";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

type Metrics = {
  emotion: string;
  emotionCounts: Record<string, number>;
  eyeContact: number;
  confidence: number;
  hesitation: number;
  headMovement: number;
};

const INITIAL_METRICS: Metrics = {
  emotion: "Neutral", emotionCounts: {}, eyeContact: 0, confidence: 0, hesitation: 0, headMovement: 0,
};

export default function InterviewPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [started, setStarted] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<QuestionCategory[]>([...QUESTION_CATEGORIES]);
  const [questionCount, setQuestionCount] = useState(8);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [currentQ, setCurrentQ] = useState(0);

  const [recording, setRecording] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(120);
  const [camOn, setCamOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [camError, setCamError] = useState<string | null>(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);

  const [metrics, setMetrics] = useState<Metrics>(INITIAL_METRICS);
  // Aggregated samples across the whole interview
  const samplesRef = useRef<{
    eyeContact: number[]; confidence: number[]; hesitation: number[];
    headMovement: number[]; emotionCounts: Record<string, number>;
    questionScores: number[]; lastFaceX?: number; lastFaceY?: number;
    silenceFrames: number; voiceFrames: number;
  }>({
    eyeContact: [], confidence: [], hesitation: [], headMovement: [],
    emotionCounts: {}, questionScores: [], silenceFrames: 0, voiceFrames: 0,
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const detectIntervalRef = useRef<number | null>(null);

  // Load face-api models once
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri("/face-models"),
          faceapi.nets.faceExpressionNet.loadFromUri("/face-models"),
          faceapi.nets.faceLandmark68TinyNet.loadFromUri("/face-models"),
        ]);
        if (mounted) setModelsLoaded(true);
      } catch (err) {
        console.error("face-api load failed", err);
      }
    })();
    return () => { mounted = false; };
  }, []);

  // Camera + mic stream
  useEffect(() => {
    let active = true;
    if (started && camOn) {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCamError("Your browser does not support camera access.");
        return;
      }
      setCamError(null);
      navigator.mediaDevices
        .getUserMedia({ video: { width: 640, height: 480 }, audio: micOn })
        .then((stream) => {
          if (!active) { stream.getTracks().forEach((t) => t.stop()); return; }
          streamRef.current = stream;
          if (videoRef.current) videoRef.current.srcObject = stream;

          // Audio analyser for voice volume
          if (micOn && stream.getAudioTracks().length > 0) {
            try {
              const ctx = new AudioContext();
              const src = ctx.createMediaStreamSource(stream);
              const analyser = ctx.createAnalyser();
              analyser.fftSize = 512;
              src.connect(analyser);
              audioCtxRef.current = ctx;
              analyserRef.current = analyser;
            } catch (e) { console.warn("Audio analyser failed", e); }
          }
        })
        .catch((err: DOMException) => {
          const msg = err.name === "NotAllowedError"
            ? "Camera permission denied. Allow camera access in your browser settings."
            : err.name === "NotFoundError"
            ? "No camera detected on this device."
            : `Unable to access camera: ${err.message || err.name}`;
          setCamError(msg);
        });
    }
    return () => {
      active = false;
      if (streamRef.current) { streamRef.current.getTracks().forEach((t) => t.stop()); streamRef.current = null; }
      if (audioCtxRef.current) { audioCtxRef.current.close(); audioCtxRef.current = null; analyserRef.current = null; }
      if (videoRef.current) videoRef.current.srcObject = null;
    };
  }, [started, camOn, micOn]);

  // Real-time analysis loop while recording
  useEffect(() => {
    if (!recording || !modelsLoaded || !videoRef.current) return;

    const ref = samplesRef.current;
    const detector = new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 });
    const video = videoRef.current;

    const run = async () => {
      if (!video || video.paused || video.ended) return;
      try {
        const result = await faceapi
          .detectSingleFace(video, detector)
          .withFaceLandmarks(true)
          .withFaceExpressions();

        let eyeContact = 0;
        let headMovement = 0;
        let emotionLabel = "No Face";

        if (result) {
          const { detection, expressions, landmarks } = result;
          // Top emotion
          const expEntries = Object.entries(expressions) as [string, number][];
          expEntries.sort((a, b) => b[1] - a[1]);
          emotionLabel = expEntries[0][0];
          ref.emotionCounts[emotionLabel] = (ref.emotionCounts[emotionLabel] || 0) + 1;

          // Eye contact heuristic: face centered horizontally + landmarks symmetry
          const box = detection.box;
          const cxNorm = (box.x + box.width / 2) / video.videoWidth;
          const cyNorm = (box.y + box.height / 2) / video.videoHeight;
          const horizOff = Math.abs(cxNorm - 0.5);
          const vertOff = Math.abs(cyNorm - 0.45);
          eyeContact = Math.max(0, Math.min(100, Math.round(100 - (horizOff * 200 + vertOff * 120))));

          // Head movement
          if (ref.lastFaceX !== undefined && ref.lastFaceY !== undefined) {
            const dx = Math.abs(cxNorm - ref.lastFaceX);
            const dy = Math.abs(cyNorm - ref.lastFaceY);
            headMovement = Math.min(100, Math.round((dx + dy) * 600));
          }
          ref.lastFaceX = cxNorm; ref.lastFaceY = cyNorm;

          // Use landmarks to refine eye contact slightly
          const nose = landmarks.getNose()[3];
          const noseOff = Math.abs(nose.x / video.videoWidth - 0.5);
          if (noseOff > 0.15) eyeContact = Math.max(0, eyeContact - 20);
        } else {
          ref.emotionCounts["No Face"] = (ref.emotionCounts["No Face"] || 0) + 1;
        }

        // Voice analysis
        let confidence = 0;
        let isVoice = false;
        if (analyserRef.current) {
          const buf = new Uint8Array(analyserRef.current.frequencyBinCount);
          analyserRef.current.getByteTimeDomainData(buf);
          let sumSq = 0;
          for (let i = 0; i < buf.length; i++) {
            const v = (buf[i] - 128) / 128;
            sumSq += v * v;
          }
          const rms = Math.sqrt(sumSq / buf.length); // 0..1
          confidence = Math.min(100, Math.round(rms * 600));
          isVoice = rms > 0.04;
          if (isVoice) ref.voiceFrames++; else ref.silenceFrames++;
        }
        const totalAudioFrames = ref.voiceFrames + ref.silenceFrames || 1;
        const hesitation = Math.round((ref.silenceFrames / totalAudioFrames) * 100);

        ref.eyeContact.push(eyeContact);
        ref.confidence.push(confidence);
        ref.hesitation.push(hesitation);
        ref.headMovement.push(headMovement);

        setMetrics({
          emotion: emotionLabel.charAt(0).toUpperCase() + emotionLabel.slice(1),
          emotionCounts: { ...ref.emotionCounts },
          eyeContact, confidence, hesitation, headMovement,
        });
      } catch (e) { /* ignore single-frame errors */ }
    };

    detectIntervalRef.current = window.setInterval(run, 600);
    return () => {
      if (detectIntervalRef.current) {
        clearInterval(detectIntervalRef.current);
        detectIntervalRef.current = null;
      }
    };
  }, [recording, modelsLoaded]);

  // Question timer
  useEffect(() => {
    if (!recording) return;
    const interval = setInterval(() => {
      setTimeLeft((t) => { if (t <= 1) { clearInterval(interval); return 0; } return t - 1; });
    }, 1000);
    return () => clearInterval(interval);
  }, [recording]);

  const startRecording = () => {
    if (!streamRef.current) { toast({ title: "Camera not ready", variant: "destructive" }); return; }
    chunksRef.current = [];
    samplesRef.current = {
      eyeContact: [], confidence: [], hesitation: [], headMovement: [],
      emotionCounts: {}, questionScores: [], silenceFrames: 0, voiceFrames: 0,
    };
    try {
      const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
        ? "video/webm;codecs=vp9,opus"
        : "video/webm";
      const rec = new MediaRecorder(streamRef.current, { mimeType: mime });
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      rec.start(1000);
      recorderRef.current = rec;
      setRecording(true);
      setTimeLeft(120);
    } catch (e) {
      toast({ title: "Recording failed", description: String(e), variant: "destructive" });
    }
  };

  const captureQuestionScore = () => {
    const r = samplesRef.current;
    const avg = (a: number[]) => a.length ? Math.round(a.reduce((s, x) => s + x, 0) / a.length) : 0;
    const score = Math.round(
      (avg(r.eyeContact) * 0.35 + avg(r.confidence) * 0.35 + (100 - avg(r.hesitation)) * 0.2 + (100 - avg(r.headMovement)) * 0.1)
    );
    r.questionScores.push(score);
  };

  const finalizeAndUpload = async () => {
    const rec = recorderRef.current;
    if (!rec) return;
    setUploading(true);
    captureQuestionScore();
    const finished = new Promise<Blob>((resolve) => {
      rec.onstop = () => resolve(new Blob(chunksRef.current, { type: "video/webm" }));
    });
    rec.stop();
    setRecording(false);
    const blob = await finished;

    const r = samplesRef.current;
    const avg = (a: number[]) => a.length ? Math.round(a.reduce((s, x) => s + x, 0) / a.length) : 0;
    const eyeContact = avg(r.eyeContact);
    const confidence = avg(r.confidence);
    const hesitation = avg(r.hesitation);
    const communication = Math.max(0, 100 - hesitation);
    const emotionControl = Math.max(0, 100 - avg(r.headMovement));
    const overall = Math.round(eyeContact * 0.3 + confidence * 0.3 + communication * 0.25 + emotionControl * 0.15);

    const scores = {
      overall, eyeContact, confidence, communication, emotionControl,
      hesitation, headMovement: avg(r.headMovement),
      emotionCounts: r.emotionCounts, questionScores: r.questionScores,
    };

    try {
      if (!user) throw new Error("Not signed in");
      const path = `${user.id}/${Date.now()}.webm`;
      const { error: upErr } = await supabase.storage.from("recordings").upload(path, blob, {
        contentType: "video/webm", upsert: false,
      });
      if (upErr) throw upErr;
      const { data: row, error: insErr } = await supabase.from("recordings").insert({
        user_id: user.id,
        title: `${questions[0]?.category ?? "Mock"} Interview`,
        questions: questions.map((q) => ({ id: q.id, text: q.text, category: q.category })),
        storage_path: path,
        duration_seconds: questions.length * 120 - timeLeft,
        scores,
      }).select("id").single();
      if (insErr) throw insErr;
      navigate(`/results/${row.id}`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      toast({ title: "Upload failed", description: msg, variant: "destructive" });
      setUploading(false);
    }
  };

  const nextQuestion = () => {
    if (recording) captureQuestionScore();
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
      setTimeLeft(120);
    } else {
      finalizeAndUpload();
    }
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
  const toggleCategory = (cat: QuestionCategory) =>
    setSelectedCategories((p) => p.includes(cat) ? p.filter((c) => c !== cat) : [...p, cat]);

  const beginInterview = () => {
    const cats = selectedCategories.length ? selectedCategories : QUESTION_CATEGORIES;
    setQuestions(getRandomQuestions(questionCount, cats));
    setCurrentQ(0);
    setStarted(true);
  };

  if (!started) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6 py-10">
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-8 md:p-10 max-w-xl w-full">
          <div className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center mx-auto mb-5">
              <Brain className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="font-display text-2xl font-bold mb-2">Configure Your Interview</h1>
            <p className="text-muted-foreground mb-6 text-sm">
              Pick categories. We use real face & voice AI to score your performance.
            </p>
            {!modelsLoaded && (
              <p className="text-xs text-warning mb-4">Loading AI models…</p>
            )}
          </div>

          <div className="mb-6">
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Categories</p>
            <div className="flex flex-wrap gap-2">
              {QUESTION_CATEGORIES.map((cat) => {
                const active = selectedCategories.includes(cat);
                return (
                  <button key={cat} onClick={() => toggleCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      active ? "bg-primary/15 border-primary/40 text-primary"
                      : "bg-secondary/40 border-border/50 text-muted-foreground hover:text-foreground"
                    }`}>
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Number of questions</p>
              <span className="text-sm font-semibold">{questionCount}</span>
            </div>
            <input type="range" min={3} max={15} value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
              className="w-full accent-primary" />
          </div>

          <div className="flex items-center justify-center gap-3 mb-6 text-xs text-muted-foreground">
            <Video className="w-3.5 h-3.5" /> Camera required
            <span className="text-border">•</span>
            <Mic className="w-3.5 h-3.5" /> Microphone required
          </div>

          <Button onClick={beginInterview} disabled={selectedCategories.length === 0 || !modelsLoaded}
            size="lg" className="w-full bg-gradient-primary hover:opacity-90 text-primary-foreground">
            {modelsLoaded ? "Begin Interview" : "Loading models…"}
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-4 gap-4 lg:h-[calc(100vh-3rem)]">
        <div className="lg:col-span-3 flex flex-col gap-4">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="glass-card p-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-xs font-mono text-primary bg-primary/10 px-2 py-1 rounded">
                Q{currentQ + 1}/{questions.length}
              </span>
              <span className="text-xs font-mono text-accent bg-accent/10 px-2 py-1 rounded">
                {questions[currentQ]?.category}
              </span>
              <span className="text-sm font-medium">{questions[currentQ]?.text}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className={`font-mono ${timeLeft < 30 ? "text-destructive" : "text-muted-foreground"}`}>
                {formatTime(timeLeft)}
              </span>
            </div>
          </motion.div>

          <div className="flex-1 glass-card relative overflow-hidden flex items-center justify-center min-h-[280px]">
            {camOn && !camError ? (
              <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover rounded-lg" />
            ) : camError ? (
              <div className="text-center text-muted-foreground p-6 max-w-md">
                <VideoOff className="w-16 h-16 mx-auto mb-3 text-destructive opacity-70" />
                <p className="text-sm mb-4">{camError}</p>
                <Button size="sm" onClick={() => { setCamError(null); setCamOn(false); setTimeout(() => setCamOn(true), 50); }}>
                  Retry Camera
                </Button>
              </div>
            ) : (
              <div className="text-center text-muted-foreground">
                <VideoOff className="w-16 h-16 mx-auto mb-2 opacity-30" />
                <p>Camera is off</p>
              </div>
            )}
            {recording && (
              <div className="absolute top-4 left-4 flex items-center gap-2 bg-destructive/90 text-destructive-foreground px-3 py-1.5 rounded-full text-xs font-medium">
                <div className="w-2 h-2 rounded-full bg-destructive-foreground animate-pulse" /> REC
              </div>
            )}
          </div>

          <div className="glass-card p-4 flex flex-wrap items-center justify-center gap-3">
            <Button variant={camOn ? "secondary" : "destructive"} size="icon" onClick={() => setCamOn(!camOn)}
              className="rounded-full w-12 h-12">
              {camOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
            </Button>
            <Button variant={micOn ? "secondary" : "destructive"} size="icon" onClick={() => setMicOn(!micOn)}
              className="rounded-full w-12 h-12">
              {micOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
            </Button>
            {!recording ? (
              <Button onClick={startRecording} disabled={uploading}
                className="bg-gradient-primary hover:opacity-90 text-primary-foreground rounded-full px-8 h-12">
                Start Recording
              </Button>
            ) : (
              <Button variant="destructive" onClick={finalizeAndUpload} disabled={uploading}
                className="rounded-full px-8 h-12 gap-2">
                <Square className="w-4 h-4" /> {uploading ? "Uploading..." : "Finish & Save"}
              </Button>
            )}
            <Button variant="secondary" onClick={nextQuestion} disabled={uploading}
              className="rounded-full px-6 h-12 gap-2">
              <SkipForward className="w-4 h-4" /> {currentQ === questions.length - 1 ? "Finish" : "Next"}
            </Button>
          </div>
        </div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
          className="glass-card p-5 flex flex-col gap-5 overflow-y-auto">
          <h3 className="font-display font-semibold text-sm flex items-center gap-2">
            <Brain className="w-4 h-4 text-primary" /> Real-Time Analysis
          </h3>

          <div className="space-y-4">
            <div className="p-3 rounded-lg bg-secondary/30">
              <div className="flex items-center gap-2 mb-2">
                <Smile className="w-4 h-4 text-primary" />
                <span className="text-xs text-muted-foreground">Detected Emotion</span>
              </div>
              <p className="font-display font-semibold text-sm">{metrics.emotion}</p>
            </div>

            <Bar label="Eye Contact" value={metrics.eyeContact} icon={Eye} color="bg-primary" />
            <Bar label="Voice Confidence" value={metrics.confidence} icon={Volume2} color="bg-accent" />
            <Bar label="Hesitation" value={metrics.hesitation} icon={AlertTriangle} color="bg-warning" />
            <Bar label="Head Movement" value={metrics.headMovement} icon={Brain} color="bg-destructive" />
          </div>

          <div className="mt-auto pt-4 border-t border-border/50">
            <p className="text-xs text-muted-foreground mb-2">Interview Progress</p>
            <Progress value={((currentQ + 1) / questions.length) * 100} className="h-2" />
            <p className="text-xs text-muted-foreground mt-1">{currentQ + 1} of {questions.length} questions</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function Bar({ label, value, icon: Icon, color }: { label: string; value: number; icon: React.ComponentType<{ className?: string }>; color: string }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs text-muted-foreground flex items-center gap-1.5">
          <Icon className="w-3.5 h-3.5" /> {label}
        </span>
        <span className="text-xs font-semibold">{value}%</span>
      </div>
      <div className="h-2 rounded-full bg-secondary">
        <motion.div animate={{ width: `${value}%` }} className={`h-full rounded-full ${color}`} />
      </div>
    </div>
  );
}