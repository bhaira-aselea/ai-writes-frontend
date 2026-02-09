import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AuthModal } from "@/components/auth/AuthModal";
import { GuestModal } from "@/components/auth/GuestModal";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  Type,
  Copy,
  Check,
  RotateCcw,
  Sparkles,
  ArrowRight,
  ClipboardPaste,
} from "lucide-react";

export default function Paraphraser() {
  const { toast } = useToast();
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [copied, setCopied] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<"login" | "signup">("login");

  const handleLoginClick = () => { setAuthModalTab("login"); setAuthModalOpen(true); };
  const handleSignupClick = () => { setAuthModalTab("signup"); setAuthModalOpen(true); };

  // Reuse the humanize endpoint with paraphrase mode
  const paraphraseMutation = useMutation({
    mutationFn: async (text: string) => {
      const res = await apiRequest("POST", "/api/transform", {
        originalText: text,
        mode: "paraphrase",
        formality: 50,
        targetAudience: "general",
        verbosity: "balanced",
        deepHumanization: false,
      });
      const json = await res.json();
      return (json?.data?.humanizedText || json?.humanizedText || "") as string;
    },
    onSuccess: (text: string) => {
      setOutputText(text);
      toast({ title: "Paraphrased!", description: "Your text has been rewritten." });
    },
    onError: (error: Error) => {
      toast({ title: "Failed", description: error.message, variant: "destructive" });
    },
  });

  const handleParaphrase = () => {
    if (!inputText.trim()) {
      toast({ title: "No text", description: "Please enter some text first.", variant: "destructive" });
      return;
    }
    paraphraseMutation.mutate(inputText.trim());
  };

  const handleCopy = async () => {
    if (!outputText) return;
    await navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Navbar onLoginClick={handleLoginClick} onSignupClick={handleSignupClick} />
      <GuestModal onLoginClick={handleLoginClick} onSignupClick={handleSignupClick} />
      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} defaultTab={authModalTab} />

      <div className="flex-1 overflow-y-auto">
        {/* Hero */}
        <div className="bg-gradient-to-b from-purple-50/50 via-background to-background dark:from-purple-950/20 py-12 px-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <Type className="w-4 h-4" />
            Paraphrasing Tool
          </div>
          <h1 className="text-3xl md:text-5xl font-bold mb-4">
            AI Paraphraser
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Rewrite any text with different words while keeping the same meaning. Perfect for avoiding plagiarism and improving readability.
          </p>
        </div>

        {/* Paraphraser Tool */}
        <div className="px-6 pb-16 -mt-2">
          <div className="max-w-5xl mx-auto">
            <div className="grid md:grid-cols-2 gap-4">
              {/* Input */}
              <Card className="shadow-lg border-2">
                <CardContent className="p-0">
                  <div className="flex items-center justify-between px-5 pt-4 pb-2">
                    <span className="text-sm font-medium">Original Text</span>
                    <span className="text-xs text-muted-foreground">{wordCount} words</span>
                  </div>
                  <div className="px-5 pb-2">
                    <Textarea
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder="Enter or paste your text here..."
                      className="min-h-[250px] border-0 shadow-none resize-none text-base focus-visible:ring-0 p-0"
                    />
                  </div>
                  <div className="flex items-center justify-between px-5 py-3 border-t bg-muted/30 rounded-b-xl">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2 rounded-full"
                      onClick={() => navigator.clipboard.readText().then(t => setInputText(t)).catch(() => {})}
                    >
                      <ClipboardPaste className="w-4 h-4" />
                      Paste
                    </Button>
                    {inputText && (
                      <Button variant="ghost" size="sm" onClick={() => { setInputText(""); setOutputText(""); }}>
                        <RotateCcw className="w-4 h-4 mr-1" />
                        Clear
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Output */}
              <Card className="shadow-lg border-2">
                <CardContent className="p-0">
                  <div className="flex items-center justify-between px-5 pt-4 pb-2">
                    <span className="text-sm font-medium">Paraphrased Text</span>
                    {outputText && (
                      <Button variant="ghost" size="sm" className="h-7 gap-1" onClick={handleCopy}>
                        {copied ? <Check className="w-3 h-3 text-purple-500" /> : <Copy className="w-3 h-3" />}
                        <span className="text-xs">{copied ? "Copied!" : "Copy"}</span>
                      </Button>
                    )}
                  </div>
                  <div className="px-5 pb-2 min-h-[250px]">
                    {outputText ? (
                      <p className="text-base leading-relaxed whitespace-pre-wrap">{outputText}</p>
                    ) : (
                      <p className="text-base text-muted-foreground italic">
                        Your paraphrased text will appear here...
                      </p>
                    )}
                  </div>
                  <div className="px-5 py-3 border-t bg-muted/30 rounded-b-xl" />
                </CardContent>
              </Card>
            </div>

            {/* Paraphrase button */}
            <div className="flex justify-center mt-6">
              <Button
                onClick={handleParaphrase}
                disabled={paraphraseMutation.isPending || !inputText.trim()}
                size="lg"
                className="rounded-full gap-2 px-10 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
              >
                {paraphraseMutation.isPending ? (
                  <span className="animate-pulse">Paraphrasing...</span>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Paraphrase
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </div>

            {paraphraseMutation.isPending && (
              <div className="mt-3 max-w-md mx-auto">
                <Progress value={undefined} className="h-1" />
              </div>
            )}
          </div>
        </div>

        {/* Info Section */}
        <div className="py-16 px-6 bg-muted/20">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-2xl font-bold mb-8">Why Use Our Paraphraser?</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { title: "Preserve Meaning", desc: "Rewrite text while keeping the original message intact" },
                { title: "Avoid Plagiarism", desc: "Generate unique versions of any content safely" },
                { title: "Improve Readability", desc: "Make complex text clearer and easier to understand" },
              ].map((item) => (
                <Card key={item.title}>
                  <CardContent className="p-6 text-center">
                    <h3 className="font-semibold mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </div>
  );
}
