import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AuthModal } from "@/components/auth/AuthModal";
import { GuestModal } from "@/components/auth/GuestModal";
import { PlansSection } from "@/components/plans/PlansSection";
import { Check } from "lucide-react";

export default function Pricing() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<"login" | "signup">("login");

  const handleLoginClick = () => { setAuthModalTab("login"); setAuthModalOpen(true); };
  const handleSignupClick = () => { setAuthModalTab("signup"); setAuthModalOpen(true); };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Navbar onLoginClick={handleLoginClick} onSignupClick={handleSignupClick} />
      <GuestModal onLoginClick={handleLoginClick} onSignupClick={handleSignupClick} />
      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} defaultTab={authModalTab} />

      <div className="flex-1 overflow-y-auto">
        {/* Hero */}
        <div className="bg-gradient-to-b from-purple-50/50 via-background to-background dark:from-purple-950/20 py-16 px-6 text-center">
          <h1 className="text-3xl md:text-5xl font-bold mb-4">Simple, Transparent Pricing</h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Choose the plan that fits your needs. Upgrade, downgrade or cancel anytime.
          </p>
        </div>

        {/* Plans from backend */}
        <PlansSection />

        {/* Feature comparison */}
        <div className="py-16 px-6 bg-muted/20">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-10">What's included in every plan</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                "AI text humanization",
                "AI detection checker",
                "Paraphrasing tool",
                "Bypass Turnitin, GPTZero & more",
                "History & saved transformations",
                "Multiple writing modes",
                "Advanced settings & formality control",
                "Dark mode",
              ].map((feature) => (
                <div key={feature} className="flex items-center gap-3 p-3 rounded-lg bg-card border">
                  <Check className="w-5 h-5 text-purple-500 flex-shrink-0" />
                  <span className="text-sm">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </div>
  );
}
