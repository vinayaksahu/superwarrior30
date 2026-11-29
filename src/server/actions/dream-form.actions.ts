"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/server/dal/auth";
import { ensureDatabaseSchemaSync } from "@/lib/db-sync";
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
  selfPromise: z.string().trim().min(1, "कृपया अपना वादा लिखें।").max(2000),
  dreamCar: z.string().trim().max(200).optional().default(""),
  dreamHouse: z.string().trim().max(200).optional().default(""),
  placesToVisit: z.string().trim().max(200).optional().default(""),
  lifeAfterFreedom: z.string().trim().max(300).optional().default(""),
});

export type DreamFormInput = z.infer<typeof dreamFormSchema>;

export async function submitDreamFormAction(input: DreamFormInput) {
  const parsed = dreamFormSchema.safeParse(input);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message || "कृपया सभी अनिवार्य प्रश्न भरें।";
    return { success: false as const, error: firstError };
  }

  try {
    await ensureDatabaseSchemaSync();
    const env = await resolveCurrentEnvironment();

    const created = await prisma.dreamFormSubmission.create({
      data: {
        ...parsed.data,
        isTestData: env === "TEST",
      },
    });

    revalidatePath("/admin/dream-form");
    return { success: true as const, id: created.id };
  } catch (err) {
    console.error("submitDreamFormAction error:", err);
    return {
      success: false as const,
      error: "सबमिट करने में समस्या हुई। कृपया पुनः प्रयास करें।",
    };
  }
}

export async function getAdminDreamSubmissionsAction() {
  await requireAdmin();
  await ensureDatabaseSchemaSync();

  const submissions = await prisma.dreamFormSubmission.findMany({
    orderBy: { createdAt: "desc" },
  });

  return submissions;
}

export async function deleteDreamSubmissionAction(id: string) {
  await requireAdmin();
  await ensureDatabaseSchemaSync();

  try {
    await prisma.dreamFormSubmission.delete({
      where: { id },
    });
    revalidatePath("/admin/dream-form");
    return { success: true as const };
  } catch (err) {
    console.error("deleteDreamSubmissionAction error:", err);
    return { success: false as const, error: "Failed to delete submission" };
  }
}
