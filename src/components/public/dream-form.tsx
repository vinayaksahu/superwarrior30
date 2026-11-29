"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import {
  submitDreamFormAction,
  type DreamFormInput,
} from "@/server/actions/dream-form.actions";

const INITIAL_STATE: DreamFormInput = {
  fullName: "",
  age: "",
  occupation: "",
  biggestDream: "",
  targetWealth: "",
  monthlyIncomeGoal: "",
  financialFreedomYears: "",
  retirementAge: "",
  biggestFear: "",
  followRiskManagement: "",
  dailyPracticeTime: "",
  selfPromise: "",
};

const OCCUPATION_OPTIONS = ["नौकरी", "बिजनेस", "स्टूडेंट", "ट्रेडिंग", "अन्य"];
const WEALTH_OPTIONS = [
  "₹10 लाख",
  "₹25 लाख",
  "₹50 लाख",
  "₹1 करोड़",
  "₹5 करोड़",
  "₹10 करोड़+",
];
const INCOME_OPTIONS = ["₹30,000", "₹50,000", "₹1 लाख", "₹2 लाख", "₹5 लाख+"];
const FEAR_OPTIONS = [
  "Loss होने का डर",
  "Capital खत्म होने का डर",
  "गलत Entry का डर",
  "Psychology Control नहीं होना",
];
const RISK_OPTIONS = ["हाँ", "नहीं", "सीखना चाहता हूँ"];
const TIME_OPTIONS = ["30 मिनट", "1 घंटा", "2 घंटे", "3 घंटे+"];

function QuestionNumber({ num }: { num: number }) {
  return (
    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-xs font-extrabold text-amber-500 border border-amber-500/30">
      {num}
    </span>
  );
}

