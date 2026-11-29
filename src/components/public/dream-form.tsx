"use client";

import { useState, useMemo, useEffect } from "react";
import { CheckCircle2, Loader2, Camera, X } from "lucide-react";
import { toast } from "sonner";
import { type DreamFormInput } from "@/server/actions/dream-form.actions";
import { DreamCardGenerator } from "@/components/public/dream-card-generator";
import {
  DREAM_LANGUAGES,
  DREAM_FORM_TRANSLATIONS,
  type DreamLanguage,
  type LocalizedOption,
} from "@/lib/dream-form-i18n";

const INITIAL_STATE: DreamFormInput = {
  fullName: "",
  email: "",
  contactNumber: "",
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
  dreamCar: "",
  dreamHouse: "",
  placesToVisit: "",
  lifeAfterFreedom: "",
};

const REQUIRED_FIELDS: (keyof DreamFormInput)[] = [
  "fullName",
  "email",
  "contactNumber",
  "age",
  "occupation",
  "biggestDream",
  "targetWealth",
  "monthlyIncomeGoal",
  "financialFreedomYears",
  "retirementAge",
  "biggestFear",
  "followRiskManagement",
  "dailyPracticeTime",
  "selfPromise",
];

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
  options: LocalizedOption[];
  value: string;
  onChange: (val: string) => void;
  hasError?: boolean;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      {options.map((opt) => {
        const selected = value === opt.value;
        return (
          <label
            key={opt.value}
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
              value={opt.value}
              checked={selected}
              onChange={() => onChange(opt.value)}
              className="h-4 w-4 accent-amber-500 cursor-pointer"
            />
            <span>{opt.label}</span>
          </label>
        );
      })}
    </div>
  );
}

