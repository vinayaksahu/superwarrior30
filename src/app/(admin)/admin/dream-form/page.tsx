import type { Metadata } from "next";
import { getAdminDreamSubmissionsAction } from "@/server/actions/dream-form.actions";
import { DreamFormAdminClient } from "@/components/admin/dream-form-admin-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Dream Form Submissions | Rahul Trade Warrior Academy Admin",
};

export default async function AdminDreamFormPage() {
  const submissions = await getAdminDreamSubmissionsAction();

  const serialized = submissions.map((s) => ({
    id: s.id,
    fullName: s.fullName,
    email: s.email,
    contactNumber: s.contactNumber,
    age: s.age,
    occupation: s.occupation,
    biggestDream: s.biggestDream,
    targetWealth: s.targetWealth,
    monthlyIncomeGoal: s.monthlyIncomeGoal,
    financialFreedomYears: s.financialFreedomYears,
    retirementAge: s.retirementAge,
    biggestFear: s.biggestFear,
    followRiskManagement: s.followRiskManagement,
    dailyPracticeTime: s.dailyPracticeTime,
    selfPromise: s.selfPromise,
    dreamCar: s.dreamCar,
    dreamHouse: s.dreamHouse,
    placesToVisit: s.placesToVisit,
    lifeAfterFreedom: s.lifeAfterFreedom,
    createdAt: s.createdAt.toISOString(),
  }));

  return <DreamFormAdminClient initialSubmissions={serialized} />;
}