function RadioGroup({
  name,
  options,
  value,
  onChange,
  hasError,
}: {
  name: string;
  options: string[];
  value: string;
  onChange: (val: string) => void;
  hasError?: boolean;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      {options.map((opt) => {
        const selected = value === opt;
        return (
          <label
            key={opt}
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium cursor-pointer transition-all ${
              selected
                ? "border-amber-500 bg-amber-500/10 text-foreground font-semibold shadow-sm"
                : hasError
                ? "border-red-500/50 bg-background hover:border-amber-500/50"
                : "border-border bg-background hover:border-amber-500/50 hover:bg-muted/40"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={opt}
              checked={selected}
              onChange={() => onChange(opt)}
              className="h-4 w-4 accent-amber-500 cursor-pointer"
            />
            <span>{opt}</span>
          </label>
        );
      })}
    </div>
  );
}

export function DreamForm() {
  const [formData, setFormData] = useState<DreamFormInput>(INITIAL_STATE);
  const [errors, setErrors] = useState<Partial<Record<keyof DreamFormInput, boolean>>>({});
  const [isPending, setIsPending] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const updateField = (key: keyof DreamFormInput, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: false }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPending) return;

    const newErrors: Partial<Record<keyof DreamFormInput, boolean>> = {};
    let hasMissing = false;

    (Object.keys(INITIAL_STATE) as (keyof DreamFormInput)[]).forEach((key) => {
      if (!formData[key].trim()) {
        newErrors[key] = true;
        hasMissing = true;
      }
    });

    if (hasMissing) {
      setErrors(newErrors);
      toast.error("कृपया सभी अनिवार्य प्रश्न भरें।");
      return;
    }

    setIsPending(true);
    try {
      const res = await submitDreamFormAction(formData);
      if (res.success) {
        setIsSubmitted(true);
        toast.success("आपका फॉर्म सफलतापूर्वक सबमिट हो गया है!");
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        toast.error(res.error);
      }
    } catch {
      toast.error("सबमिट करने में समस्या हुई। कृपया पुनः प्रयास करें।");
    } finally {
      setIsPending(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-card p-8 sm:p-12 text-center shadow-sm space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-bold text-foreground">
          धन्यवाद! आपका फॉर्म सफलतापूर्वक सबमिट हो गया है।
        </h2>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Rahul Trade Warrior Academy में आपके सपनों और Financial Freedom की जानकारी दर्ज कर ली गई है।
        </p>
        <button
          type="button"
          onClick={() => {
            setFormData(INITIAL_STATE);
            setErrors({});
            setIsSubmitted(false);
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          नया फॉर्म भरें
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* 1 */}
      <div className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${errors.fullName ? "border-red-500/60" : "border-border"}`}>
        <label htmlFor="fullName" className="flex items-start gap-3 text-base font-bold text-foreground">
          <QuestionNumber num={1} />
          <span>आपका पूरा नाम? <span className="text-red-500">*</span></span>
        </label>
        <input
          id="fullName"
          type="text"
          value={formData.fullName}
          onChange={(e) => updateField("fullName", e.target.value)}
          placeholder="अपना पूरा नाम लिखें"
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-amber-500 focus:outline-none"
        />
        {errors.fullName && <p className="text-xs font-medium text-red-500">कृपया अपना पूरा नाम दर्ज करें।</p>}
      </div>

      {/* 2 */}
      <div className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${errors.age ? "border-red-500/60" : "border-border"}`}>
        <label htmlFor="age" className="flex items-start gap-3 text-base font-bold text-foreground">
          <QuestionNumber num={2} />
          <span>आपकी उम्र? <span className="text-red-500">*</span></span>
        </label>
        <input
          id="age"
          type="text"
          inputMode="numeric"
          value={formData.age}
          onChange={(e) => updateField("age", e.target.value)}
          placeholder="उदा. 25"
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-amber-500 focus:outline-none"
        />
        {errors.age && <p className="text-xs font-medium text-red-500">कृपया अपनी उम्र दर्ज करें।</p>}
      </div>

      {/* 3 */}
      <div className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${errors.occupation ? "border-red-500/60" : "border-border"}`}>
        <div className="flex items-start gap-3 text-base font-bold text-foreground">
          <QuestionNumber num={3} />
          <span>आप अभी क्या करते हैं? <span className="text-red-500">*</span></span>
        </div>
        <RadioGroup
          name="occupation"
          options={OCCUPATION_OPTIONS}
          value={formData.occupation}
          onChange={(val) => updateField("occupation", val)}
          hasError={errors.occupation}
        />
        {errors.occupation && <p className="text-xs font-medium text-red-500">कृपया एक विकल्प चुनें।</p>}
      </div>

      {/* 4 */}
      <div className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${errors.biggestDream ? "border-red-500/60" : "border-border"}`}>
        <label htmlFor="biggestDream" className="flex items-start gap-3 text-base font-bold text-foreground">
          <QuestionNumber num={4} />
          <span>आपका सबसे बड़ा सपना क्या है? <span className="text-red-500">*</span></span>
        </label>
        <input
          id="biggestDream"
          type="text"
          value={formData.biggestDream}
          onChange={(e) => updateField("biggestDream", e.target.value)}
          placeholder="अपना सबसे बड़ा सपना लिखें"
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-amber-500 focus:outline-none"
        />
        {errors.biggestDream && <p className="text-xs font-medium text-red-500">कृपया अपना सबसे बड़ा सपना लिखें।</p>}
      </div>

      {/* 5 */}
      <div className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${errors.targetWealth ? "border-red-500/60" : "border-border"}`}>
        <div className="flex items-start gap-3 text-base font-bold text-foreground">
          <QuestionNumber num={5} />
          <span>आप कितनी संपत्ति बनाना चाहते हैं? <span className="text-red-500">*</span></span>
        </div>
        <RadioGroup
          name="targetWealth"
          options={WEALTH_OPTIONS}
          value={formData.targetWealth}
          onChange={(val) => updateField("targetWealth", val)}
          hasError={errors.targetWealth}
        />
        {errors.targetWealth && <p className="text-xs font-medium text-red-500">कृपया एक विकल्प चुनें।</p>}
      </div>

      {/* 6 */}
      <div className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${errors.monthlyIncomeGoal ? "border-red-500/60" : "border-border"}`}>
        <div className="flex items-start gap-3 text-base font-bold text-foreground">
          <QuestionNumber num={6} />
          <span>आप हर महीने कितनी कमाई का लक्ष्य रखते हैं? <span className="text-red-500">*</span></span>
        </div>
        <RadioGroup
          name="monthlyIncomeGoal"
          options={INCOME_OPTIONS}
          value={formData.monthlyIncomeGoal}
          onChange={(val) => updateField("monthlyIncomeGoal", val)}
          hasError={errors.monthlyIncomeGoal}
        />
        {errors.monthlyIncomeGoal && <p className="text-xs font-medium text-red-500">कृपया एक विकल्प चुनें।</p>}
      </div>

      {/* 7 */}
      <div className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${errors.financialFreedomYears ? "border-red-500/60" : "border-border"}`}>
        <label htmlFor="financialFreedomYears" className="flex items-start gap-3 text-base font-bold text-foreground">
          <QuestionNumber num={7} />
          <span>कितने साल में Financial Free <span className="text-red-500">*</span></span>
        </label>
        <input
          id="financialFreedomYears"
          type="text"
          value={formData.financialFreedomYears}
          onChange={(e) => updateField("financialFreedomYears", e.target.value)}
          placeholder="उदा. 5 साल"
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-amber-500 focus:outline-none"
        />
        {errors.financialFreedomYears && <p className="text-xs font-medium text-red-500">कृपया अपना उत्तर दर्ज करें।</p>}
      </div>

      {/* 8 */}
      <div className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${errors.retirementAge ? "border-red-500/60" : "border-border"}`}>
        <label htmlFor="retirementAge" className="flex items-start gap-3 text-base font-bold text-foreground">
          <QuestionNumber num={8} />
          <span>आप किस उम्र में काम से रिटायर होना चाहते हैं? <span className="text-red-500">*</span></span>
        </label>
        <input
          id="retirementAge"
          type="text"
          value={formData.retirementAge}
          onChange={(e) => updateField("retirementAge", e.target.value)}
          placeholder="उदा. 40 साल"
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-amber-500 focus:outline-none"
        />
        {errors.retirementAge && <p className="text-xs font-medium text-red-500">कृपया अपनी रिटायरमेंट उम्र दर्ज करें।</p>}
      </div>

      {/* 9 */}
      <div className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${errors.biggestFear ? "border-red-500/60" : "border-border"}`}>
        <div className="flex items-start gap-3 text-base font-bold text-foreground">
          <QuestionNumber num={9} />
          <span>ट्रेडिंग में आपका सबसे बड़ा डर क्या है? <span className="text-red-500">*</span></span>
        </div>
        <RadioGroup
          name="biggestFear"
          options={FEAR_OPTIONS}
          value={formData.biggestFear}
          onChange={(val) => updateField("biggestFear", val)}
          hasError={errors.biggestFear}
        />
        {errors.biggestFear && <p className="text-xs font-medium text-red-500">कृपया एक विकल्प चुनें।</p>}
      </div>

      {/* 10 */}
      <div className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${errors.followRiskManagement ? "border-red-500/60" : "border-border"}`}>
        <div className="flex items-start gap-3 text-base font-bold text-foreground">
          <QuestionNumber num={10} />
          <span>क्या आप Stop Loss और Risk Management के नियमों का पालन करेंगे? <span className="text-red-500">*</span></span>
        </div>
        <RadioGroup
          name="followRiskManagement"
          options={RISK_OPTIONS}
          value={formData.followRiskManagement}
          onChange={(val) => updateField("followRiskManagement", val)}
          hasError={errors.followRiskManagement}
        />
        {errors.followRiskManagement && <p className="text-xs font-medium text-red-500">कृपया एक विकल्प चुनें।</p>}
      </div>

      {/* 11 */}
      <div className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${errors.dailyPracticeTime ? "border-red-500/60" : "border-border"}`}>
        <div className="flex items-start gap-3 text-base font-bold text-foreground">
          <QuestionNumber num={11} />
          <span>क्या आप रोजाना सीखने और अभ्यास करने के लिए समय देंगे? <span className="text-red-500">*</span></span>
        </div>
        <RadioGroup
          name="dailyPracticeTime"
          options={TIME_OPTIONS}
          value={formData.dailyPracticeTime}
          onChange={(val) => updateField("dailyPracticeTime", val)}
          hasError={errors.dailyPracticeTime}
        />
        {errors.dailyPracticeTime && <p className="text-xs font-medium text-red-500">कृपया एक विकल्प चुनें।</p>}
      </div>

      {/* 12 */}
      <div className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${errors.selfPromise ? "border-red-500/60" : "border-border"}`}>
        <label htmlFor="selfPromise" className="flex items-start gap-3 text-base font-bold text-foreground">
          <QuestionNumber num={12} />
          <span>अपने सपने पूरे करने के लिए आप खुद से क्या वादा करते हैं? <span className="text-red-500">*</span></span>
        </label>
        <textarea
          id="selfPromise"
          rows={3}
          value={formData.selfPromise}
          onChange={(e) => updateField("selfPromise", e.target.value)}
          placeholder="अपना वादा लिखें..."
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-amber-500 focus:outline-none resize-y"
        />
        {errors.selfPromise && <p className="text-xs font-medium text-red-500">कृपया अपना वादा लिखें।</p>}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <p className="text-xs text-muted-foreground">
          <span className="text-red-500">*</span> सभी प्रश्न अनिवार्य हैं
        </p>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-md hover:bg-amber-400 disabled:opacity-60 transition-colors cursor-pointer"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              सबमिट हो रहा है...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              फॉर्म सबमिट करें
            </>
          )}
        </button>
      </div>
    </form>
  );
}
