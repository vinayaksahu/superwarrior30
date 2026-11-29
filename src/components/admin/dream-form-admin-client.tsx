"use client";

import { useState, useMemo } from "react";
import {
  Sparkles,
  Search,
  Download,
  Eye,
  Trash2,
  X,
  Copy,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { deleteDreamSubmissionAction } from "@/server/actions/dream-form.actions";

export interface DreamSubmissionItem {
  id: string;
  fullName: string;
  email: string;
  contactNumber: string;
  age: string;
  occupation: string;
  biggestDream: string;
  targetWealth: string;
  monthlyIncomeGoal: string;
  financialFreedomYears: string;
  retirementAge: string;
  biggestFear: string;
  followRiskManagement: string;
  dailyPracticeTime: string;
  selfPromise: string;
  dreamCar: string;
  dreamHouse: string;
  placesToVisit: string;
  lifeAfterFreedom: string;
  createdAt: string;
}

const QUESTIONS: { key: keyof DreamSubmissionItem; label: string }[] = [
  { key: "fullName", label: "1. आपका पूरा नाम?" },
  { key: "email", label: "2. Email ID" },
  { key: "contactNumber", label: "3. Contact / WhatsApp Number" },
  { key: "age", label: "4. आपकी उम्र?" },
  { key: "occupation", label: "5. आप अभी क्या करते हैं?" },
  { key: "biggestDream", label: "6. आपका सबसे बड़ा सपना क्या है?" },
  { key: "targetWealth", label: "7. आप कितनी संपत्ति बनाना चाहते हैं?" },
  { key: "monthlyIncomeGoal", label: "8. आप हर महीने कितनी कमाई का लक्ष्य रखते हैं?" },
  { key: "financialFreedomYears", label: "9. कितने साल में Financial Free" },
  { key: "retirementAge", label: "10. आप किस उम्र में काम से रिटायर होना चाहते हैं?" },
  { key: "biggestFear", label: "11. ट्रेडिंग में आपका सबसे बड़ा डर क्या है?" },
  {
    key: "followRiskManagement",
    label: "12. क्या आप Stop Loss और Risk Management के नियमों का पालन करेंगे?",
  },
  {
    key: "dailyPracticeTime",
    label: "13. क्या आप रोजाना सीखने और अभ्यास करने के लिए समय देंगे?",
  },
  {
    key: "selfPromise",
    label: "14. अपने सपने पूरे करने के लिए आप खुद से क्या वादा करते हैं?",
  },
  { key: "dreamCar", label: "Dream Car" },
  { key: "dreamHouse", label: "Dream House" },
  { key: "placesToVisit", label: "Places to Visit" },
  { key: "lifeAfterFreedom", label: "Life After Financial Freedom" },
];

function topMode(items: DreamSubmissionItem[], key: keyof DreamSubmissionItem): string {
  if (!items.length) return "—";
  const counts = new Map<string, number>();
  for (const item of items) {
    const val = String(item[key] || "");
    if (val) counts.set(val, (counts.get(val) || 0) + 1);
  }
  let best = "—";
  let max = 0;
  for (const [val, count] of counts.entries()) {
    if (count > max) {
      max = count;
      best = val;
    }
  }
  return best;
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export function DreamFormAdminClient({
  initialSubmissions,
}: {
  initialSubmissions: DreamSubmissionItem[];
}) {
  const [submissions, setSubmissions] = useState<DreamSubmissionItem[]>(initialSubmissions);
  const [search, setSearch] = useState("");
  const [occupationFilter, setOccupationFilter] = useState("");
  const [riskFilter, setRiskFilter] = useState("");
  const [selected, setSelected] = useState<DreamSubmissionItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return submissions.filter((item) => {
      if (occupationFilter && item.occupation !== occupationFilter) return false;
      if (riskFilter && item.followRiskManagement !== riskFilter) return false;
      if (!q) return true;
      const text = [
        item.fullName,
        item.email,
        item.contactNumber,
        item.biggestDream,
        item.occupation,
        item.biggestFear,
        item.selfPromise,
      ]
        .join(" ")
        .toLowerCase();
      return text.includes(q);
    });
  }, [submissions, search, occupationFilter, riskFilter]);

  const riskYesCount = useMemo(
    () => submissions.filter((s) => s.followRiskManagement === "हाँ").length,
    [submissions]
  );
  const riskPct = submissions.length
    ? Math.round((riskYesCount / submissions.length) * 100)
    : 0;

  const handleDelete = async (item: DreamSubmissionItem) => {
    if (!confirm(`Delete submission from "${item.fullName}"?`)) return;
    setDeletingId(item.id);
    try {
      const res = await deleteDreamSubmissionAction(item.id);
      if (res.success) {
        setSubmissions((prev) => prev.filter((s) => s.id !== item.id));
        if (selected?.id === item.id) setSelected(null);
        toast.success("Submission deleted");
      } else {
        toast.error(res.error || "Failed to delete");
      }
    } catch {
      toast.error("Failed to delete submission");
    } finally {
      setDeletingId(null);
    }
  };

  const handleCopyFormLink = async () => {
    const url = `${window.location.origin}/my-dream`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Form link copied: /my-dream");
    } catch {
      toast.info(url);
    }
  };

  const handleExportCsv = () => {
    if (!filtered.length) {
      toast.error("No submissions to export");
      return;
    }
    const headers = ["Submitted At", ...QUESTIONS.map((q) => q.label)];
    const escapeCell = (val: string) => `"${String(val ?? "").replace(/"/g, '""')}"`;

    const lines = [
      headers.map(escapeCell).join(","),
      ...filtered.map((item) =>
        [
          formatDate(item.createdAt),
          ...QUESTIONS.map((q) => String(item[q.key] || "")),
        ]
          .map(escapeCell)
          .join(",")
      ),
    ];

    const blob = new Blob(["\uFEFF" + lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `my-dream-submissions-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-amber-500" />
            My Dream – Financial Freedom Form
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Rahul Trade Warrior Academy — Submitted student dreams, goals, and commitments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyFormLink}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
          >
            <Copy className="h-3.5 w-3.5 text-amber-500" />
            Copy Form Link
          </button>
          <a
            href="/my-dream"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5 text-primary" />
            Open Form
          </a>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <p className="text-xs font-medium text-muted-foreground">कुल सबमिशन (Total)</p>
          <p className="text-2xl font-extrabold text-foreground mt-1">{submissions.length}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <p className="text-xs font-medium text-muted-foreground">Risk Management (हाँ)</p>
          <p className="text-2xl font-extrabold text-emerald-500 mt-1">
            {riskPct}% <span className="text-sm font-semibold text-muted-foreground">({riskYesCount})</span>
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <p className="text-xs font-medium text-muted-foreground">मुख्य मासिक लक्ष्य</p>
          <p className="text-xl font-extrabold text-amber-500 mt-1">
            {topMode(submissions, "monthlyIncomeGoal")}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <p className="text-xs font-medium text-muted-foreground">मुख्य अभ्यास समय</p>
          <p className="text-xl font-extrabold text-foreground mt-1">
            {topMode(submissions, "dailyPracticeTime")}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-border bg-card p-4 shadow-sm flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="नाम, सपना, डर या वादे से खोजें..."
            className="w-full rounded-xl border border-border bg-background pl-9 pr-3 py-2 text-sm text-foreground focus:border-amber-500 focus:outline-none"
          />
        </div>
        <select
          value={occupationFilter}
          onChange={(e) => setOccupationFilter(e.target.value)}
          className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-amber-500 focus:outline-none"
        >
          <option value="">सभी व्यवसाय</option>
          <option value="नौकरी">नौकरी</option>
          <option value="बिजनेस">बिजनेस</option>
          <option value="स्टूडेंट">स्टूडेंट</option>
          <option value="ट्रेडिंग">ट्रेडिंग</option>
          <option value="अन्य">अन्य</option>
        </select>
        <select
          value={riskFilter}
          onChange={(e) => setRiskFilter(e.target.value)}
          className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-amber-500 focus:outline-none"
        >
          <option value="">Risk Management (सभी)</option>
          <option value="हाँ">हाँ</option>
          <option value="नहीं">नहीं</option>
          <option value="सीखना चाहता हूँ">सीखना चाहता हूँ</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-muted-foreground">
            {submissions.length === 0
              ? "अभी तक कोई फॉर्म सबमिट नहीं हुआ है।"
              : "खोज/फ़िल्टर के अनुसार कोई सबमिशन नहीं मिला।"}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">नाम</th>
                  <th className="px-4 py-3 font-semibold">Email / संपर्क</th>
                  <th className="px-4 py-3 font-semibold">उम्र</th>
                  <th className="px-4 py-3 font-semibold">व्यवसाय</th>
                  <th className="px-4 py-3 font-semibold">सबसे बड़ा सपना</th>
                  <th className="px-4 py-3 font-semibold">संपत्ति लक्ष्य</th>
                  <th className="px-4 py-3 font-semibold">मासिक लक्ष्य</th>
                  <th className="px-4 py-3 font-semibold">Risk नियम</th>
                  <th className="px-4 py-3 font-semibold">समय</th>
                  <th className="px-4 py-3 font-semibold">दिनांक</th>
                  <th className="px-4 py-3 font-semibold text-right">कार्रवाई</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-semibold text-foreground whitespace-nowrap">
                      {item.fullName}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      <div>{item.email || "—"}</div>
                      <div className="text-foreground font-medium">{item.contactNumber || "—"}</div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {item.age}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="inline-flex rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-foreground">
                        {item.occupation}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-foreground max-w-[220px] truncate" title={item.biggestDream}>
                      {item.biggestDream}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-medium text-amber-500">
                      {item.targetWealth}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-foreground">
                      {item.monthlyIncomeGoal}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.followRiskManagement === "हाँ"
                            ? "bg-emerald-500/15 text-emerald-500"
                            : item.followRiskManagement === "नहीं"
                            ? "bg-red-500/15 text-red-500"
                            : "bg-amber-500/15 text-amber-500"
                        }`}
                      >
                        {item.followRiskManagement}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {item.dailyPracticeTime}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-muted-foreground">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => setSelected(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        देखें
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === item.id}
                        onClick={() => handleDelete(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-500/20 disabled:opacity-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        हटाएं
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <h2 className="text-xl font-bold text-foreground">{selected.fullName}</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Submitted: {formatDate(selected.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg border border-border p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3">
              {QUESTIONS.map((q) => (
                <div
                  key={q.key}
                  className="rounded-xl border border-border bg-background p-3.5 space-y-1"
                >
                  <p className="text-xs font-semibold text-muted-foreground">{q.label}</p>
                  <p className="text-sm font-semibold text-foreground whitespace-pre-wrap">
                    {String(selected[q.key] || "—")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
