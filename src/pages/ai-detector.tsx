import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AuthModal } from "@/components/auth/AuthModal";
import { GuestModal } from "@/components/auth/GuestModal";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  ScanSearch,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  RotateCcw,
  ArrowLeft,
  FileText,
  Sparkles,
  Info,
} from "lucide-react";
import { Link } from "wouter";

interface SentenceAnalysis {
  text: string;
  aiProbability: number;
  humanProbability: number;
  index: number;
}

interface DetectionResult {
  overallScore: {
    aiPercentage: number;
    humanPercentage: number;
  };
  verdict: "likely_ai" | "mostly_human";
  sentenceAnalysis: SentenceAnalysis[];
  textLength: number;
  sentenceCount: number;
  analyzedAt: string;
  disclaimer: string;
}

export default function AIDetector() {
  const { toast } = useToast();
  const [text, setText] = useState("");
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<"login" | "signup">("login");

  const detectMutation = useMutation({
    mutationFn: async (inputText: string) => {
      const res = await apiRequest("POST", "/api/detect", { text: inputText });
      const json = await res.json();
      return json.data as DetectionResult;
    },
    onSuccess: (data) => {
      setResult(data);
    },
    onError: (error: Error) => {
      toast({
        title: "Analysis failed",
        description: error.message || "Could not analyze text. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDetect = () => {
    if (!text.trim() || text.trim().length < 20) {
      toast({
        title: "Text too short",
        description: "Please enter at least 20 characters to analyze.",
        variant: "destructive",
      });
      return;
    }
    detectMutation.mutate(text.trim());
  };

  const handleReset = () => {
    setText("");
    setResult(null);
  };

  const getVerdictInfo = (verdict: string) => {
    if (verdict === "mostly_human") {
      return {
        icon: ShieldCheck,
        label: "Mostly Human Written",
        color: "text-emerald-500",
        bgColor: "bg-emerald-500/10",
        borderColor: "border-emerald-500/30",
        description: "This text appears to be primarily written by a human.",
      };
    }
    return {
      icon: ShieldAlert,
      label: "Likely AI Generated",
      color: "text-red-500",
      bgColor: "bg-red-500/10",
      borderColor: "border-red-500/30",
      description: "This text shows signs of AI generation.",
    };
  };

  const getSentenceColor = (aiProbability: number) => {
    if (aiProbability < 30) return "bg-emerald-500/20 border-emerald-500/30";
    if (aiProbability < 50) return "bg-yellow-500/20 border-yellow-500/30";
    if (aiProbability < 70) return "bg-orange-500/20 border-orange-500/30";
    return "bg-red-500/20 border-red-500/30";
  };

  const getSentenceBadgeVariant = (aiProbability: number) => {
    if (aiProbability < 30) return "outline";
    if (aiProbability < 50) return "secondary";
    return "destructive";
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Navbar
        onLoginClick={() => {
          setAuthModalTab("login");
          setAuthModalOpen(true);
        }}
        onSignupClick={() => {
          setAuthModalTab("signup");
          setAuthModalOpen(true);
        }}
      />

      <GuestModal
        onLoginClick={() => {
          setAuthModalTab("login");
          setAuthModalOpen(true);
        }}
        onSignupClick={() => {
          setAuthModalTab("signup");
          setAuthModalOpen(true);
        }}
      />

      <AuthModal
        open={authModalOpen}
        onOpenChange={setAuthModalOpen}
        defaultTab={authModalTab}
      />

      <div className="flex-1 flex flex-col overflow-y-auto">
        {/* Hero Section */}
        <div className="bg-gradient-to-b from-background to-muted/20 border-b border-border py-10 px-6">
          <div className="max-w-4xl mx-auto text-center">
            <Link href="/">
              <Button variant="ghost" size="sm" className="mb-4 gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Humanizer
              </Button>
            </Link>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <ScanSearch className="w-4 h-4" />
              AI Content Detector
            </div>
            <h1 className="text-3xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 bg-clip-text text-transparent">
              AI Text Detector
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Check if your text is detected as AI-generated. Paste your content below to get an instant analysis.
            </p>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto w-full p-6 space-y-6">
          {/* Input Section */}
          {!result && (
            <Card className="border-2 border-dashed border-border hover:border-primary/30 transition-colors">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-muted-foreground" />
                    <h2 className="font-semibold text-lg">Enter Your Text</h2>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {text.length.toLocaleString()} characters
                  </span>
                </div>

                <Textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Paste your text here to check if it was written by AI or a human... (minimum 20 characters)"
                  className="min-h-[200px] resize-y text-base leading-relaxed"
                />

                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">
                    Minimum 20 characters required for analysis
                  </p>
                  <div className="flex gap-2">
                    {text && (
                      <Button variant="outline" size="sm" onClick={handleReset}>
                        <RotateCcw className="w-4 h-4 mr-1" />
                        Clear
                      </Button>
                    )}
                    <Button
                      onClick={handleDetect}
                      disabled={detectMutation.isPending || text.trim().length < 20}
                      className="px-8 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600"
                    >
                      {detectMutation.isPending ? (
                        <span className="animate-pulse">Analyzing...</span>
                      ) : (
                        <>
                          <ScanSearch className="w-4 h-4 mr-2" />
                          Check AI Score
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {detectMutation.isPending && (
                  <div className="space-y-2">
                    <Progress value={undefined} className="h-1" />
                    <p className="text-xs text-center text-muted-foreground animate-pulse">
                      Analyzing text patterns, sentence structures, and writing style...
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Results Section */}
          {result && (
            <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
              {/* Overall Score Card */}
              <Card className="overflow-hidden">
                <div className={`p-6 ${getVerdictInfo(result.verdict).bgColor}`}>
                  <div className="flex flex-col md:flex-row items-center gap-6">
                    {/* Circular Score Gauge */}
                    <div className="relative flex-shrink-0">
                      <svg className="w-40 h-40 transform -rotate-90" viewBox="0 0 120 120">
                        {/* Background circle */}
                        <circle
                          cx="60"
                          cy="60"
                          r="50"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="10"
                          className="text-muted/20"
                        />
                        {/* AI score arc (red) */}
                        <circle
                          cx="60"
                          cy="60"
                          r="50"
                          fill="none"
                          stroke="url(#aiGradient)"
                          strokeWidth="10"
                          strokeLinecap="round"
                          strokeDasharray={`${(result.overallScore.aiPercentage / 100) * 314.16} 314.16`}
                          className="transition-all duration-1000 ease-out"
                        />
                        {/* Human score arc (green) */}
                        <circle
                          cx="60"
                          cy="60"
                          r="50"
                          fill="none"
                          stroke="url(#humanGradient)"
                          strokeWidth="10"
                          strokeLinecap="round"
                          strokeDasharray={`${(result.overallScore.humanPercentage / 100) * 314.16} 314.16`}
                          strokeDashoffset={`-${(result.overallScore.aiPercentage / 100) * 314.16}`}
                          className="transition-all duration-1000 ease-out"
                        />
                        <defs>
                          <linearGradient id="aiGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#ef4444" />
                            <stop offset="100%" stopColor="#f97316" />
                          </linearGradient>
                          <linearGradient id="humanGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#10b981" />
                            <stop offset="100%" stopColor="#34d399" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl font-bold">
                          {result.overallScore.aiPercentage}%
                        </span>
                        <span className="text-xs text-muted-foreground">AI Content</span>
                      </div>
                    </div>

                    {/* Score Details */}
                    <div className="flex-1 text-center md:text-left space-y-3">
                      {(() => {
                        const info = getVerdictInfo(result.verdict);
                        const VerdictIcon = info.icon;
                        return (
                          <>
                            <div className="flex items-center gap-2 justify-center md:justify-start">
                              <VerdictIcon className={`w-6 h-6 ${info.color}`} />
                              <h2 className={`text-2xl font-bold ${info.color}`}>
                                {info.label}
                              </h2>
                            </div>
                            <p className="text-muted-foreground">{info.description}</p>
                          </>
                        );
                      })()}

                      <div className="grid grid-cols-2 gap-4 pt-2">
                        <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-center">
                          <div className="text-2xl font-bold text-red-500">
                            {result.overallScore.aiPercentage}%
                          </div>
                          <div className="text-xs text-muted-foreground">AI Generated</div>
                        </div>
                        <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3 text-center">
                          <div className="text-2xl font-bold text-emerald-500">
                            {result.overallScore.humanPercentage}%
                          </div>
                          <div className="text-xs text-muted-foreground">Human Written</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Sentence-Level Analysis */}
              {result.sentenceAnalysis.length > 0 && (
                <Card>
                  <CardContent className="p-6 space-y-4">
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      Sentence-Level Analysis
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Each sentence is highlighted based on its AI probability score.
                    </p>

                    {/* Legend */}
                    <div className="flex flex-wrap gap-3 text-xs">
                      <div className="flex items-center gap-1">
                        <div className="w-3 h-3 rounded bg-emerald-500/30 border border-emerald-500/50" />
                        <span>Human (&lt;30%)</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-3 h-3 rounded bg-yellow-500/30 border border-yellow-500/50" />
                        <span>Mixed (30-50%)</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-3 h-3 rounded bg-orange-500/30 border border-orange-500/50" />
                        <span>Suspicious (50-70%)</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-3 h-3 rounded bg-red-500/30 border border-red-500/50" />
                        <span>AI (&gt;70%)</span>
                      </div>
                    </div>

                    {/* Sentences */}
                    <div className="space-y-2">
                      {result.sentenceAnalysis.map((sentence, idx) => (
                        <div
                          key={idx}
                          className={`p-3 rounded-lg border ${getSentenceColor(sentence.aiProbability)} transition-all hover:scale-[1.01]`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-sm flex-1 leading-relaxed">{sentence.text}</p>
                            <Badge
                              variant={getSentenceBadgeVariant(sentence.aiProbability)}
                              className="flex-shrink-0 text-xs"
                            >
                              {sentence.aiProbability}% AI
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Disclaimer */}
              <div className="flex items-start gap-3 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-yellow-600 dark:text-yellow-400">
                    Disclaimer
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {result.disclaimer}
                  </p>
                </div>
              </div>

              {/* Stats & Actions */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-muted-foreground flex items-center gap-4">
                  <span>{result.textLength.toLocaleString()} characters analyzed</span>
                  <span>{result.sentenceCount} sentences</span>
                  <span>Analyzed at {new Date(result.analyzedAt).toLocaleTimeString()}</span>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleReset}>
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Check Another Text
                  </Button>
                  <Link href="/">
                    <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
                      <Sparkles className="w-4 h-4 mr-2" />
                      Humanize Now
                    </Button>
                  </Link>
                </div>
              </div>

              {/* CTA for humanizing */}
              {result.verdict === "likely_ai" && (
                <Card className="border-2 border-purple-500/30 bg-gradient-to-r from-purple-500/5 to-blue-500/5">
                  <CardContent className="p-6 text-center space-y-3">
                    <h3 className="text-xl font-bold">
                      Your text is detected as AI-generated?
                    </h3>
                    <p className="text-muted-foreground">
                      Use our AI Humanizer to make it undetectable. Convert your AI text to natural, human-sounding content.
                    </p>
                    <Link href="/">
                      <Button
                        size="lg"
                        className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                      >
                        <Sparkles className="w-4 h-4 mr-2" />
                        Humanize Your Text Now
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              )}

              {result.verdict === "mostly_human" && (
                <Card className="border-2 border-emerald-500/30 bg-gradient-to-r from-emerald-500/5 to-green-500/5">
                  <CardContent className="p-6 text-center space-y-3">
                    <div className="flex items-center justify-center gap-2">
                      <ShieldCheck className="w-6 h-6 text-emerald-500" />
                      <h3 className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                        Great! Your text looks human-written
                      </h3>
                    </div>
                    <p className="text-muted-foreground">
                      Your content passes AI detection checks. It should work well with most AI detectors.
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Info Section (shown when no results) */}
          {!result && (
            <div className="grid md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-5 text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center mx-auto">
                    <ScanSearch className="w-5 h-5 text-red-500" />
                  </div>
                  <h3 className="font-semibold">Instant Analysis</h3>
                  <p className="text-sm text-muted-foreground">
                    Get real-time AI detection scores for your text in seconds
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-5 text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center mx-auto">
                    <FileText className="w-5 h-5 text-orange-500" />
                  </div>
                  <h3 className="font-semibold">Sentence Breakdown</h3>
                  <p className="text-sm text-muted-foreground">
                    See which sentences are flagged as AI-generated with detailed scoring
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-5 text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto">
                    <ShieldCheck className="w-5 h-5 text-emerald-500" />
                  </div>
                  <h3 className="font-semibold">Fix & Humanize</h3>
                  <p className="text-sm text-muted-foreground">
                    Detected as AI? Use our humanizer to make your text undetectable
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* How it works section */}
          {!result && (
            <Card className="bg-muted/30">
              <CardContent className="p-6 space-y-4">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <Info className="w-5 h-5" />
                  How It Works
                </h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                      1
                    </div>
                    <h4 className="font-medium">Paste Your Text</h4>
                    <p className="text-sm text-muted-foreground">
                      Enter or paste any text you want to check for AI content
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                      2
                    </div>
                    <h4 className="font-medium">Get AI Score</h4>
                    <p className="text-sm text-muted-foreground">
                      Our system analyzes patterns, structure, and writing style
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                      3
                    </div>
                    <h4 className="font-medium">Take Action</h4>
                    <p className="text-sm text-muted-foreground">
                      If detected as AI, use our humanizer to make it undetectable
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Footer disclaimer */}
        <div className="mt-auto border-t py-6 px-6">
          <p className="text-center text-xs text-muted-foreground max-w-2xl mx-auto">
            <AlertTriangle className="w-3 h-3 inline mr-1" />
            This is an estimate, not a guarantee. AI detection results are approximate and should not be used as definitive proof
            of AI or human authorship. No AI detector is 100% accurate.
          </p>
        </div>

        <Footer />
      </div>
    </div>
  );
}
