import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { type TargetAudience, type TransformationResponse, type TransformationMode, transformationRequestSchema } from "@shared/schema";
import { SettingsPanel } from "@/components/settings-panel";
import { DiffViewer } from "@/components/diff-viewer";
import { HistoryPanel } from "@/components/history-panel";
import { ModeSelector } from "@/components/mode-selector";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AuthModal } from "@/components/auth/AuthModal";
import { GuestModal } from "@/components/auth/GuestModal";
import { PlansSection } from "@/components/plans/PlansSection";
import {
  Sparkles,
  History,
  ScanSearch,
  ClipboardPaste,
  BarChart3,
  Wand2,
  Brain,
  Shield,
  ChevronDown,
  Quote,
  Star,
  Upload,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function Home() {
  const { toast } = useToast();
  const [originalText, setOriginalText] = useState("");
  const [humanizedText, setHumanizedText] = useState("");
  const [formality, setFormality] = useState(50);
  const [targetAudience, setTargetAudience] = useState<TargetAudience>("general");
  const [verbosity, setVerbosity] = useState<"concise" | "balanced" | "detailed">("balanced");
  const [mode, setMode] = useState<TransformationMode>("paraphrase");
  const [showHistory, setShowHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'signup'>('login');

  const deepHumanization = true;

  const { data: history = [] } = useQuery<TransformationResponse[]>({
    queryKey: ["/api/transformations"],
  });

  // Transform mutation
  const transformMutation = useMutation({
    mutationFn: async (data: typeof transformationRequestSchema._type) => {
      const res = await apiRequest("POST", "/api/transform", data);
      const json = await res.json();
      return (json && json.data) ? (json.data as TransformationResponse) : (json as TransformationResponse);
    },
    onSuccess: (data: TransformationResponse) => {
      setHumanizedText(data.humanizedText);
      queryClient.invalidateQueries({ queryKey: ["/api/transformations"] });
      toast({
        title: "Success! Undetectable content ready",
        description: "Your text has been humanized and will bypass all AI detectors.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Transformation failed",
        description: error.message || "An error occurred. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Detect mutation
  const detectMutation = useMutation({
    mutationFn: async (text: string) => {
      const res = await apiRequest("POST", "/api/detect", { text });
      const json = await res.json();
      return json.data;
    },
    onSuccess: (data: any) => {
      toast({
        title: `AI Score: ${data.overallScore.aiPercentage}% AI · ${data.overallScore.humanPercentage}% Human`,
        description: data.verdict === 'mostly_human'
          ? 'Your text appears to be mostly human-written!'
          : "Your text shows signs of AI generation. Try humanizing it!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Analysis failed",
        description: error.message || "Could not analyze text.",
        variant: "destructive",
      });
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("DELETE", `/api/transformations/${id}`, undefined);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transformations"] });
      toast({ title: "Deleted", description: "History item removed." });
    },
  });

  const handleTransform = async () => {
    if (!originalText.trim()) {
      toast({ title: "No text to transform", description: "Please enter some text before humanizing.", variant: "destructive" });
      return;
    }
    transformMutation.mutate({ originalText, mode, formality, targetAudience, verbosity, deepHumanization });
  };

  const handleCheckAI = () => {
    if (!originalText.trim() || originalText.trim().length < 20) {
      toast({ title: "Text too short", description: "Please enter at least 20 characters to analyze.", variant: "destructive" });
      return;
    }
    detectMutation.mutate(originalText.trim());
  };

  const handleRestore = (item: TransformationResponse) => {
    setOriginalText(item.originalText);
    setHumanizedText(item.humanizedText);
    setFormality(item.formality);
    setTargetAudience(item.targetAudience);
    setVerbosity(item.verbosity);
    setShowHistory(false);
    toast({ title: "Transformation restored", description: "Previous transformation has been loaded." });
  };

  const handleDeleteHistory = (id: string) => { deleteMutation.mutate(id); };

  useEffect(() => {
    const handleKeyDown = async (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        if (originalText.trim() && !transformMutation.isPending) handleTransform();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [originalText, transformMutation.isPending]);

  const handleLoginClick = () => { setAuthModalTab('login'); setAuthModalOpen(true); };
  const handleSignupClick = () => { setAuthModalTab('signup'); setAuthModalOpen(true); };

  const wordCount = originalText.trim() ? originalText.trim().split(/\s+/).length : 0;

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Navbar onLoginClick={handleLoginClick} onSignupClick={handleSignupClick} />
      <GuestModal onLoginClick={handleLoginClick} onSignupClick={handleSignupClick} />
      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} defaultTab={authModalTab} />

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col overflow-y-auto">

          {/* ═══════════════ HERO SECTION ═══════════════ */}
          <div className="bg-gradient-to-b from-purple-50/50 via-background to-background dark:from-purple-950/20 dark:via-background py-12 md:py-16 px-6">
            <div className="max-w-4xl mx-auto text-center">
              <h1 className="text-3xl md:text-5xl font-bold mb-4 text-foreground">
                Humanize AI Text & Outsmart AI Detectors
              </h1>
              <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
                AI Humanizer converts your AI-generated content into fully humanized,
                undetectable writing — ensuring it passes every AI detection tool
              </p>
              <Button
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-full text-base font-semibold"
                onClick={handleSignupClick}
              >
                Get more words
              </Button>
            </div>
          </div>

          {/* ═══════════════ TEXT INPUT BOX ═══════════════ */}
          <div className="px-6 -mt-4 mb-8">
            <div className="max-w-4xl mx-auto">
              <Card className="shadow-xl border-2">
                <CardContent className="p-0">
                  {/* Top bar */}
                  <div className="flex items-center justify-between px-6 pt-5 pb-2">
                    <span className="text-sm font-medium text-foreground">Your Text</span>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs gap-1 rounded-full"
                      onClick={() => setShowSettings(!showSettings)}
                    >
                      ⚙️ Default
                      <ChevronDown className="w-3 h-3" />
                    </Button>
                  </div>

                  {/* Settings (collapsible) */}
                  {showSettings && (
                    <div className="px-6 pb-4 border-b">
                      <SettingsPanel
                        formality={formality}
                        targetAudience={targetAudience}
                        deepHumanization={deepHumanization}
                        verbosity={verbosity}
                        onFormalityChange={setFormality}
                        onTargetAudienceChange={setTargetAudience}
                        onVerbosityChange={setVerbosity}
                        onDeepHumanizationChange={() => {}}
                      />
                      <ModeSelector selectedMode={mode} onModeChange={setMode} />
                    </div>
                  )}

                  {/* Textarea */}
                  <div className="px-6 py-4">
                    <Textarea
                      value={originalText}
                      onChange={(e) => setOriginalText(e.target.value)}
                      placeholder="Paste your text here..."
                      className="min-h-[180px] border-0 shadow-none resize-none text-base focus-visible:ring-0 p-0"
                    />
                  </div>

                  {/* Middle action buttons */}
                  <div className="flex items-center justify-center gap-3 px-6 pb-4">
                    <Button variant="outline" size="sm" className="gap-2 rounded-full" onClick={() => navigator.clipboard.readText().then(t => setOriginalText(t)).catch(() => {})}>
                      <ClipboardPaste className="w-4 h-4" />
                      Paste Text
                    </Button>
                    <span className="text-muted-foreground text-sm">or</span>
                    <Button variant="outline" size="sm" className="gap-2 rounded-full" disabled>
                      <Upload className="w-4 h-4" />
                      Upload PDF
                    </Button>
                  </div>

                  {/* Bottom bar with word count + buttons */}
                  <div className="flex items-center justify-between px-6 py-4 border-t bg-muted/30 rounded-b-xl">
                    <span className="text-sm text-muted-foreground">
                      {wordCount} / 3000 words
                    </span>
                    <div className="flex items-center gap-3">
                      <Button
                        variant="outline"
                        onClick={handleCheckAI}
                        disabled={detectMutation.isPending || !originalText.trim() || originalText.trim().length < 20}
                        className="rounded-full gap-2 px-5"
                      >
                        {detectMutation.isPending ? (
                          <span className="animate-pulse">Checking...</span>
                        ) : (
                          <>
                            <ScanSearch className="w-4 h-4" />
                            Check for AI
                          </>
                        )}
                      </Button>
                      <Button
                        onClick={handleTransform}
                        disabled={transformMutation.isPending || !originalText.trim()}
                        className="rounded-full gap-2 px-6 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
                      >
                        {transformMutation.isPending ? (
                          <span className="animate-pulse">Humanizing...</span>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4" />
                            Humanize
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Progress bar */}
              {(transformMutation.isPending || detectMutation.isPending) && (
                <div className="mt-3">
                  <Progress value={undefined} className="h-1" />
                </div>
              )}

              {/* Quick actions */}
              <div className="flex items-center justify-center gap-4 mt-3">
                <p className="text-xs text-muted-foreground">
                  <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-muted rounded border">Ctrl+Enter</kbd> to humanize
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowHistory(!showHistory)}
                  className="text-xs gap-1 h-7"
                >
                  <History className="w-3 h-3" />
                  {showHistory ? 'Hide History' : 'History'}
                </Button>
              </div>
            </div>
          </div>

          {/* ═══════════════ BYPASS AI CONTENT DETECTORS ═══════════════ */}
          <div className="py-10 px-6">
            <div className="max-w-4xl mx-auto text-center">
              <p className="text-sm font-medium text-muted-foreground mb-8">
                Bypass AI content detectors
              </p>
              <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12">
                {[
                  { name: "turnitin", color: "text-red-500", font: "font-bold" },
                  { name: "Copyleaks", color: "text-blue-600", font: "font-bold" },
                  { name: "ZeroGPT", color: "text-purple-600", font: "font-bold italic" },
                  { name: "QuillBot", color: "text-teal-600", font: "font-bold" },
                  { name: "grammarly", color: "text-green-600", font: "font-bold" },
                  { name: "GPTZero", color: "text-purple-600", font: "font-bold" },
                ].map((d) => (
                  <span key={d.name} className={`text-lg md:text-xl ${d.color} ${d.font} opacity-75 hover:opacity-100 transition-opacity cursor-default select-none`}>
                    {d.name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* ═══════════════ OUTPUT - DIFF VIEWER ═══════════════ */}
          {humanizedText && (
            <div className="px-6 pb-8">
              <div className="max-w-4xl mx-auto">
                <DiffViewer original={originalText} humanized={humanizedText} />
              </div>
            </div>
          )}

          {/* ═══════════════ 3 SIMPLE STEPS ═══════════════ */}
          <div className="py-16 px-6 bg-muted/20">
            <div className="max-w-5xl mx-auto text-center">
              <h2 className="text-2xl md:text-4xl font-bold mb-3">Humanize AI Writing in 3 Simple Steps</h2>
              <p className="text-muted-foreground mb-12">Perfect for essays, assignments, blog posts and research papers</p>

              <div className="grid md:grid-cols-3 gap-8">
                {/* Step 1 */}
                <div className="flex flex-col items-center text-center">
                  <div className="w-48 h-32 rounded-2xl bg-card border shadow-sm flex items-center justify-center mb-5">
                    <div className="space-y-2 p-4">
                      <div className="h-2 w-24 bg-muted rounded" />
                      <div className="h-2 w-20 bg-muted rounded" />
                      <div className="h-2 w-16 bg-muted rounded" />
                      <ClipboardPaste className="w-6 h-6 text-muted-foreground mx-auto mt-2" />
                    </div>
                  </div>
                  <span className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300 mb-3">STEP 1</span>
                  <h3 className="text-lg font-bold mb-2">Paste Your Text</h3>
                  <p className="text-sm text-muted-foreground">Paste any content — homework, assignment, or AI-generated draft</p>
                </div>

                {/* Step 2 */}
                <div className="flex flex-col items-center text-center">
                  <div className="w-48 h-32 rounded-2xl bg-card border shadow-sm flex items-center justify-center mb-5">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-foreground">50%</div>
                      <div className="h-2 w-20 bg-gradient-to-r from-red-400 to-purple-400 rounded mt-2 mx-auto" />
                    </div>
                  </div>
                  <span className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300 mb-3">STEP 2</span>
                  <h3 className="text-lg font-bold mb-2">Check AI Score</h3>
                  <p className="text-sm text-muted-foreground">See how much of your text is considered human-written</p>
                </div>

                {/* Step 3 */}
                <div className="flex flex-col items-center text-center">
                  <div className="w-48 h-32 rounded-2xl bg-card border shadow-sm flex items-center justify-center mb-5">
                    <Button className="rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white gap-2 pointer-events-none">
                      <Sparkles className="w-4 h-4" />
                      Humanize
                    </Button>
                  </div>
                  <span className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300 mb-3">STEP 3</span>
                  <h3 className="text-lg font-bold mb-2">Humanize</h3>
                  <p className="text-sm text-muted-foreground">Rewrite your text to sound 100% human-written and pass AI detection</p>
                </div>
              </div>
            </div>
          </div>

          {/* ═══════════════ BUILT ON SCIENCE ═══════════════ */}
          <div className="py-16 px-6">
            <div className="max-w-5xl mx-auto">
              <div className="grid md:grid-cols-2 gap-12 items-center">
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold mb-4">
                    Built on Science,<br />Powered by Precision
                  </h2>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    Our rewriting engine is trained on over 1.2 million samples of academic writing, essays, and AI-generated text.
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    Using advanced linguistic modeling, we analyze syntax, tone, and word patterns commonly flagged by detection systems.
                  </p>
                </div>
                <div className="bg-purple-50 dark:bg-purple-950/30 rounded-2xl p-8 border border-purple-100 dark:border-purple-900">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Brain className="w-8 h-8 text-purple-600" />
                      <div>
                        <div className="font-semibold">1.2M+ Training Samples</div>
                        <div className="text-sm text-muted-foreground">Academic & AI-generated text</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <BarChart3 className="w-8 h-8 text-purple-600" />
                      <div>
                        <div className="font-semibold">Advanced Linguistics</div>
                        <div className="text-sm text-muted-foreground">Syntax, tone & pattern analysis</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Wand2 className="w-8 h-8 text-purple-600" />
                      <div>
                        <div className="font-semibold">Real-time Rewriting</div>
                        <div className="text-sm text-muted-foreground">Instant humanization</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ═══════════════ TESTED AND PROVEN ═══════════════ */}
          <div className="py-16 px-6 bg-muted/20">
            <div className="max-w-5xl mx-auto">
              <div className="grid md:grid-cols-2 gap-12 items-center">
                <div className="order-2 md:order-1">
                  <div className="bg-purple-50 dark:bg-purple-950/30 rounded-2xl p-8 border border-purple-100 dark:border-purple-900">
                    <div className="grid grid-cols-3 gap-4">
                      {["ZeroGPT", "Copyleaks", "turnitin", "QuillBot", "grammarly", "GPTZero"].map((name) => (
                        <div key={name} className="bg-white dark:bg-background rounded-xl p-3 text-center border shadow-sm">
                          <span className="text-xs font-bold text-foreground">{name}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 text-center">
                      <span className="text-xs text-purple-600 font-medium">✓ All bypassed successfully</span>
                    </div>
                  </div>
                </div>
                <div className="order-1 md:order-2">
                  <h2 className="text-2xl md:text-3xl font-bold mb-4">
                    Tested and Proven<br />Across All AI-Detectors
                  </h2>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    We test every rewrite against leading detection tools like GPTZero, Turnitin, ZeroGPT, Quillbot and more.
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    Our system is updated weekly to adapt to new detection methods and eliminate flagged patterns like burstiness, perplexity, and unnatural phrasing.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ═══════════════ TRUSTED BY 1M+ WRITERS ═══════════════ */}
          <div className="py-16 px-6">
            <div className="max-w-5xl mx-auto">
              <div className="grid md:grid-cols-2 gap-12 items-center">
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold mb-4">
                    Trusted by 1,000,000+<br />Writers Worldwide
                  </h2>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    Students polish their writing to sound more natural, marketers improve content for better engagement and SEO, and businesses send emails that feel personal — not robotic.
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    AI Humanizer adapts to each use case, delivering clear, human-sounding text that reads like it was written by you.
                  </p>
                </div>
                <div className="flex items-center justify-center">
                  <div className="relative">
                    <div className="flex -space-x-4">
                      {["bg-blue-500", "bg-purple-500", "bg-indigo-500", "bg-violet-500", "bg-pink-500"].map((bg, i) => (
                        <div key={i} className={`w-14 h-14 rounded-full ${bg} border-4 border-background flex items-center justify-center text-white font-bold text-lg`}>
                          {String.fromCharCode(65 + i)}
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 text-center">
                      <span className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">1M+</span>
                      <p className="text-sm text-muted-foreground">Happy writers</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ═══════════════ TOP INSTITUTIONS ═══════════════ */}
          <div className="py-12 px-6 bg-muted/20">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="text-xl md:text-2xl font-bold mb-10">Supporting writers at top institutions</h2>
              <div className="flex flex-wrap items-center justify-center gap-10 md:gap-16">
                {[
                  { name: "HARVARD", sub: "UNIVERSITY" },
                  { name: "UNIVERSITY OF", sub: "OREGON" },
                  { name: "UNIVERSITY", sub: "OF LEEDS" },
                  { name: "ATENEO DE", sub: "MANILA" },
                ].map((inst) => (
                  <div key={inst.name} className="flex flex-col items-center opacity-60 hover:opacity-100 transition-opacity">
                    <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-2">
                      <Shield className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <span className="text-xs font-bold tracking-wider text-muted-foreground">{inst.name}</span>
                    <span className="text-xs font-medium tracking-wider text-muted-foreground">{inst.sub}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ═══════════════ TESTIMONIALS ═══════════════ */}
          <div className="py-16 px-6">
            <div className="max-w-5xl mx-auto">
              <h2 className="text-2xl md:text-3xl font-bold text-center mb-12">What our users say</h2>
              <div className="grid md:grid-cols-3 gap-6">
                {[
                  {
                    quote: "AI Humanizer helped me humanize AI text from ChatGPT in seconds. It made my writing sound real and passed Turnitin easily. This tool saved my grade.",
                    name: "Julia K.",
                    role: "Student",
                  },
                  {
                    quote: "I've tried several tools to bypass AI detectors, but nothing compares to AI Humanizer. It's fast, accurate, and the free humanize AI text feature is a lifesaver.",
                    name: "Liam R.",
                    role: "Content Writer",
                  },
                  {
                    quote: "The best thing about AI Humanizer? I can humanize my text and rewrite AI drafts without losing quality. It feels like a real editor polished it.",
                    name: "Sophie M.",
                    role: "Freelancer",
                  },
                ].map((t, i) => (
                  <Card key={i} className="bg-purple-50/50 dark:bg-purple-950/20 border-purple-100 dark:border-purple-900">
                    <CardContent className="p-6">
                      <Quote className="w-8 h-8 text-purple-400 mb-4" />
                      <p className="text-sm text-foreground leading-relaxed mb-6">"{t.quote}"</p>
                      <div className="flex gap-0.5 mb-3">
                        {[...Array(5)].map((_, j) => (
                          <Star key={j} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                      <p className="text-sm font-semibold">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.role}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>

          {/* ═══════════════ FAQ ═══════════════ */}
          <div className="py-16 px-6 bg-muted/20">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-2xl md:text-3xl font-bold text-center mb-10">FAQ</h2>
              <Accordion type="single" collapsible className="space-y-2">
                {[
                  { q: "How does AI Humanizer work?", a: "AI Humanizer uses advanced linguistic models trained on over 1.2 million samples to rewrite AI-generated text so it sounds natural and human-written. It analyzes patterns, sentence structures, and word choices that AI detectors look for, then rewrites your content to avoid those patterns." },
                  { q: "Does AI Humanizer bypass Turnitin and other AI checkers?", a: "Yes! AI Humanizer is tested against all major AI detection tools including Turnitin, GPTZero, Copyleaks, ZeroGPT, QuillBot, and Grammarly. Our system is updated weekly to stay ahead of detection methods." },
                  { q: "How much does AI Humanizer cost?", a: "We offer a free tier with limited words per month, plus affordable paid plans for students, professionals, and businesses. Check our pricing page for current plans." },
                  { q: "What languages does AI Humanizer support?", a: "Currently, AI Humanizer works best with English text. We're expanding to support more languages in the future including Spanish, French, German, and Chinese." },
                  { q: "I want to humanize a long essay. Is it possible?", a: "Absolutely! You can humanize texts up to 3,000 words at a time. For longer documents, simply break them into sections and humanize each part." },
                  { q: "I reached my word limit. How can I extend it?", a: "You can upgrade to a paid plan for more words, or purchase additional token add-ons. Visit the pricing page for options." },
                  { q: "Can I see previous humanizations?", a: "Yes! All your humanizations are saved in your history. Click the History button in the editor to view, restore, or delete previous transformations." },
                  { q: "How do I cancel my subscription?", a: "You can cancel anytime from your account settings. Your plan stays active until the end of the billing period." },
                  { q: "Does Google penalize AI-generated content?", a: "Google has stated they focus on content quality rather than how it's produced. However, using AI Humanizer ensures your content reads naturally and avoids patterns that could be flagged." },
                ].map((item, i) => (
                  <AccordionItem key={i} value={`faq-${i}`} className="bg-card border rounded-lg px-4">
                    <AccordionTrigger className="text-sm font-medium hover:no-underline py-4">{item.q}</AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground pb-4">{item.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>

          {/* ═══════════════ PLANS ═══════════════ */}
          <PlansSection />

          {/* ═══════════════ FOOTER ═══════════════ */}
          <Footer />

        </div>

        {/* History Sidebar */}
        {showHistory && (
          <HistoryPanel
            history={history}
            onRestore={handleRestore}
            onDelete={handleDeleteHistory}
            onClose={() => setShowHistory(false)}
          />
        )}
      </div>
    </div>
  );
}
