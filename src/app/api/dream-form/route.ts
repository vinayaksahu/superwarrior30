import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { resolveCurrentEnvironment } from "@/lib/env-context";

const dreamFormSchema = z.object({
  fullName: z.string().trim().min(1, "कृपया अपना पूरा नाम दर्ज करें।").max(200),
  email: z.string().trim().email("कृपया सही Email ID दर्ज करें।").max(200),
  contactNumber: z.string().trim().min(7, "कृपया सही Contact Number दर्ज करें।").max(30),
  age: z.string().trim().min(1, "कृपया अपनी उम्र दर्ज करें।").max(50),
  occupation: z.string().trim().min(1, "कृपया एक विकल्प चुनें।").max(100),
  biggestDream: z.string().trim().min(1, "कृपया अपना सबसे बड़ा सपना लिखें।").max(500),
  targetWealth: z.string().trim().min(1, "कृपया एक विकल्प चुनें।").max(100),
  monthlyIncomeGoal: z.string().trim().min(1, "कृपया एक विकल्प चुनें।").max(100),
  financialFreedomYears: z.string().trim().min(1, "कृपया अपना उत्तर दर्ज करें।").max(100),
  retirementAge: z.string().trim().min(1, "कृपया अपनी रिटायरमेंट उम्र दर्ज करें।").max(100),
  biggestFear: z.string().trim().min(1, "कृपया एक विकल्प चुनें।").max(200),
  followRiskManagement: z.string().trim().min(1, "कृपया एक विकल्प चुनें।").max(100),
  dailyPracticeTime: z.string().trim().min(1, "कृपया एक विकल्प चुनें।").max(100),
  selfPromise: z.string().trim().min(1, "कृपया एक वादा चुनें।").max(2000),
  dreamCar: z.string().trim().max(200).optional().default(""),
  dreamHouse: z.string().trim().max(200).optional().default(""),
  placesToVisit: z.string().trim().max(200).optional().default(""),
  lifeAfterFreedom: z.string().trim().max(300).optional().default(""),
});

let tableEnsured = false;

async function ensureDreamFormTable() {
  if (tableEnsured) return;
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "dream_form_submissions" (
      "id" TEXT PRIMARY KEY,
      "fullName" TEXT NOT NULL,
      "email" TEXT NOT NULL DEFAULT '',
      "contactNumber" TEXT NOT NULL DEFAULT '',
      "age" TEXT NOT NULL,
      "occupation" TEXT NOT NULL,
      "biggestDream" TEXT NOT NULL,
      "targetWealth" TEXT NOT NULL,
      "monthlyIncomeGoal" TEXT NOT NULL,
      "financialFreedomYears" TEXT NOT NULL,
      "retirementAge" TEXT NOT NULL,
      "biggestFear" TEXT NOT NULL,
      "followRiskManagement" TEXT NOT NULL,
      "dailyPracticeTime" TEXT NOT NULL,
      "selfPromise" TEXT NOT NULL,
      "dreamCar" TEXT NOT NULL DEFAULT '',
      "dreamHouse" TEXT NOT NULL DEFAULT '',
      "placesToVisit" TEXT NOT NULL DEFAULT '',
      "lifeAfterFreedom" TEXT NOT NULL DEFAULT '',
      "isTestData" BOOLEAN NOT NULL DEFAULT false,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await prisma.$executeRawUnsafe(`
    ALTER TABLE "dream_form_submissions"
      ADD COLUMN IF NOT EXISTS "email" TEXT NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS "contactNumber" TEXT NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS "dreamCar" TEXT NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS "dreamHouse" TEXT NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS "placesToVisit" TEXT NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS "lifeAfterFreedom" TEXT NOT NULL DEFAULT '';
  `);
  tableEnsured = true;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = dreamFormSchema.safeParse(body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || "कृपया सभी अनिवार्य प्रश्न भरें।";
      return NextResponse.json({ success: false, error: firstError }, { status: 400 });
    }

    await ensureDreamFormTable();
    const env = await resolveCurrentEnvironment();

    const created = await prisma.dreamFormSubmission.create({
      data: {
        ...parsed.data,
        isTestData: env === "TEST",
      },
    });

    return NextResponse.json({ success: true, id: created.id }, { status: 201 });
  } catch (err) {
    console.error("POST /api/dream-form error:", err);
    return NextResponse.json(
      { success: false, error: "सबमिट करने में समस्या हुई। कृपया पुनः प्रयास करें।" },
      { status: 500 }
    );
  }
}