export function DreamForm() {
  const [lang, setLang] = useState<DreamLanguage>("hi");
  const [formData, setFormData] = useState<DreamFormInput>(INITIAL_STATE);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof DreamFormInput, boolean>>>({});
  const [isPending, setIsPending] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCardModalOpen, setIsCardModalOpen] = useState(false);

  const t = DREAM_FORM_TRANSLATIONS[lang];
  const q = t.questions;

  useEffect(() => {
    if (!isCardModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsCardModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isCardModalOpen]);

  const answeredCount = useMemo(
    () =>
      REQUIRED_FIELDS.filter(
        (key) => (formData[key] || "").trim().length > 0
      ).length,
    [formData]
  );
  const progressPct = Math.round((answeredCount / REQUIRED_FIELDS.length) * 100);

  const updateField = (key: keyof DreamFormInput, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: false }));
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPending) return;

    const newErrors: Partial<Record<keyof DreamFormInput, boolean>> = {};
    let hasMissing = false;

    REQUIRED_FIELDS.forEach((key) => {
      if (!(formData[key] || "").trim()) {
        newErrors[key] = true;
        hasMissing = true;
      }
    });

    if (formData.email.trim() && !/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      newErrors.email = true;
      hasMissing = true;
    }

    if (formData.contactNumber.trim() && formData.contactNumber.trim().length < 7) {
      newErrors.contactNumber = true;
      hasMissing = true;
    }

    if (hasMissing) {
      setErrors(newErrors);
      toast.error(t.requiredErrorBanner);
      return;
    }

    setIsPending(true);
    try {
      const response = await fetch("/api/dream-form", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const res = await response.json();
      if (response.ok && res.success) {
        setIsSubmitted(true);
        setIsCardModalOpen(true);
        toast.success(t.successTitle);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        toast.error(res.error || t.submitError);
      }
    } catch {
      toast.error(t.submitError);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <>
      {/* Hero with Language Switcher */}
      <section className="py-12 border-b border-border/40 bg-gradient-to-b from-amber-500/10 via-muted/20 to-background">
        <div className="container mx-auto px-4 max-w-3xl text-center space-y-4">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 px-4 py-1.5 text-xs font-bold text-amber-500 shadow-sm">
            <span>{t.academyName}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground">
            {t.pageTitle}
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {t.pageDescription}
          </p>

          {/* Language Switcher */}
          <div className="pt-2 flex flex-col items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <span>{t.languageLabel}</span>
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {DREAM_LANGUAGES.map((item) => {
                const active = lang === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setLang(item.code)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition-all cursor-pointer ${
                      active
                        ? "bg-amber-500 text-slate-950 border-amber-500 shadow-sm"
                        : "bg-card text-foreground border-border hover:border-amber-500/50 hover:bg-muted/60"
                    }`}
                  >
                    {item.nativeLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 pb-20">
        <div className="container mx-auto px-4 max-w-3xl">
          {isSubmitted ? (
            <div className="space-y-6">
              <div className="rounded-2xl border border-emerald-500/30 bg-card p-6 sm:p-8 text-center shadow-sm space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-foreground">{t.successTitle}</h2>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  {t.successDescription}
                </p>
              </div>

              <DreamCardGenerator
                data={formData}
                photoDataUrl={photoDataUrl}
                title={t.dreamCardTitle}
                subtitle={t.dreamCardSubtitle}
                downloadLabel={t.downloadCardButton}
                shareLabel={t.shareCardButton}
              />

              <div className="rounded-2xl border border-sky-500/30 bg-sky-500/10 p-5 text-center space-y-3">
                <p className="text-sm font-bold text-foreground">{t.telegramTitle}</p>
                <p className="text-xs text-muted-foreground max-w-lg mx-auto">
                  {t.telegramDescription}
                </p>
                <a
                  href="https://t.me/rahultradewarrior"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md hover:bg-sky-400 transition-colors"
                >
                  {t.telegramButton}
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsCardModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-md hover:from-amber-400 hover:to-yellow-300 transition-all cursor-pointer"
                >
                  🪪 {t.dreamCardTitle}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormData(INITIAL_STATE);
                    setPhotoDataUrl(null);
                    setErrors({});
                    setIsSubmitted(false);
                    setIsCardModalOpen(false);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
                >
                  {t.fillAnotherButton}
                </button>
              </div>

              {/* Auto-opened Dream Card Popup Modal */}
              {isCardModalOpen && (
                <div
                  className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
                  role="dialog"
                  aria-modal="true"
                  onClick={() => setIsCardModalOpen(false)}
                >
                  <div
                    className="relative w-full max-w-4xl my-auto rounded-2xl shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      aria-label="Close popup"
                      onClick={() => setIsCardModalOpen(false)}
                      className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-amber-500/40 bg-slate-950/90 text-white hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <DreamCardGenerator
                      data={formData}
                      photoDataUrl={photoDataUrl}
                      title={t.dreamCardTitle}
                      subtitle={t.dreamCardSubtitle}
                      downloadLabel={t.downloadCardButton}
                      shareLabel={t.shareCardButton}
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Live Progress Bar */}
              <div className="rounded-2xl border border-border bg-card/90 backdrop-blur p-4 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-muted-foreground">
                    📊 {t.progressLabel}: {answeredCount} / 14
                  </span>
                  <span className="text-amber-500">{progressPct}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
              {/* 1 */}
              <div
                className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${
                  errors.fullName ? "border-red-500/60" : "border-border"
                }`}
              >
                <label
                  htmlFor="fullName"
                  className="flex items-start gap-3 text-base font-bold text-foreground"
                >
                  <QuestionNumber num={1} />
                  <span>
                    {q.fullName.label} <span className="text-red-500">*</span>
                  </span>
                </label>
                <input
                  id="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => updateField("fullName", e.target.value)}
                  placeholder={q.fullName.placeholder}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-amber-500 focus:outline-none"
                />
                {errors.fullName && (
                  <p className="text-xs font-medium text-red-500">{q.fullName.error}</p>
                )}
              </div>

              {/* 2: Email ID */}
              <div
                className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${
                  errors.email ? "border-red-500/60" : "border-border"
                }`}
              >
                <label
                  htmlFor="email"
                  className="flex items-start gap-3 text-base font-bold text-foreground"
                >
                  <QuestionNumber num={2} />
                  <span>
                    {q.email.label} <span className="text-red-500">*</span>
                  </span>
                </label>
                <input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  placeholder={q.email.placeholder}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-amber-500 focus:outline-none"
                />
                {errors.email && (
                  <p className="text-xs font-medium text-red-500">{q.email.error}</p>
                )}
              </div>

              {/* 3: Contact Number */}
              <div
                className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${
                  errors.contactNumber ? "border-red-500/60" : "border-border"
                }`}
              >
                <label
                  htmlFor="contactNumber"
                  className="flex items-start gap-3 text-base font-bold text-foreground"
                >
                  <QuestionNumber num={3} />
                  <span>
                    {q.contactNumber.label} <span className="text-red-500">*</span>
                  </span>
                </label>
                <input
                  id="contactNumber"
                  type="tel"
                  inputMode="tel"
                  value={formData.contactNumber}
                  onChange={(e) => updateField("contactNumber", e.target.value)}
                  placeholder={q.contactNumber.placeholder}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-amber-500 focus:outline-none"
                />
                {errors.contactNumber && (
                  <p className="text-xs font-medium text-red-500">{q.contactNumber.error}</p>
                )}
              </div>

              {/* 4: Age */}
              <div
                className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${
                  errors.age ? "border-red-500/60" : "border-border"
                }`}
              >
                <label
                  htmlFor="age"
                  className="flex items-start gap-3 text-base font-bold text-foreground"
                >
                  <QuestionNumber num={4} />
                  <span>
                    {q.age.label} <span className="text-red-500">*</span>
                  </span>
                </label>
                <input
                  id="age"
                  type="text"
                  inputMode="numeric"
                  value={formData.age}
                  onChange={(e) => updateField("age", e.target.value)}
                  placeholder={q.age.placeholder}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-amber-500 focus:outline-none"
                />
                {errors.age && <p className="text-xs font-medium text-red-500">{q.age.error}</p>}
              </div>

              {/* 5 */}
              <div
                className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${
                  errors.occupation ? "border-red-500/60" : "border-border"
                }`}
              >
                <div className="flex items-start gap-3 text-base font-bold text-foreground">
                  <QuestionNumber num={5} />
                  <span>
                    {q.occupation.label} <span className="text-red-500">*</span>
                  </span>
                </div>
                <RadioGroup
                  name="occupation"
                  options={q.occupation.options}
                  value={formData.occupation}
                  onChange={(val) => updateField("occupation", val)}
                  hasError={errors.occupation}
                />
                {errors.occupation && (
                  <p className="text-xs font-medium text-red-500">{q.occupation.error}</p>
                )}
              </div>

              {/* 6 */}
              <div
                className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${
                  errors.biggestDream ? "border-red-500/60" : "border-border"
                }`}
              >
                <label
                  htmlFor="biggestDream"
                  className="flex items-start gap-3 text-base font-bold text-foreground"
                >
                  <QuestionNumber num={6} />
                  <span>
                    {q.biggestDream.label} <span className="text-red-500">*</span>
                  </span>
                </label>
                <input
                  id="biggestDream"
                  type="text"
                  value={formData.biggestDream}
                  onChange={(e) => updateField("biggestDream", e.target.value)}
                  placeholder={q.biggestDream.placeholder}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-amber-500 focus:outline-none"
                />
                {errors.biggestDream && (
                  <p className="text-xs font-medium text-red-500">{q.biggestDream.error}</p>
                )}
              </div>

              {/* 7 */}
              <div
                className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${
                  errors.targetWealth ? "border-red-500/60" : "border-border"
                }`}
              >
                <div className="flex items-start gap-3 text-base font-bold text-foreground">
                  <QuestionNumber num={7} />
                  <span>
                    {q.targetWealth.label} <span className="text-red-500">*</span>
                  </span>
                </div>
                <RadioGroup
                  name="targetWealth"
                  options={q.targetWealth.options}
                  value={formData.targetWealth}
                  onChange={(val) => updateField("targetWealth", val)}
                  hasError={errors.targetWealth}
                />
                {errors.targetWealth && (
                  <p className="text-xs font-medium text-red-500">{q.targetWealth.error}</p>
                )}
              </div>

              {/* 8 */}
              <div
                className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${
                  errors.monthlyIncomeGoal ? "border-red-500/60" : "border-border"
                }`}
              >
                <div className="flex items-start gap-3 text-base font-bold text-foreground">
                  <QuestionNumber num={8} />
                  <span>
                    {q.monthlyIncomeGoal.label} <span className="text-red-500">*</span>
                  </span>
                </div>
                <RadioGroup
                  name="monthlyIncomeGoal"
                  options={q.monthlyIncomeGoal.options}
                  value={formData.monthlyIncomeGoal}
                  onChange={(val) => updateField("monthlyIncomeGoal", val)}
                  hasError={errors.monthlyIncomeGoal}
                />
                {errors.monthlyIncomeGoal && (
                  <p className="text-xs font-medium text-red-500">{q.monthlyIncomeGoal.error}</p>
                )}
              </div>

              {/* 9 */}
              <div
                className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${
                  errors.financialFreedomYears ? "border-red-500/60" : "border-border"
                }`}
              >
                <label
                  htmlFor="financialFreedomYears"
                  className="flex items-start gap-3 text-base font-bold text-foreground"
                >
                  <QuestionNumber num={9} />
                  <span>
                    {q.financialFreedomYears.label} <span className="text-red-500">*</span>
                  </span>
                </label>
                <input
                  id="financialFreedomYears"
                  type="text"
                  value={formData.financialFreedomYears}
                  onChange={(e) => updateField("financialFreedomYears", e.target.value)}
                  placeholder={q.financialFreedomYears.placeholder}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-amber-500 focus:outline-none"
                />
                {errors.financialFreedomYears && (
                  <p className="text-xs font-medium text-red-500">
                    {q.financialFreedomYears.error}
                  </p>
                )}
              </div>

              {/* 10 */}
              <div
                className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${
                  errors.retirementAge ? "border-red-500/60" : "border-border"
                }`}
              >
                <label
                  htmlFor="retirementAge"
                  className="flex items-start gap-3 text-base font-bold text-foreground"
                >
                  <QuestionNumber num={10} />
                  <span>
                    {q.retirementAge.label} <span className="text-red-500">*</span>
                  </span>
                </label>
                <input
                  id="retirementAge"
                  type="text"
                  value={formData.retirementAge}
                  onChange={(e) => updateField("retirementAge", e.target.value)}
                  placeholder={q.retirementAge.placeholder}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-amber-500 focus:outline-none"
                />
                {errors.retirementAge && (
                  <p className="text-xs font-medium text-red-500">{q.retirementAge.error}</p>
                )}
              </div>

              {/* 11 */}
              <div
                className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${
                  errors.biggestFear ? "border-red-500/60" : "border-border"
                }`}
              >
                <div className="flex items-start gap-3 text-base font-bold text-foreground">
                  <QuestionNumber num={11} />
                  <span>
                    {q.biggestFear.label} <span className="text-red-500">*</span>
                  </span>
                </div>
                <RadioGroup
                  name="biggestFear"
                  options={q.biggestFear.options}
                  value={formData.biggestFear}
                  onChange={(val) => updateField("biggestFear", val)}
                  hasError={errors.biggestFear}
                />
                {errors.biggestFear && (
                  <p className="text-xs font-medium text-red-500">{q.biggestFear.error}</p>
                )}
              </div>

              {/* 12 */}
              <div
                className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${
                  errors.followRiskManagement ? "border-red-500/60" : "border-border"
                }`}
              >
                <div className="flex items-start gap-3 text-base font-bold text-foreground">
                  <QuestionNumber num={12} />
                  <span>
                    {q.followRiskManagement.label} <span className="text-red-500">*</span>
                  </span>
                </div>
                <RadioGroup
                  name="followRiskManagement"
                  options={q.followRiskManagement.options}
                  value={formData.followRiskManagement}
                  onChange={(val) => updateField("followRiskManagement", val)}
                  hasError={errors.followRiskManagement}
                />
                {errors.followRiskManagement && (
                  <p className="text-xs font-medium text-red-500">
                    {q.followRiskManagement.error}
                  </p>
                )}
              </div>

              {/* 13 */}
              <div
                className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${
                  errors.dailyPracticeTime ? "border-red-500/60" : "border-border"
                }`}
              >
                <div className="flex items-start gap-3 text-base font-bold text-foreground">
                  <QuestionNumber num={13} />
                  <span>
                    {q.dailyPracticeTime.label} <span className="text-red-500">*</span>
                  </span>
                </div>
                <RadioGroup
                  name="dailyPracticeTime"
                  options={q.dailyPracticeTime.options}
                  value={formData.dailyPracticeTime}
                  onChange={(val) => updateField("dailyPracticeTime", val)}
                  hasError={errors.dailyPracticeTime}
                />
                {errors.dailyPracticeTime && (
                  <p className="text-xs font-medium text-red-500">{q.dailyPracticeTime.error}</p>
                )}
              </div>

              {/* 14 */}
              <div
                className={`rounded-2xl border bg-card p-5 sm:p-6 shadow-sm space-y-3 ${
                  errors.selfPromise ? "border-red-500/60" : "border-border"
                }`}
              >
                <label
                  htmlFor="selfPromise"
                  className="flex items-start gap-3 text-base font-bold text-foreground"
                >
                  <QuestionNumber num={14} />
                  <span>
                    {q.selfPromise.label} <span className="text-red-500">*</span>
                  </span>
                </label>
                <select
                  id="selfPromise"
                  value={formData.selfPromise}
                  onChange={(e) => updateField("selfPromise", e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:border-amber-500 focus:outline-none cursor-pointer"
                >
                  <option value="" disabled>
                    {q.selfPromise.placeholder}
                  </option>
                  {q.selfPromise.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {errors.selfPromise && (
                  <p className="text-xs font-medium text-red-500">{q.selfPromise.error}</p>
                )}
              </div>

              {/* Optional Dream Card Fields */}
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-extrabold text-amber-500">
                    🪪 Dream Card Details {t.optionalTag}
                  </p>
                </div>

                {/* Photo Upload */}
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-foreground">
                    {t.photoUploadLabel}{" "}
                    <span className="text-xs font-normal text-muted-foreground">
                      {t.optionalTag}
                    </span>
                  </label>
                  <p className="text-xs text-muted-foreground">{t.photoUploadHint}</p>
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <label className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-card px-4 py-2.5 text-xs font-bold text-foreground hover:bg-muted cursor-pointer transition-colors">
                      <Camera className="h-4 w-4 text-amber-500" />
                      <span>{t.photoUploadLabel}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        className="hidden"
                      />
                    </label>
                    {photoDataUrl && (
                      <div className="flex items-center gap-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photoDataUrl}
                          alt="Preview"
                          className="h-12 w-12 rounded-lg object-cover border border-amber-500/40"
                        />
                        <button
                          type="button"
                          onClick={() => setPhotoDataUrl(null)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-500/20 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                          {t.photoRemoveButton}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* 4 Optional Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1.5">
                    <label htmlFor="dreamCar" className="block text-xs font-bold text-foreground">
                      {q.dreamCar.label}
                    </label>
                    <input
                      id="dreamCar"
                      type="text"
                      value={formData.dreamCar || ""}
                      onChange={(e) => updateField("dreamCar", e.target.value)}
                      placeholder={q.dreamCar.placeholder}
                      className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="dreamHouse" className="block text-xs font-bold text-foreground">
                      {q.dreamHouse.label}
                    </label>
                    <input
                      id="dreamHouse"
                      type="text"
                      value={formData.dreamHouse || ""}
                      onChange={(e) => updateField("dreamHouse", e.target.value)}
                      placeholder={q.dreamHouse.placeholder}
                      className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="placesToVisit" className="block text-xs font-bold text-foreground">
                      {q.placesToVisit.label}
                    </label>
                    <input
                      id="placesToVisit"
                      type="text"
                      value={formData.placesToVisit || ""}
                      onChange={(e) => updateField("placesToVisit", e.target.value)}
                      placeholder={q.placesToVisit.placeholder}
                      className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="lifeAfterFreedom" className="block text-xs font-bold text-foreground">
                      {q.lifeAfterFreedom.label}
                    </label>
                    <input
                      id="lifeAfterFreedom"
                      type="text"
                      value={formData.lifeAfterFreedom || ""}
                      onChange={(e) => updateField("lifeAfterFreedom", e.target.value)}
                      placeholder={q.lifeAfterFreedom.placeholder}
                      className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <p className="text-xs text-muted-foreground">
                  <span className="text-red-500">*</span> {t.requiredNote}
                </p>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 px-6 py-3 text-sm font-bold text-slate-950 shadow-md hover:from-amber-400 hover:to-yellow-300 disabled:opacity-60 transition-all cursor-pointer"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t.submittingButton}
                    </>
                  ) : (
                    t.submitButton
                  )}
                </button>
              </div>

              {/* Join Telegram Community CTA */}
              <div className="mt-6 rounded-2xl border border-sky-500/30 bg-gradient-to-br from-sky-500/10 via-card to-amber-500/5 p-6 text-center shadow-sm space-y-3">
                <h3 className="text-base sm:text-lg font-extrabold text-foreground">
                  {t.telegramTitle}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground max-w-xl mx-auto">
                  {t.telegramDescription}
                </p>
                <a
                  href="https://t.me/rahultradewarrior"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-sky-400 transition-colors"
                >
                  {t.telegramButton}
                </a>
              </div>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
