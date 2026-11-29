import type { Metadata } from "next";
import { PublicNavbar } from "@/components/shared/public-navbar";
import { DreamForm } from "@/components/public/dream-form";

export const metadata: Metadata = {
  title: "My Dream – My Financial Freedom | Rahul Trade Warrior Academy",
  description:
    "आपका सपना क्या है? आप भविष्य में कैसी जिंदगी जीना चाहते हैं? इस छोटे से फॉर्म के जरिए हम आपके सपनों और ट्रेडिंग सीखने के उद्देश्य को समझेंगे।",
};

export default function MyDreamPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicNavbar />
      <DreamForm />
    </div>
  );
}
