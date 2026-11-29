"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Share2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { DreamFormInput } from "@/server/actions/dream-form.actions";

interface DreamCardGeneratorProps {
  data: DreamFormInput;
  photoDataUrl: string | null;
  title: string;
  subtitle: string;
  downloadLabel: string;
  shareLabel: string;
}

const CARD_W = 1024;
const CARD_H = 682;
const SCALE = 2;

function drawFitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  initialSize = 15,
  minSize = 10,
  align: CanvasTextAlign = "center"
) {
  const clean = text.trim();
  if (!clean) return;
  let size = initialSize;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  while (size > minSize) {
    ctx.font = `700 ${size}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
    if (ctx.measureText(clean).width <= maxWidth) break;
    size -= 1;
  }
  ctx.fillText(clean, x, y, maxWidth);
}

function drawCheckmark(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.strokeStyle = "#059669";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 0.5);
  ctx.lineTo(x - 1, y + 4);
  ctx.lineTo(x + 5, y - 4);
  ctx.stroke();
  ctx.restore();
}

export function DreamCardGenerator({
  data,
  photoDataUrl,
  title,
  subtitle,
  downloadLabel,
  shareLabel,
}: DreamCardGeneratorProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cardDataUrl, setCardDataUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function renderCard() {
      setIsGenerating(true);
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = CARD_W * SCALE;
      canvas.height = CARD_H * SCALE;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const loadImg = (src: string) =>
        new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = src;
        });

      try {
        const templateImg = await loadImg("/images/dream-card-template.jpg");
        if (cancelled) return;

        ctx.save();
        ctx.scale(SCALE, SCALE);
        ctx.drawImage(templateImg, 0, 0, CARD_W, CARD_H);

        // 1. Optional User Photo inside YOUR PHOTO HERE frame
        if (photoDataUrl) {
          try {
            const userImg = await loadImg(photoDataUrl);
            if (!cancelled) {
              const fx = 28;
              const fy = 85;
              const fw = 183;
              const fh = 192;
              ctx.save();
              ctx.beginPath();
              ctx.rect(fx, fy, fw, fh);
              ctx.clip();

              const imgRatio = userImg.width / userImg.height;
              const boxRatio = fw / fh;
              let sx = 0;
              let sy = 0;
              let sw = userImg.width;
              let sh = userImg.height;
              if (imgRatio > boxRatio) {
                sw = userImg.height * boxRatio;
                sx = (userImg.width - sw) / 2;
              } else {
                sh = userImg.width / boxRatio;
                sy = (userImg.height - sh) / 2;
              }
              ctx.drawImage(userImg, sx, sy, sw, sh, fx, fy, fw, fh);
              ctx.restore();
            }
          } catch {
            // Keep default silhouette if user image fails
          }
        }

        ctx.fillStyle = "#0f172a";

        // 2. Student Name & Age
        drawFitText(ctx, data.fullName, 118, 360, 190, 15, 10, "center");
        drawFitText(ctx, data.age, 142, 403, 105, 14, 10, "center");

        // 3. My Biggest Dream
        drawFitText(ctx, data.biggestDream, 420, 236, 330, 16, 10, "center");

        // 4. Wealth Goal & Monthly Income (strip leading ₹ since template already prints ₹)
        const wealthText = data.targetWealth.replace(/^₹\s*/, "");
        const incomeText = data.monthlyIncomeGoal.replace(/^₹\s*/, "");
        drawFitText(ctx, wealthText, 478, 294, 110, 14, 10, "left");
        drawFitText(ctx, incomeText, 478, 340, 110, 14, 10, "left");

        // 5. Financial Freedom Years checkbox
        const yearsNum = parseInt(data.financialFreedomYears.replace(/[^\d]/g, ""), 10);
        if (yearsNum === 1) drawCheckmark(ctx, 459, 384);
        else if (yearsNum === 3) drawCheckmark(ctx, 527, 384);
        else if (yearsNum === 5) drawCheckmark(ctx, 459, 403);
        else if (yearsNum >= 10) drawCheckmark(ctx, 527, 403);
        else if (yearsNum > 0 && yearsNum < 3) drawCheckmark(ctx, 459, 384);
        else if (yearsNum > 3 && yearsNum < 5) drawCheckmark(ctx, 527, 384);
        else if (yearsNum > 5 && yearsNum < 10) drawCheckmark(ctx, 459, 403);

        // 6. Middle 4 boxes: Dream Car, Dream House, Places to Visit, Life After Financial Freedom
        drawFitText(ctx, data.dreamCar || "—", 121, 479, 195, 13, 9, "center");
        drawFitText(ctx, data.dreamHouse || "—", 367, 479, 205, 13, 9, "center");
        drawFitText(ctx, data.placesToVisit || "—", 616, 479, 205, 13, 9, "center");
        drawFitText(ctx, data.lifeAfterFreedom || "—", 876, 479, 225, 13, 9, "center");

        // 7. Biggest Fear checkbox
        if (data.biggestFear === "Loss होने का डर") drawCheckmark(ctx, 29, 577);
        else if (data.biggestFear === "Capital खत्म होने का डर") drawCheckmark(ctx, 147, 577);
        else if (data.biggestFear === "गलत Entry का डर") drawCheckmark(ctx, 29, 601);
        else if (data.biggestFear === "Psychology Control नहीं होना") drawCheckmark(ctx, 147, 601);

        // 8. Signature on My Promise To Myself
        ctx.save();
        ctx.fillStyle = "#0f172a";
        ctx.font = 'italic 700 16px Georgia, "Times New Roman", serif';
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(data.fullName.trim(), 474, 619, 155);
        ctx.restore();

        // 9. My Learning Plan checkboxes
        drawCheckmark(ctx, 747, 562);
        drawCheckmark(ctx, 747, 580);
        drawCheckmark(ctx, 747, 599);
        drawCheckmark(ctx, 747, 617);

        ctx.restore();

        if (!cancelled) {
          setCardDataUrl(canvas.toDataURL("image/png"));
        }
      } catch (err) {
        console.error("Failed to render Dream Card:", err);
      } finally {
        if (!cancelled) setIsGenerating(false);
      }
    }

    renderCard();
    return () => {
      cancelled = true;
    };
  }, [data, photoDataUrl]);

  const safeSlug = data.fullName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-|-$/g, "");
  const fileName = `dream-card-${safeSlug || "warrior"}.png`;

  const handleDownload = () => {
    if (!cardDataUrl) return;
    const link = document.createElement("a");
    link.href = cardDataUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    toast.success("Dream Card downloaded!");
  };

  const handleShare = async () => {
    if (!cardDataUrl) return;
    try {
      const res = await fetch(cardDataUrl);
      const blob = await res.blob();
      const file = new File([blob], fileName, { type: "image/png" });

      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: "My Dream Card — Rahul Trade Warrior Academy",
          text: `My Dream – My Financial Freedom (${data.fullName})`,
          files: [file],
        });
        return;
      }

      if (navigator.share) {
        await navigator.share({
          title: "My Dream Card — Rahul Trade Warrior Academy",
          text: `Check out my Financial Freedom Dream Card! Create yours:`,
          url: window.location.href,
        });
        return;
      }
    } catch {
      // User cancelled share or unsupported; fall back to download + WhatsApp
    }

    handleDownload();
    const waText = encodeURIComponent(
      `✨ My Dream – My Financial Freedom 💰\nRahul Trade Warrior Academy में मेरा Dream Card बन गया है! अपना Dream Card बनाएं: ${window.location.href}`
    );
    window.open(`https://wa.me/?text=${waText}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-b from-amber-500/10 via-card to-card p-5 sm:p-6 shadow-md space-y-4">
      <div className="text-center space-y-1">
        <h3 className="text-lg sm:text-xl font-extrabold text-foreground">{title}</h3>
        <p className="text-xs sm:text-sm text-muted-foreground">{subtitle}</p>
      </div>

      <canvas ref={canvasRef} className="hidden" />

      <div className="relative rounded-xl overflow-hidden border border-amber-500/40 shadow-lg bg-slate-950">
        {isGenerating ? (
          <div className="flex items-center justify-center py-20 text-sm text-amber-400 gap-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Generating your Dream Card...</span>
          </div>
        ) : cardDataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cardDataUrl}
            alt="Personalized Dream Card"
            className="w-full h-auto block"
          />
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <button
          type="button"
          disabled={!cardDataUrl || isGenerating}
          onClick={handleDownload}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-md hover:from-amber-400 hover:to-yellow-300 disabled:opacity-50 transition-all cursor-pointer"
        >
          <Download className="h-4 w-4" />
          {downloadLabel}
        </button>
        <button
          type="button"
          disabled={!cardDataUrl || isGenerating}
          onClick={handleShare}
          className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 px-5 py-2.5 text-sm font-bold text-foreground hover:bg-amber-500/25 disabled:opacity-50 transition-all cursor-pointer"
        >
          <Share2 className="h-4 w-4 text-amber-500" />
          {shareLabel}
        </button>
      </div>
    </div>
  );
}
