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

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawFitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  initialSize = 16,
  minSize = 10,
  align: CanvasTextAlign = "left",
  weight = "700",
  italic = false
) {
  const clean = text.trim();
  if (!clean) return;
  let size = initialSize;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  while (size > minSize) {
    ctx.font = `${italic ? "italic " : ""}${weight} ${size}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
    if (ctx.measureText(clean).width <= maxWidth) break;
    size -= 1;
  }
  ctx.fillText(clean, x, y, maxWidth);
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  centerY: number,
  maxWidth: number,
  lineHeight: number,
  fontSize = 14,
  italic = false
) {
  const words = text.trim().split(/\s+/);
  if (!words.length) return;
  ctx.font = `${italic ? "italic " : ""}700 ${fontSize}px "Noto Sans Devanagari", "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  const displayLines = lines.slice(0, 2);
  if (lines.length > 2) {
    displayLines[1] = displayLines[1].slice(0, Math.max(0, displayLines[1].length - 3)) + "...";
  }

  const totalH = (displayLines.length - 1) * lineHeight;
  const startY = centerY - totalH / 2;
  displayLines.forEach((line, idx) => {
    ctx.fillText(line, centerX, startY + idx * lineHeight, maxWidth);
  });
}

function drawGoldCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r = 12,
  fill = "rgba(9, 13, 24, 0.9)"
) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, "#fbbf24");
  grad.addColorStop(0.5, "#fef08a");
  grad.addColorStop(1, "#d97706");
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = grad;
  ctx.stroke();
  ctx.restore();
}

function draw3DRibbon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  tailSize = 22
) {
  ctx.save();
  // Left ribbon tail
  ctx.fillStyle = "#92400e";
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 6);
  ctx.lineTo(x - tailSize, y + 10);
  ctx.lineTo(x - tailSize + 10, y + h / 2 + 4);
  ctx.lineTo(x - tailSize, y + h + 4);
  ctx.lineTo(x + 8, y + h);
  ctx.closePath();
  ctx.fill();

  // Right ribbon tail
  ctx.beginPath();
  ctx.moveTo(x + w - 8, y + 6);
  ctx.lineTo(x + w + tailSize, y + 10);
  ctx.lineTo(x + w + tailSize - 10, y + h / 2 + 4);
  ctx.lineTo(x + w + tailSize, y + h + 4);
  ctx.lineTo(x + w - 8, y + h);
  ctx.closePath();
  ctx.fill();

  // Main metallic gold banner
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, "#d97706");
  grad.addColorStop(0.35, "#fde047");
  grad.addColorStop(0.65, "#fef08a");
  grad.addColorStop(1, "#d97706");
  roundRectPath(ctx, x, y, w, h, 8);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = "#fef9c3";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawTravelThumbnail(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 8);
  ctx.clip();

  // Sky gradient
  const sky = ctx.createLinearGradient(x, y, x, y + h * 0.6);
  sky.addColorStop(0, "#0284c7");
  sky.addColorStop(1, "#7dd3fc");
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h * 0.62);

  // Sun glow
  ctx.fillStyle = "rgba(254, 240, 138, 0.85)";
  ctx.beginPath();
  ctx.arc(x + w * 0.72, y + h * 0.25, 10, 0, Math.PI * 2);
  ctx.fill();

  // Turquoise ocean
  const sea = ctx.createLinearGradient(x, y + h * 0.58, x, y + h);
  sea.addColorStop(0, "#06b6d4");
  sea.addColorStop(1, "#0e7490");
  ctx.fillStyle = sea;
  ctx.fillRect(x, y + h * 0.58, w, h * 0.42);

  // Sandy island & hut
  ctx.fillStyle = "#fde68a";
  ctx.beginPath();
  ctx.ellipse(x + w * 0.36, y + h * 0.68, w * 0.32, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Palm trunk & leaves
  ctx.strokeStyle = "#451a03";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.2, y + h * 0.68);
  ctx.quadraticCurveTo(x + w * 0.14, y + h * 0.38, x + w * 0.24, y + h * 0.22);
  ctx.stroke();

  ctx.fillStyle = "#15803d";
  const px = x + w * 0.24;
  const py = y + h * 0.22;
  [
    [-16, 4],
    [-10, -8],
    [12, -8],
    [18, 4],
  ].forEach(([dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(px + dx * 0.6, py + dy - 4, px + dx, py + dy);
    ctx.quadraticCurveTo(px + dx * 0.5, py + dy + 3, px, py);
    ctx.fill();
  });

  ctx.restore();
}

