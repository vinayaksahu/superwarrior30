import type { Metadata } from "next";
import { PublicNavbar } from "@/components/shared/public-navbar";
import { DreamForm } from "@/components/public/dream-form";
import { Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "My Dream – My Financial Freedom | Rahul Trade Warrior Academy",
  description:
    "आपका सपना क्या है? आप भविष्य में कैसी जिंदगी जीना चाहते हैं? इस छोटे से फॉर्म के जरिए हम आपके सपनों और ट्रेडिंग सीखने के उद्देश्य को समझेंगे।",
};

export default function MyDreamPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicNavbar />

      <section className="py-12 border-b border-border/40 bg-gradient-to-b from-amber-500/10 via-muted/20 to-background">
        <div className="container mx-auto px-4 max-w-3xl text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 px-3.5 py-1 text-xs font-bold text-amber-500">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Rahul Trade Warrior Academy</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground">
            My Dream – My Financial Freedom
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            आपका सपना क्या है? आप भविष्य में कैसी जिंदगी जीना चाहते हैं? इस छोटे से फॉर्म के जरिए हम आपके सपनों और ट्रेडिंग सीखने के उद्देश्य को समझेंगे।
          </p>
        </div>
      </section>

      <section className="py-10 pb-20">
        <div className="container mx-auto px-4 max-w-3xl">
          <DreamForm />
        </div>
      </section>
    </div>
  );
}