function createFeatheredPortrait(userImg: HTMLImageElement, w: number, h: number): HTMLCanvasElement {
  const off = document.createElement("canvas");
  off.width = w;
  off.height = h;
  const octx = off.getContext("2d");
  if (!octx) return off;

  const imgRatio = userImg.width / userImg.height;
  const boxRatio = w / h;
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

  octx.drawImage(userImg, sx, sy, sw, sh, 0, 0, w, h);

  // Soft edge-background fade + radial vignette so photo blends seamlessly into poster
  const imgData = octx.getImageData(0, 0, w, h);
  const d = imgData.data;

  // Sample top-left & top-right corner color as background reference
  const bgR = (d[0] + d[(w - 1) * 4]) / 2;
  const bgG = (d[1] + d[(w - 1) * 4 + 1]) / 2;
  const bgB = (d[2] + d[(w - 1) * 4 + 2]) / 2;

  const cx = w * 0.5;
  const cy = h * 0.45;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const nx = (x - cx) / (w * 0.5);
      const ny = (y - cy) / (h * 0.55);
      const dist = Math.sqrt(nx * nx + ny * ny);

      let alpha = 255;
      // Soft outer edge vignette
      if (dist > 0.72) {
        const t = Math.min(1, (dist - 0.72) / 0.34);
        alpha = Math.round(255 * (1 - t * t));
      }

      // Gently fade pixels near the outer perimeter that match the corner background color
      if (dist > 0.48 && alpha > 0) {
        const dr = d[idx] - bgR;
        const dg = d[idx + 1] - bgG;
        const db = d[idx + 2] - bgB;
        const colorDist = Math.sqrt(dr * dr + dg * dg + db * db);
        if (colorDist < 42) {
          const bgFade = colorDist / 42;
          alpha = Math.min(alpha, Math.round(255 * bgFade * 0.75));
        }
      }

      // Smooth fade at very bottom so it melts behind the gold ribbon
      if (y > h - 22) {
        const bt = (y - (h - 22)) / 22;
        alpha = Math.min(alpha, Math.round(255 * (1 - bt)));
      }

      d[idx + 3] = Math.min(d[idx + 3], alpha);
    }
  }
  octx.putImageData(imgData, 0, 0);
  return off;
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
        ctx.save();
        ctx.scale(SCALE, SCALE);

        // 1. Deep Obsidian-Navy Luxury Background
        const bgGrad = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
        bgGrad.addColorStop(0, "#040711");
        bgGrad.addColorStop(0.5, "#0b142a");
        bgGrad.addColorStop(1, "#050812");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, CARD_W, CARD_H);

        // Blue-to-Gold aura behind portrait & center
        const blueAura = ctx.createRadialGradient(185, 220, 20, 185, 220, 210);
        blueAura.addColorStop(0, "rgba(56, 189, 248, 0.34)");
        blueAura.addColorStop(0.6, "rgba(37, 99, 235, 0.12)");
        blueAura.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = blueAura;
        ctx.fillRect(0, 0, 420, 450);

        const goldGlow = ctx.createRadialGradient(540, 270, 30, 540, 270, 460);
        goldGlow.addColorStop(0, "rgba(245, 158, 11, 0.28)");
        goldGlow.addColorStop(0.55, "rgba(217, 119, 6, 0.08)");
        goldGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = goldGlow;
        ctx.fillRect(0, 0, CARD_W, CARD_H);

        // Glowing blue candlesticks behind portrait
        ctx.save();
        const leftCandles = [
          { x: 18, y: 150, h: 95, c: "rgba(56, 189, 248, 0.25)" },
          { x: 42, y: 120, h: 130, c: "rgba(56, 189, 248, 0.20)" },
          { x: 205, y: 115, h: 120, c: "rgba(56, 189, 248, 0.28)" },
          { x: 228, y: 140, h: 105, c: "rgba(56, 189, 248, 0.22)" },
          { x: 248, y: 170, h: 95, c: "rgba(251, 191, 36, 0.22)" },
        ];
        leftCandles.forEach((cd) => {
          ctx.fillStyle = cd.c;
          ctx.fillRect(cd.x, cd.y, 11, cd.h);
          ctx.fillRect(cd.x + 5, cd.y - 16, 2, cd.h + 32);
        });
        ctx.restore();

        // 2. Blend Luxury Villa & Car from template onto right side
        try {
          const templateImg = await loadImg("/images/dream-card-template.jpg");
          if (!cancelled) {
            ctx.save();
            roundRectPath(ctx, 595, 165, 424, 255, 18);
            ctx.clip();
            ctx.drawImage(templateImg, 610, 175, 414, 250, 595, 165, 424, 255);

            const fadeTop = ctx.createLinearGradient(0, 165, 0, 205);
            fadeTop.addColorStop(0, "#080d1a");
            fadeTop.addColorStop(1, "rgba(8, 13, 26, 0)");
            ctx.fillStyle = fadeTop;
            ctx.fillRect(595, 165, 424, 42);

            const fadeLeft = ctx.createLinearGradient(595, 0, 695, 0);
            fadeLeft.addColorStop(0, "#080d1a");
            fadeLeft.addColorStop(1, "rgba(8, 13, 26, 0)");
            ctx.fillStyle = fadeLeft;
            ctx.fillRect(595, 165, 110, 255);

            const fadeBottom = ctx.createLinearGradient(0, 375, 0, 420);
            fadeBottom.addColorStop(0, "rgba(8, 13, 26, 0)");
            fadeBottom.addColorStop(1, "#070b16");
            ctx.fillStyle = fadeBottom;
            ctx.fillRect(595, 375, 424, 45);
            ctx.restore();
          }
        } catch {
          // Continue even if template image fails
        }

        // Top-right glowing candlestick chart + upward golden arrow
        ctx.save();
        const topCandles = [
          { x: 830, y: 50, h: 24, color: "#10b981" },
          { x: 848, y: 40, h: 28, color: "#10b981" },
          { x: 866, y: 44, h: 20, color: "#ef4444" },
          { x: 884, y: 30, h: 30, color: "#10b981" },
          { x: 902, y: 24, h: 26, color: "#10b981" },
          { x: 920, y: 28, h: 18, color: "#ef4444" },
          { x: 938, y: 16, h: 28, color: "#10b981" },
          { x: 956, y: 10, h: 26, color: "#10b981" },
        ];
        topCandles.forEach((tc) => {
          ctx.fillStyle = tc.color;
          ctx.fillRect(tc.x, tc.y, 9, tc.h);
          ctx.fillRect(tc.x + 4, tc.y - 6, 1.5, tc.h + 12);
        });
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(820, 74);
        ctx.quadraticCurveTo(905, 58, 982, 16);
        ctx.stroke();
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.moveTo(986, 13);
        ctx.lineTo(972, 14);
        ctx.lineTo(980, 26);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // 3. Top Header: Crown + RTWA, Title, 3D Ribbon, Tagline
        ctx.save();
        ctx.font = "36px serif";
        ctx.textAlign = "center";
        ctx.fillText("👑", 66, 48);
        ctx.fillStyle = "#fde047";
        ctx.font = "800 13px sans-serif";
        ctx.fillText("RTWA", 66, 72);
        ctx.restore();

        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = '800 30px "Plus Jakarta Sans", system-ui, sans-serif';
        const titleGrad = ctx.createLinearGradient(250, 14, 770, 46);
        titleGrad.addColorStop(0, "#ffffff");
        titleGrad.addColorStop(0.45, "#fde047");
        titleGrad.addColorStop(1, "#f59e0b");
        ctx.fillStyle = titleGrad;
        ctx.fillText("RAHUL TRADE WARRIOR ACADEMY", 512, 28);

        ctx.fillStyle = "#e2e8f0";
        ctx.font = '700 15px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText("SUPER WARRIOR 30", 512, 54);
        ctx.restore();

        // 3D Gold Ribbon: MY DREAM CARD
        draw3DRibbon(ctx, 312, 68, 400, 42, 28);
        ctx.save();
        ctx.fillStyle = "#0f172a";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = '900 24px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText("MY DREAM CARD", 512, 90);

        ctx.fillStyle = "#f8fafc";
        ctx.font = 'italic 600 16px Georgia, serif';
        ctx.fillText("My Financial Freedom Journey", 512, 126);
        ctx.restore();

        // Top-right tagline
        ctx.save();
        ctx.fillStyle = "#fde047";
        ctx.textAlign = "right";
        ctx.font = 'italic 700 18px Georgia, serif';
        ctx.fillText("Dream Big...", 972, 102);
        ctx.fillText("Trade Smart...", 986, 124);
        ctx.fillText("Achieve More...", 994, 146);
        ctx.restore();

        // 4. Seamless Feathered Portrait + 3D Gold Ribbon Nameplate + Age Pill
        const px = 22;
        const py = 82;
        const pw = 228;
        const ph = 278;

        if (photoDataUrl) {
          try {
            const userImg = await loadImg(photoDataUrl);
            if (!cancelled) {
              const feathered = createFeatheredPortrait(userImg, pw, ph);
              ctx.drawImage(feathered, px, py);
            }
          } catch {
            // Fallback silhouette
          }
        } else {
          ctx.save();
          ctx.fillStyle = "rgba(30, 41, 59, 0.7)";
          ctx.beginPath();
          ctx.arc(px + pw / 2, py + 100, 46, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(px + pw / 2, py + 235, 86, Math.PI, 0);
          ctx.fill();
          ctx.restore();
        }

        // 3D Gold Name Ribbon overlapping portrait bottom
        draw3DRibbon(ctx, 22, 342, 228, 40, 14);
        ctx.save();
        ctx.fillStyle = "#0f172a";
        drawFitText(ctx, `★  ${data.fullName}  ★`, 136, 362, 210, 17, 11, "center", "800");
        ctx.restore();

        // Age Pill
        const ageDisplay = /^\d+$/.test(data.age.trim()) ? `${data.age.trim()} Years` : data.age.trim();
        drawGoldCard(ctx, 42, 388, 188, 30, 8, "#0b1120");
        ctx.fillStyle = "#f8fafc";
        drawFitText(ctx, `Age : ${ageDisplay}`, 136, 403, 170, 14, 10, "center", "700");

        // 5. Center 4 Dark-Gold Cards
        const ffTrim = data.financialFreedomYears.trim();
        const ffDisplay = /^\d+$/.test(ffTrim)
          ? `${ffTrim} ${ffTrim === "1" ? "Year" : "Years"}`
          : ffTrim;

        const centerCards = [
          {
            y: 146,
            icon: "🎯",
            label: "My Biggest Dream",
            value: data.biggestDream,
          },
          {
            y: 214,
            icon: "💰",
            label: "My Wealth Goal",
            value: data.targetWealth.startsWith("₹")
              ? data.targetWealth
              : `₹ ${data.targetWealth}`,
          },
          {
            y: 282,
            icon: "📅",
            label: "Monthly Income Target",
            value: data.monthlyIncomeGoal.startsWith("₹")
              ? data.monthlyIncomeGoal
              : `₹ ${data.monthlyIncomeGoal}`,
          },
          {
            y: 350,
            icon: "🕒",
            label: "Financial Freedom In",
            value: ffDisplay,
          },
        ];

        centerCards.forEach((c) => {
          drawGoldCard(ctx, 272, c.y, 316, 58, 12);
          ctx.save();
          ctx.beginPath();
          ctx.arc(306, c.y + 29, 20, 0, Math.PI * 2);
          ctx.fillStyle = "#1e293b";
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = "#fbbf24";
          ctx.stroke();
          ctx.font = "20px serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(c.icon, 306, c.y + 30);
          ctx.restore();

          ctx.fillStyle = "#fbbf24";
          drawFitText(ctx, c.label, 338, c.y + 18, 238, 12, 10, "left", "700");
          ctx.fillStyle = "#ffffff";
          drawFitText(ctx, c.value, 338, c.y + 40, 238, 18, 11, "left", "800");
        });

        // 6. Right Gold Pill under Car: Dream Car & Dream House
        ctx.save();
        const pillGrad = ctx.createLinearGradient(650, 392, 996, 444);
        pillGrad.addColorStop(0, "#f59e0b");
        pillGrad.addColorStop(0.5, "#fde047");
        pillGrad.addColorStop(1, "#f59e0b");
        roundRectPath(ctx, 650, 392, 346, 52, 12);
        ctx.fillStyle = pillGrad;
        ctx.fill();
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = "#0f172a";
        drawFitText(
          ctx,
          `Dream Car : ${data.dreamCar?.trim() || "Dream Car"}`,
          823,
          408,
          324,
          14,
          10,
          "center",
          "800"
        );
        drawFitText(
          ctx,
          `Dream House : ${data.dreamHouse?.trim() || "Luxury Home"}`,
          823,
          429,
          324,
          14,
          10,
          "center",
          "800"
        );
        ctx.restore();

        // Subtle golden horizontal flare divider above 3-column row
        const flare = ctx.createLinearGradient(60, 450, 964, 450);
        flare.addColorStop(0, "rgba(251, 191, 36, 0)");
        flare.addColorStop(0.5, "rgba(254, 240, 138, 0.7)");
        flare.addColorStop(1, "rgba(251, 191, 36, 0)");
        ctx.fillStyle = flare;
        ctx.fillRect(60, 449, 904, 2);

        // 7. 3-Column Row: Places to Visit (with scenic thumbnail) | My Biggest Fear | My Learning Plan
        const rowY = 456;
        const rowH = 104;

        const drawColHeader = (hx: number, hy: number, hw: number, text: string) => {
          const hGrad = ctx.createLinearGradient(hx, hy, hx + hw, hy);
          hGrad.addColorStop(0, "#d97706");
          hGrad.addColorStop(0.5, "#fde047");
          hGrad.addColorStop(1, "#d97706");
          roundRectPath(ctx, hx, hy, hw, 30, 10);
          ctx.fillStyle = hGrad;
          ctx.fill();
          ctx.fillStyle = "#0f172a";
          drawFitText(ctx, text, hx + hw / 2, hy + 15, hw - 16, 13, 10, "center", "800");
        };

        // Col 1: Places to Visit with scenic travel thumbnail
        drawGoldCard(ctx, 24, rowY, 314, rowH, 12, "#ffffff");
        ctx.save();
        drawColHeader(25, rowY + 1, 312, "📍 Places to Visit");
        drawTravelThumbnail(ctx, 30, rowY + 35, 96, 63);
        ctx.fillStyle = "#0f172a";
        drawWrappedText(
          ctx,
          data.placesToVisit?.trim() || "Dream Destinations",
          230,
          rowY + 67,
          190,
          18,
          14
        );
        ctx.restore();

        // Col 2: My Biggest Fear
        drawGoldCard(ctx, 355, rowY, 314, rowH, 12, "#ffffff");
        ctx.save();
        drawColHeader(356, rowY + 1, 312, "⚠️ My Biggest Fear");
        ctx.fillStyle = "#0f172a";
        drawWrappedText(ctx, data.biggestFear, 512, rowY + 66, 285, 18, 14);
        ctx.restore();

        // Col 3: My Learning Plan
        drawGoldCard(ctx, 686, rowY, 314, rowH, 12, "#ffffff");
        ctx.save();
        drawColHeader(687, rowY + 1, 312, "🎓 My Learning Plan");
        ctx.fillStyle = "#0f172a";
        ctx.textAlign = "left";
        ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText("✅  Technical Analysis", 740, rowY + 48);
        ctx.fillText("✅  Risk Management", 740, rowY + 68);
        ctx.fillText("✅  Trading Psychology & Consistency", 740, rowY + 88);
        ctx.restore();

        // 8. Bottom Row: Tagline | My Promise to Myself | Brand
        ctx.save();
        ctx.fillStyle = "#fde047";
        ctx.textAlign = "center";
        ctx.font = 'italic 700 16px Georgia, serif';
        ctx.fillText("Dream big...", 112, 594);
        ctx.fillText("Stay Consistent...", 112, 616);
        ctx.restore();

        drawGoldCard(ctx, 218, 572, 560, 68, 12, "rgba(9, 13, 24, 0.94)");
        ctx.save();
        ctx.fillStyle = "#fde047";
        drawFitText(ctx, "🤝  My Promise to Myself", 498, 590, 520, 14, 11, "center", "800");
        ctx.fillStyle = "#ffffff";
        drawWrappedText(
          ctx,
          data.selfPromise || "I will learn, follow discipline, manage risk and achieve my dreams.",
          498,
          618,
          520,
          16,
          13,
          true
        );
        ctx.restore();

        ctx.save();
        ctx.fillStyle = "#ef4444";
        roundRectPath(ctx, 876, 582, 32, 22, 6);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(889, 588);
        ctx.lineTo(889, 598);
        ctx.lineTo(898, 593);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#f8fafc";
        drawFitText(ctx, "Rahul Trade Warrior Academy", 892, 618, 215, 13, 10, "center", "700");
        ctx.restore();

        // 9. Footer Disclaimer
        ctx.save();
        roundRectPath(ctx, 112, 650, 800, 22, 6);
        ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
        ctx.fill();
        ctx.strokeStyle = "rgba(251, 191, 36, 0.45)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = "#fde047";
        drawFitText(
          ctx,
          "Note: Trading mein profit ya financial freedom ki koi guarantee nahi hai. Risk Management hi safalta ki kunji hai.",
          512,
          661,
          780,
          11,
          9,
          "center",
          "600"
        );
        ctx.restore();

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
          text: "Check out my Financial Freedom Dream Card! Create yours:",
          url: window.location.href,
        });
        return;
      }
    } catch {
      // Fall back to download + WhatsApp share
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
