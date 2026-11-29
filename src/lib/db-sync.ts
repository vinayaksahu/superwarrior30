import { prisma } from "@/lib/prisma";
import { resolveCurrentEnvironment } from "@/lib/env-context";

const globalForSync = globalThis as unknown as {
  syncedEnvironments: Set<string> | undefined;
  syncPromises: Map<string, Promise<void>> | undefined;
};

const syncedEnvironments =
  globalForSync.syncedEnvironments ?? (globalForSync.syncedEnvironments = new Set<string>());
const syncPromises =
  globalForSync.syncPromises ?? (globalForSync.syncPromises = new Map<string, Promise<void>>());

export async function ensureDatabaseSchemaSync(force = false): Promise<void> {
  // When SKIP_DB_SYNC=true is set in Vercel/production, bypass heavy DDL sync to save CPU & invocations
  if (process.env.SKIP_DB_SYNC === "true" && !force) return;

  const currentEnv = await resolveCurrentEnvironment();
  if (syncedEnvironments.has(currentEnv) && !force) return;

  if (syncPromises.has(currentEnv) && !force) {
    return syncPromises.get(currentEnv);
  }

  const runSync = async () => {
    try {

  // 1. Ensure prerequisite ENUM types and base tables exist first before altering tables
  try {
    await prisma.$executeRawUnsafe(`
      DO $$ BEGIN
        CREATE TYPE "TestimonialStatus" AS ENUM ('DRAFT', 'PENDING', 'APPROVED', 'REJECTED');
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;

      DO $$ BEGIN
        CREATE TYPE "PaymentMethodType" AS ENUM ('UPI', 'BANK', 'CRYPTO', 'GATEWAY');
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;

      CREATE TABLE IF NOT EXISTS "testimonials" (
        "id" TEXT PRIMARY KEY,
        "userId" TEXT,
        "studentName" TEXT NOT NULL,
        "content" TEXT NOT NULL,
        "photoUrl" TEXT,
        "videoUrl" TEXT,
        "rating" INTEGER NOT NULL DEFAULT 5,
        "status" "TestimonialStatus" NOT NULL DEFAULT 'PENDING',
        "isApproved" BOOLEAN NOT NULL DEFAULT false,
        "isVisible" BOOLEAN NOT NULL DEFAULT true,
        "isFeatured" BOOLEAN NOT NULL DEFAULT false,
        "displayOrder" INTEGER NOT NULL DEFAULT 0,
        "tradingPlatform" TEXT,
        "accountType" TEXT,
        "tradingResult" TEXT,
        "experienceDuration" TEXT,
        "consentGiven" BOOLEAN NOT NULL DEFAULT false,
        "rejectionReason" TEXT,
        "reviewedAt" TIMESTAMP(3),
        "reviewedById" TEXT,
        "approvedAt" TIMESTAMP(3),
        "courseId" TEXT,
        "isTestData" BOOLEAN NOT NULL DEFAULT false,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS "testimonial_media" (
        "id" TEXT PRIMARY KEY,
        "testimonialId" TEXT NOT NULL,
        "url" TEXT NOT NULL,
        "type" TEXT NOT NULL DEFAULT 'SCREENSHOT',
        "caption" TEXT,
        "sortOrder" INTEGER NOT NULL DEFAULT 0,
        "isTestData" BOOLEAN NOT NULL DEFAULT false,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS "psychology_logs" (
        "id" TEXT PRIMARY KEY,
        "userId" TEXT NOT NULL,
        "date" TEXT NOT NULL,
        "time" TEXT NOT NULL,
        "mood" TEXT NOT NULL,
        "confidence" INTEGER NOT NULL DEFAULT 7,
        "stress" INTEGER NOT NULL DEFAULT 3,
        "discipline" INTEGER NOT NULL DEFAULT 8,
        "notes" TEXT,
        "checklist" JSONB,
        "checklistScore" INTEGER NOT NULL DEFAULT 0,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS "psychology_logs_userId_idx" ON "psychology_logs"("userId");
      CREATE INDEX IF NOT EXISTS "psychology_logs_createdAt_idx" ON "psychology_logs"("createdAt" DESC);

      CREATE TABLE IF NOT EXISTS "trade_journals" (
        "id" TEXT PRIMARY KEY,
        "userId" TEXT NOT NULL,
        "instrument" TEXT NOT NULL,
        "market" TEXT NOT NULL DEFAULT 'FOREX',
        "direction" TEXT NOT NULL,
        "entryPrice" DOUBLE PRECISION NOT NULL,
        "exitPrice" DOUBLE PRECISION,
        "stopLoss" DOUBLE PRECISION NOT NULL,
        "takeProfit" DOUBLE PRECISION NOT NULL,
        "lotSize" DOUBLE PRECISION,
        "riskAmount" DOUBLE PRECISION,
        "pnl" DOUBLE PRECISION,
        "status" TEXT NOT NULL DEFAULT 'OPEN',
        "outcome" TEXT NOT NULL DEFAULT 'PENDING',
        "riskRewardRatio" TEXT,
        "setupReason" TEXT,
        "emotions" TEXT,
        "mistakes" TEXT,
        "notes" TEXT,
        "screenshotUrl" TEXT,
        "mentorFeedback" TEXT,
        "reviewedById" TEXT,
        "reviewedAt" TIMESTAMP(3),
        "tradedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS "trade_journals_userId_idx" ON "trade_journals"("userId");
      CREATE INDEX IF NOT EXISTS "trade_journals_tradedAt_idx" ON "trade_journals"("tradedAt");
    `);
  } catch {
    // ignore
  }

  const alterStatements = [
    // users columns
    `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "username" TEXT;`,
    `CREATE UNIQUE INDEX IF NOT EXISTS "users_username_key" ON "users"("username");`,

    // orders columns
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "idempotencyKey" TEXT;`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "paymentProvider" TEXT;`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "paymentId" TEXT;`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "manualPaymentRef" TEXT;`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "manualPaymentProof" JSONB;`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "approvedAt" TIMESTAMP(3);`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "approvedBy" TEXT;`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "paidAt" TIMESTAMP(3);`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "cancelledAt" TIMESTAMP(3);`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "refundedAt" TIMESTAMP(3);`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "metadata" JSONB;`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "discountAmount" DECIMAL(12,2) DEFAULT 0.00;`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "taxAmount" DECIMAL(12,2) DEFAULT 0.00;`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "gatewayOrderId" TEXT;`,
    `CREATE INDEX IF NOT EXISTS "orders_gatewayOrderId_idx" ON "orders"("gatewayOrderId");`,

    // courses columns
    `ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "deletedAt" TIMESTAMP(3);`,
    `ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "deletedById" TEXT;`,
    `CREATE INDEX IF NOT EXISTS "courses_deletedAt_idx" ON "courses"("deletedAt");`,

    // course_enrollments columns
    `ALTER TABLE "course_enrollments" ADD COLUMN IF NOT EXISTS "expiresAt" TIMESTAMP(3);`,
    `ALTER TABLE "course_enrollments" ADD COLUMN IF NOT EXISTS "progressPercent" INTEGER DEFAULT 0;`,
    `ALTER TABLE "course_enrollments" ADD COLUMN IF NOT EXISTS "progressPercentage" DECIMAL(5,2) DEFAULT 0.00;`,
    `ALTER TABLE "course_enrollments" ADD COLUMN IF NOT EXISTS "completedAt" TIMESTAMP(3);`,
    `ALTER TABLE "course_enrollments" ADD COLUMN IF NOT EXISTS "lastAccessedAt" TIMESTAMP(3);`,
    `ALTER TABLE "course_enrollments" ADD COLUMN IF NOT EXISTS "certificateIssued" BOOLEAN DEFAULT false;`,
    `ALTER TABLE "course_enrollments" ADD COLUMN IF NOT EXISTS "certificateId" TEXT;`,

    // lesson_progress columns
    `ALTER TABLE "lesson_progress" ADD COLUMN IF NOT EXISTS "watchTimeSeconds" INTEGER DEFAULT 0;`,
    `ALTER TABLE "lesson_progress" ADD COLUMN IF NOT EXISTS "lastPositionSeconds" INTEGER DEFAULT 0;`,
    `ALTER TABLE "lesson_progress" ADD COLUMN IF NOT EXISTS "completedAt" TIMESTAMP(3);`,
    `ALTER TABLE "lesson_progress" ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP;`,

    // order_items columns
    `ALTER TABLE "order_items" ADD COLUMN IF NOT EXISTS "courseId" TEXT;`,
    `ALTER TABLE "order_items" ADD COLUMN IF NOT EXISTS "itemTitle" TEXT;`,
    `ALTER TABLE "order_items" ADD COLUMN IF NOT EXISTS "unitPrice" DECIMAL(12,2);`,
    `ALTER TABLE "order_items" ADD COLUMN IF NOT EXISTS "quantity" INTEGER DEFAULT 1;`,
    `ALTER TABLE "order_items" ADD COLUMN IF NOT EXISTS "totalPrice" DECIMAL(12,2);`,

    // referral_commission_records columns
    `ALTER TABLE "referral_commission_records" ADD COLUMN IF NOT EXISTS "availableAt" TIMESTAMP(3);`,
    `ALTER TABLE "referral_commission_records" ADD COLUMN IF NOT EXISTS "clearedAt" TIMESTAMP(3);`,
    `ALTER TABLE "referral_commission_records" ADD COLUMN IF NOT EXISTS "clearedById" TEXT;`,
    `ALTER TABLE "referral_commission_records" ADD COLUMN IF NOT EXISTS "clearedReason" TEXT;`,
    `CREATE INDEX IF NOT EXISTS "referral_commission_records_status_availableAt_idx" ON "referral_commission_records"("status", "availableAt");`,

    // referral_levels columns
    `ALTER TABLE "referral_levels" ADD COLUMN IF NOT EXISTS "requiresDirectReferralQualification" BOOLEAN DEFAULT false;`,
    `ALTER TABLE "referral_levels" ADD COLUMN IF NOT EXISTS "directReferralsRequired" INTEGER DEFAULT 0;`,
    `ALTER TABLE "referral_levels" ADD COLUMN IF NOT EXISTS "commissionType" TEXT DEFAULT 'PERCENTAGE';`,
    `ALTER TABLE "referral_levels" ADD COLUMN IF NOT EXISTS "commissionValue" DECIMAL(10,2) DEFAULT 0;`,
    `UPDATE "referral_levels" SET "commissionValue" = ROUND("commissionRate" * 100, 2) WHERE ("commissionValue" IS NULL OR "commissionValue" = 0) AND "commissionRate" > 0;`,

    // users columns
    `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "role" TEXT DEFAULT 'STUDENT';`,
    `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "adminRole" TEXT;`,
    `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "customPermissions" JSONB DEFAULT '[]'::jsonb;`,
    `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "kycStatus" TEXT DEFAULT 'NOT_SUBMITTED';`,
    `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "referralCode" TEXT;`,
    `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "referredById" TEXT;`,

    // isTestData columns across all business models
    `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "isTestData" BOOLEAN DEFAULT true;`,
    `ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "isTestData" BOOLEAN DEFAULT true;`,
    `ALTER TABLE "order_items" ADD COLUMN IF NOT EXISTS "isTestData" BOOLEAN DEFAULT true;`,
    `ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "isTestData" BOOLEAN DEFAULT true;`,
    `ALTER TABLE "course_enrollments" ADD COLUMN IF NOT EXISTS "isTestData" BOOLEAN DEFAULT true;`,
    `ALTER TABLE "lesson_progress" ADD COLUMN IF NOT EXISTS "isTestData" BOOLEAN DEFAULT true;`,
    `ALTER TABLE "coupons" ADD COLUMN IF NOT EXISTS "isTestData" BOOLEAN DEFAULT true;`,
    `ALTER TABLE "coupons" ADD COLUMN IF NOT EXISTS "showInCheckout" BOOLEAN DEFAULT true;`,
    `ALTER TABLE "referral_commission_records" ADD COLUMN IF NOT EXISTS "isTestData" BOOLEAN DEFAULT true;`,
    `ALTER TABLE "wallet_transactions" ADD COLUMN IF NOT EXISTS "isTestData" BOOLEAN DEFAULT true;`,
    `ALTER TABLE "withdrawals" ADD COLUMN IF NOT EXISTS "isTestData" BOOLEAN DEFAULT true;`,
    `ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "isTestData" BOOLEAN DEFAULT true;`,

    // testimonials columns
    `ALTER TABLE "testimonials" ADD COLUMN IF NOT EXISTS "isTestData" BOOLEAN DEFAULT false;`,
    `ALTER TABLE "testimonials" ADD COLUMN IF NOT EXISTS "userId" TEXT;`,
    `ALTER TABLE "testimonials" ADD COLUMN IF NOT EXISTS "status" "TestimonialStatus" DEFAULT 'PENDING';`,
    `ALTER TABLE "testimonials" ADD COLUMN IF NOT EXISTS "isFeatured" BOOLEAN DEFAULT false;`,
    `ALTER TABLE "testimonials" ADD COLUMN IF NOT EXISTS "showOnHome" BOOLEAN DEFAULT true;`,
    `ALTER TABLE "testimonials" ADD COLUMN IF NOT EXISTS "showOnLanding" BOOLEAN DEFAULT true;`,
    `ALTER TABLE "testimonials" ADD COLUMN IF NOT EXISTS "displayOrder" INTEGER DEFAULT 0;`,
    `ALTER TABLE "testimonials" ADD COLUMN IF NOT EXISTS "tradingPlatform" TEXT;`,
    `ALTER TABLE "testimonials" ADD COLUMN IF NOT EXISTS "accountType" TEXT;`,
    `ALTER TABLE "testimonials" ADD COLUMN IF NOT EXISTS "tradingResult" TEXT;`,
    `ALTER TABLE "testimonials" ADD COLUMN IF NOT EXISTS "experienceDuration" TEXT;`,
    `ALTER TABLE "testimonials" ADD COLUMN IF NOT EXISTS "consentGiven" BOOLEAN DEFAULT false;`,
    `ALTER TABLE "testimonials" ADD COLUMN IF NOT EXISTS "rejectionReason" TEXT;`,
    `ALTER TABLE "testimonials" ADD COLUMN IF NOT EXISTS "reviewedAt" TIMESTAMP(3);`,
    `ALTER TABLE "testimonials" ADD COLUMN IF NOT EXISTS "reviewedById" TEXT;`,
    `ALTER TABLE "testimonials" ADD COLUMN IF NOT EXISTS "approvedAt" TIMESTAMP(3);`,
    `ALTER TABLE "testimonial_media" ADD COLUMN IF NOT EXISTS "isTestData" BOOLEAN DEFAULT false;`,
    `ALTER TABLE "live_sessions" ADD COLUMN IF NOT EXISTS "isTestData" BOOLEAN DEFAULT true;`,
    `ALTER TABLE "broker_offer_claims" ADD COLUMN IF NOT EXISTS "isTestData" BOOLEAN DEFAULT true;`,
    `ALTER TABLE "referral_relationships" ADD COLUMN IF NOT EXISTS "isTestData" BOOLEAN DEFAULT true;`,
    `ALTER TABLE "referral_closures" ADD COLUMN IF NOT EXISTS "isTestData" BOOLEAN DEFAULT true;`,
    `ALTER TABLE "wallets" ADD COLUMN IF NOT EXISTS "isTestData" BOOLEAN DEFAULT true;`,
    `ALTER TABLE "audit_logs" ADD COLUMN IF NOT EXISTS "isTestData" BOOLEAN DEFAULT true;`,
    `ALTER TABLE "system_payment_methods" ADD COLUMN IF NOT EXISTS "isTestData" BOOLEAN DEFAULT true;`,
    `ALTER TABLE "funnel_events" ADD COLUMN IF NOT EXISTS "isTestData" BOOLEAN DEFAULT true;`,

    // Ensure clean separation between LIVE PRODUCTION and TEST data
    // 1. Root Super Admin & staff accounts must be LIVE
    `UPDATE "users" SET "isTestData" = false WHERE "role" IN ('ADMIN', 'SUPER_ADMIN') OR "email" IN ('vinayaksahu3@gmail.com', 'admin@superwarrior30.com');`,
    `UPDATE "wallets" SET "isTestData" = false WHERE "userId" IN (SELECT "id" FROM "users" WHERE "role" IN ('ADMIN', 'SUPER_ADMIN') OR "email" IN ('vinayaksahu3@gmail.com', 'admin@superwarrior30.com'));`,

    // 2. Mark ONLY synthetic mock test accounts as isTestData = true (do NOT corrupt real students)
    `UPDATE "users" SET "isTestData" = true WHERE "email" LIKE '%@sw30.test';`,
    `UPDATE "orders" SET "isTestData" = true WHERE "userId" IN (SELECT "id" FROM "users" WHERE "email" LIKE '%@sw30.test');`,
    `UPDATE "order_items" SET "isTestData" = true WHERE "orderId" IN (SELECT "id" FROM "orders" WHERE "isTestData" = true);`,
    `UPDATE "course_enrollments" SET "isTestData" = true WHERE "userId" IN (SELECT "id" FROM "users" WHERE "email" LIKE '%@sw30.test');`,
    `UPDATE "wallets" SET "isTestData" = true WHERE "userId" IN (SELECT "id" FROM "users" WHERE "email" LIKE '%@sw30.test');`,
    `UPDATE "wallet_transactions" SET "isTestData" = true WHERE "userId" IN (SELECT "id" FROM "users" WHERE "email" LIKE '%@sw30.test');`,
    `UPDATE "referral_commission_records" SET "isTestData" = true WHERE "recipientId" IN (SELECT "id" FROM "users" WHERE "email" LIKE '%@sw30.test') OR "buyerId" IN (SELECT "id" FROM "users" WHERE "email" LIKE '%@sw30.test');`,
    `UPDATE "referral_relationships" SET "isTestData" = true WHERE "isTestData" IS NULL OR "referrerId" IN (SELECT "id" FROM "users" WHERE "email" LIKE '%@sw30.test') OR "referredId" IN (SELECT "id" FROM "users" WHERE "email" LIKE '%@sw30.test');`,
    `UPDATE "referral_closures" SET "isTestData" = true WHERE "isTestData" IS NULL OR "leadId" IN (SELECT "id" FROM "leads" WHERE "isTestData" = true);`,
    `UPDATE "broker_offer_claims" SET "isTestData" = true WHERE "userId" IN (SELECT "id" FROM "users" WHERE "email" LIKE '%@sw30.test');`,
    `UPDATE "leads" SET "isTestData" = true WHERE "isTestData" IS NULL;`,
    `UPDATE "withdrawals" SET "isTestData" = true WHERE "userId" IN (SELECT "id" FROM "users" WHERE "email" LIKE '%@sw30.test');`,
    `UPDATE "testimonials" SET "isTestData" = true WHERE "userId" IN (SELECT "id" FROM "users" WHERE "email" LIKE '%@sw30.test');`,

    // 3. Ensure approved testimonials in production are always isTestData = false
    `UPDATE "testimonials" SET "isTestData" = false WHERE "status" = 'APPROVED' AND "isApproved" = true AND "userId" NOT IN (SELECT "id" FROM "users" WHERE "email" LIKE '%@sw30.test');`,
    `UPDATE "testimonial_media" SET "isTestData" = false WHERE "testimonialId" IN (SELECT "id" FROM "testimonials" WHERE "isTestData" = false);`,

    // 4. Shared catalog & platform configuration assets (accessible in both LIVE & TEST modes)
    `UPDATE "courses" SET "isTestData" = false WHERE "deletedAt" IS NULL;`,
    `ALTER TABLE "courses" ALTER COLUMN "isTestData" SET DEFAULT false;`,
    `UPDATE "coupons" SET "isTestData" = false;`,
    `ALTER TABLE "coupons" ALTER COLUMN "isTestData" SET DEFAULT false;`,
    `UPDATE "system_payment_methods" SET "isTestData" = false;`,
    `ALTER TABLE "system_payment_methods" ALTER COLUMN "isTestData" SET DEFAULT false;`,
    `ALTER TABLE "orders" ALTER COLUMN "isTestData" SET DEFAULT false;`,
    `ALTER TABLE "order_items" ALTER COLUMN "isTestData" SET DEFAULT false;`,
    `ALTER TABLE "course_enrollments" ALTER COLUMN "isTestData" SET DEFAULT false;`,
    `ALTER TABLE "users" ALTER COLUMN "isTestData" SET DEFAULT false;`,
    `ALTER TABLE "testimonials" ALTER COLUMN "isTestData" SET DEFAULT false;`,
    `ALTER TABLE "testimonial_media" ALTER COLUMN "isTestData" SET DEFAULT false;`,

    // targeted super admin email update
    `UPDATE "users" SET "email" = 'vinayaksahu3@gmail.com' WHERE "email" = 'admin@superwarrior30.com' AND "role" = 'SUPER_ADMIN';`,

    // AUTO-ENROLL ADMINS: Ensure ADMIN and SUPER_ADMIN users have active enrollments for published courses
    `INSERT INTO "course_enrollments" ("id", "userId", "courseId", "orderId", "status", "progressPercentage", "isTestData", "enrolledAt")
     SELECT 
       'cm_adm_' || md5(u."id" || '_' || c."id"),
       u."id",
       c."id",
       NULL,
       'ACTIVE'::"EnrollmentStatus",
       0.00,
       false,
       NOW()
     FROM "users" u
     CROSS JOIN "courses" c
     WHERE u."role" IN ('ADMIN', 'SUPER_ADMIN')
       AND c."deletedAt" IS NULL
       AND NOT EXISTS (
         SELECT 1 FROM "course_enrollments" ce
         WHERE ce."userId" = u."id" AND ce."courseId" = c."id"
       );`,
  ];

  for (const sql of alterStatements) {
    try {
      await prisma.$executeRawUnsafe(sql);
    } catch {
      // Ignore if already exists
    }
  }

  // Enums & Tables
  try {
    await prisma.$executeRawUnsafe(`
      DO $$ BEGIN
        CREATE TYPE "PaymentMethodType" AS ENUM ('UPI', 'BANK', 'CRYPTO', 'GATEWAY');
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;
    `);
  } catch {
    // ignore
  }

  try {
    await prisma.$executeRawUnsafe(`
      ALTER TYPE "PaymentMethodType" ADD VALUE IF NOT EXISTS 'GATEWAY';
    `);
  } catch {
    // ignore
  }

  try {
    await prisma.$executeRawUnsafe(`
      DO $$ BEGIN
        CREATE TYPE "ProgressStatus" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED');
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;
    `);
  } catch {
    // ignore
  }

  try {
    await prisma.$executeRawUnsafe(`
      DO $$ BEGIN
        ALTER TABLE "lesson_progress" ALTER COLUMN "status" DROP DEFAULT;
        ALTER TABLE "lesson_progress" ALTER COLUMN "status" TYPE "ProgressStatus" USING ("status"::text::"ProgressStatus");
        ALTER TABLE "lesson_progress" ALTER COLUMN "status" SET DEFAULT 'NOT_STARTED'::"ProgressStatus";
      EXCEPTION WHEN others THEN null;
      END $$;
    `);
  } catch {
    // ignore
  }

  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "system_payment_methods" (
        "id" TEXT PRIMARY KEY,
        "type" "PaymentMethodType" NOT NULL,
        "title" TEXT NOT NULL,
        "details" JSONB NOT NULL,
        "instructions" TEXT,
        "isActive" BOOLEAN NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);
  } catch {
    // ignore
  }

  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "lesson_progress" (
        "id" TEXT PRIMARY KEY,
        "userId" TEXT NOT NULL,
        "lessonId" TEXT NOT NULL,
        "status" "ProgressStatus" NOT NULL DEFAULT 'NOT_STARTED',
        "watchTimeSeconds" INTEGER NOT NULL DEFAULT 0,
        "lastPositionSeconds" INTEGER NOT NULL DEFAULT 0,
        "completedAt" TIMESTAMP(3),
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "lesson_progress_userId_lessonId_key" UNIQUE ("userId", "lessonId")
      );
    `);
  } catch {
    // ignore
  }

  // user_devices table for Session & Device Limit Security
  try {
    await prisma.$executeRawUnsafe(`
      ALTER TYPE "UserStatus" ADD VALUE IF NOT EXISTS 'BLOCKED';
    `);
  } catch {
    // ignore
  }

  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "user_devices" (
        "id" TEXT PRIMARY KEY,
        "userId" TEXT NOT NULL,
        "deviceTokenHash" TEXT NOT NULL,
        "deviceName" TEXT,
        "browser" TEXT,
        "operatingSystem" TEXT,
        "userAgent" TEXT,
        "lastIpAddress" TEXT,
        "firstSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "lastLoginAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "isActive" BOOLEAN NOT NULL DEFAULT true,
        "revokedAt" TIMESTAMP(3),
        "revokedBy" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "user_devices_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT "user_devices_userId_deviceTokenHash_key" UNIQUE ("userId", "deviceTokenHash")
      );
    `);
  } catch {
    // ignore
  }

  try {
    await prisma.$executeRawUnsafe(`
      ALTER TYPE "CommissionStatus" ADD VALUE IF NOT EXISTS 'REVERSED';
    `);
  } catch {
    // ignore
  }

  try {
    // Backfill holding period for any existing pending commissions
    await prisma.$executeRawUnsafe(`
      UPDATE "referral_commission_records"
      SET "availableAt" = "createdAt" + INTERVAL '7 days'
      WHERE "availableAt" IS NULL AND "status" = 'PENDING';
    `);
  } catch {
    // ignore
  }

  try {
    // Backfill cleared timestamps for any existing available commissions
    await prisma.$executeRawUnsafe(`
      UPDATE "referral_commission_records"
      SET "availableAt" = "createdAt", "clearedAt" = "updatedAt"
      WHERE "availableAt" IS NULL AND "status" = 'AVAILABLE';
    `);
  } catch {
    // ignore
  }

  try {
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "user_devices_userId_idx" ON "user_devices"("userId");
      CREATE INDEX IF NOT EXISTS "user_devices_deviceTokenHash_idx" ON "user_devices"("deviceTokenHash");
      CREATE INDEX IF NOT EXISTS "user_devices_userId_isActive_idx" ON "user_devices"("userId", "isActive");
    `);
  } catch {
    // ignore
  }

  // LeadStage enum and Funnel Tables
  try {
    await prisma.$executeRawUnsafe(`
      DO $$ BEGIN
        CREATE TYPE "LeadStage" AS ENUM ('NEW_LEAD', 'QUIZ_COMPLETED', 'COURSE_VIEWED', 'CHECKOUT_STARTED', 'PURCHASED');
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;
    `);
  } catch {
    // ignore
  }

  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "leads" (
        "id" TEXT PRIMARY KEY,
        "name" TEXT,
        "email" TEXT,
        "phone" TEXT,
        "whatsapp" TEXT,
        "tradingExperience" TEXT,
        "targetMarket" TEXT,
        "mainChallenge" TEXT,
        "lossRange" TEXT,
        "learningGoals" TEXT,
        "readyForTraining" TEXT,
        "quizAnswers" JSONB,
        "stage" "LeadStage" NOT NULL DEFAULT 'NEW_LEAD',
        "courseId" TEXT,
        "userId" TEXT,
        "source" TEXT,
        "utmSource" TEXT,
        "utmMedium" TEXT,
        "utmCampaign" TEXT,
        "utmContent" TEXT,
        "landingPageAt" TIMESTAMP(3),
        "quizStartedAt" TIMESTAMP(3),
        "quizCompletedAt" TIMESTAMP(3),
        "courseViewedAt" TIMESTAMP(3),
        "checkoutStartedAt" TIMESTAMP(3),
        "purchaseCompletedAt" TIMESTAMP(3),
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS "leads_email_idx" ON "leads"("email");
      CREATE INDEX IF NOT EXISTS "leads_phone_idx" ON "leads"("phone");
      CREATE INDEX IF NOT EXISTS "leads_stage_idx" ON "leads"("stage");
      CREATE INDEX IF NOT EXISTS "leads_createdAt_idx" ON "leads"("createdAt" DESC);
      CREATE INDEX IF NOT EXISTS "leads_utmSource_utmCampaign_idx" ON "leads"("utmSource", "utmCampaign");
    `);
  } catch {
    // ignore
  }

  try {
    await prisma.$executeRawUnsafe(`
      DO $$ BEGIN
        CREATE TYPE "TestimonialStatus" AS ENUM ('DRAFT', 'PENDING', 'APPROVED', 'REJECTED');
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;
    `);
  } catch {
    // ignore
  }

  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "testimonials" (
        "id" TEXT PRIMARY KEY,
        "userId" TEXT REFERENCES "users"("id") ON DELETE SET NULL,
        "studentName" TEXT NOT NULL,
        "content" TEXT NOT NULL,
        "photoUrl" TEXT,
        "videoUrl" TEXT,
        "rating" INTEGER NOT NULL DEFAULT 5,
        "status" "TestimonialStatus" NOT NULL DEFAULT 'PENDING',
        "isApproved" BOOLEAN NOT NULL DEFAULT false,
        "isVisible" BOOLEAN NOT NULL DEFAULT true,
        "isFeatured" BOOLEAN NOT NULL DEFAULT false,
        "displayOrder" INTEGER NOT NULL DEFAULT 0,
        "tradingPlatform" TEXT,
        "accountType" TEXT,
        "tradingResult" TEXT,
        "experienceDuration" TEXT,
        "consentGiven" BOOLEAN NOT NULL DEFAULT false,
        "rejectionReason" TEXT,
        "reviewedAt" TIMESTAMP(3),
        "reviewedById" TEXT REFERENCES "users"("id") ON DELETE SET NULL,
        "approvedAt" TIMESTAMP(3),
        "courseId" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS "testimonials_status_isVisible_idx" ON "testimonials"("status", "isVisible");
      CREATE INDEX IF NOT EXISTS "testimonials_isApproved_isVisible_idx" ON "testimonials"("isApproved", "isVisible");
      CREATE INDEX IF NOT EXISTS "testimonials_userId_idx" ON "testimonials"("userId");
      CREATE INDEX IF NOT EXISTS "testimonials_isFeatured_createdAt_idx" ON "testimonials"("isFeatured", "createdAt" DESC);
    `);
  } catch {
    // ignore
  }

  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "testimonial_media" (
        "id" TEXT PRIMARY KEY,
        "testimonialId" TEXT NOT NULL REFERENCES "testimonials"("id") ON DELETE CASCADE,
        "url" TEXT NOT NULL,
        "type" TEXT NOT NULL DEFAULT 'SCREENSHOT',
        "caption" TEXT,
        "sortOrder" INTEGER NOT NULL DEFAULT 0,
        "isTestData" BOOLEAN NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS "testimonial_media_testimonialId_idx" ON "testimonial_media"("testimonialId");
      CREATE INDEX IF NOT EXISTS "testimonial_media_isTestData_testimonialId_idx" ON "testimonial_media"("isTestData", "testimonialId");
    `);
  } catch {
    // ignore
  }

  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "funnel_events" (
        "id" TEXT PRIMARY KEY,
        "leadId" TEXT,
        "sessionId" TEXT,
        "eventType" TEXT NOT NULL,
        "metadata" JSONB,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS "funnel_events_eventType_createdAt_idx" ON "funnel_events"("eventType", "createdAt");
      CREATE INDEX IF NOT EXISTS "funnel_events_leadId_idx" ON "funnel_events"("leadId");
      CREATE INDEX IF NOT EXISTS "funnel_events_sessionId_idx" ON "funnel_events"("sessionId");
    `);
  } catch {
    // ignore
  }

  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "trade_journals" (
        "id" TEXT PRIMARY KEY,
        "userId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "instrument" TEXT NOT NULL,
        "market" TEXT NOT NULL DEFAULT 'FOREX',
        "direction" TEXT NOT NULL,
        "entryPrice" DOUBLE PRECISION NOT NULL,
        "exitPrice" DOUBLE PRECISION,
        "stopLoss" DOUBLE PRECISION NOT NULL,
        "takeProfit" DOUBLE PRECISION NOT NULL,
        "lotSize" DOUBLE PRECISION,
        "riskAmount" DOUBLE PRECISION,
        "pnl" DOUBLE PRECISION,
        "status" TEXT NOT NULL DEFAULT 'OPEN',
        "outcome" TEXT NOT NULL DEFAULT 'PENDING',
        "riskRewardRatio" TEXT,
        "setupReason" TEXT,
        "emotions" TEXT,
        "mistakes" TEXT,
        "notes" TEXT,
        "screenshotUrl" TEXT,
        "mentorFeedback" TEXT,
        "reviewedById" TEXT,
        "reviewedAt" TIMESTAMP(3),
        "isFeatured" BOOLEAN NOT NULL DEFAULT false,
        "tradedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      ALTER TABLE "trade_journals" ADD COLUMN IF NOT EXISTS "isFeatured" BOOLEAN NOT NULL DEFAULT false;
      ALTER TABLE "trade_journals" ADD COLUMN IF NOT EXISTS "screenshotUrl" TEXT;
      ALTER TABLE "trade_journals" ADD COLUMN IF NOT EXISTS "mentorFeedback" TEXT;
      CREATE INDEX IF NOT EXISTS "trade_journals_userId_idx" ON "trade_journals"("userId");
      CREATE INDEX IF NOT EXISTS "trade_journals_tradedAt_idx" ON "trade_journals"("tradedAt");
      CREATE INDEX IF NOT EXISTS "trade_journals_status_idx" ON "trade_journals"("status");
      CREATE INDEX IF NOT EXISTS "trade_journals_isFeatured_idx" ON "trade_journals"("isFeatured");

      CREATE TABLE IF NOT EXISTS "live_trade_proofs" (
        "id" TEXT PRIMARY KEY,
        "title" TEXT NOT NULL,
        "instrument" TEXT NOT NULL,
        "market" TEXT NOT NULL DEFAULT 'FOREX',
        "tradeDirection" TEXT NOT NULL DEFAULT 'BUY',
        "sessionType" TEXT NOT NULL DEFAULT 'YouTube Live Session',
        "youtubeUrl" TEXT,
        "screenshotUrl" TEXT NOT NULL,
        "slPips" DOUBLE PRECISION NOT NULL DEFAULT 15,
        "gainPips" DOUBLE PRECISION NOT NULL DEFAULT 60,
        "riskRewardRatio" TEXT NOT NULL DEFAULT '1:4',
        "status" TEXT NOT NULL DEFAULT 'PROFIT_BOOKED',
        "profitAmount" TEXT,
        "notes" TEXT,
        "showOnHome" BOOLEAN NOT NULL DEFAULT true,
        "showOnLanding" BOOLEAN NOT NULL DEFAULT true,
        "showOnDashboard" BOOLEAN NOT NULL DEFAULT true,
        "isFeatured" BOOLEAN NOT NULL DEFAULT true,
        "displayOrder" INTEGER NOT NULL DEFAULT 0,
        "tradedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS "live_trade_proofs_tradedAt_idx" ON "live_trade_proofs"("tradedAt" DESC);
      CREATE INDEX IF NOT EXISTS "live_trade_proofs_showOnHome_idx" ON "live_trade_proofs"("showOnHome");
      CREATE INDEX IF NOT EXISTS "live_trade_proofs_showOnLanding_idx" ON "live_trade_proofs"("showOnLanding");
      CREATE INDEX IF NOT EXISTS "live_trade_proofs_showOnDashboard_idx" ON "live_trade_proofs"("showOnDashboard");
    `);
  } catch {
    // ignore
  }

  // Backfill: populate gatewayOrderId from paymentId for existing Razorpay orders
  try {
    await prisma.$executeRawUnsafe(`
      UPDATE "orders" SET "gatewayOrderId" = "paymentId"
      WHERE "gatewayOrderId" IS NULL
        AND "paymentProvider" IN ('RAZORPAY', 'MOCK')
        AND "paymentId" IS NOT NULL;
    `);
  } catch {
    // ignore
  }

  // Live Sessions & Video Meetings Tables
  try {
    await prisma.$executeRawUnsafe(`
      DO $$ BEGIN
        CREATE TYPE "LiveSessionProvider" AS ENUM ('ZOOM', 'GOOGLE_MEET', 'EMBEDDED_ROOM', 'BUNNY_LIVE', 'CUSTOM');
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;

      DO $$ BEGIN
        CREATE TYPE "LiveSessionStatus" AS ENUM ('UPCOMING', 'LIVE', 'COMPLETED', 'CANCELLED');
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;

      CREATE TABLE IF NOT EXISTS "live_sessions" (
        "id" TEXT PRIMARY KEY,
        "title" TEXT NOT NULL,
        "slug" TEXT NOT NULL UNIQUE,
        "description" TEXT,
        "courseId" TEXT REFERENCES "courses"("id") ON DELETE SET NULL,
        "provider" "LiveSessionProvider" NOT NULL DEFAULT 'ZOOM',
        "meetingUrl" TEXT,
        "meetingId" TEXT,
        "passcode" TEXT,
        "roomName" TEXT,
        "scheduledAt" TIMESTAMP(3) NOT NULL,
        "durationMinutes" INTEGER NOT NULL DEFAULT 60,
        "status" "LiveSessionStatus" NOT NULL DEFAULT 'UPCOMING',
        "recordingUrl" TEXT,
        "bunnyVideoId" TEXT,
        "isPublished" BOOLEAN NOT NULL DEFAULT true,
        "createdById" TEXT REFERENCES "users"("id") ON DELETE SET NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS "live_sessions_status_scheduledAt_idx" ON "live_sessions"("status", "scheduledAt");
      CREATE INDEX IF NOT EXISTS "live_sessions_courseId_idx" ON "live_sessions"("courseId");
      CREATE INDEX IF NOT EXISTS "live_sessions_isPublished_idx" ON "live_sessions"("isPublished");

      CREATE TABLE IF NOT EXISTS "live_session_attendees" (
        "id" TEXT PRIMARY KEY,
        "sessionId" TEXT NOT NULL REFERENCES "live_sessions"("id") ON DELETE CASCADE,
        "userId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "live_session_attendees_sessionId_userId_key" UNIQUE ("sessionId", "userId")
      );

      CREATE INDEX IF NOT EXISTS "live_session_attendees_userId_idx" ON "live_session_attendees"("userId");
      CREATE INDEX IF NOT EXISTS "live_session_attendees_sessionId_idx" ON "live_session_attendees"("sessionId");
    `);
  } catch {
    // ignore
  }

  // Broker Offer & Cashback System
  try {
    await prisma.$executeRawUnsafe(`
      DO $$ BEGIN
        CREATE TYPE "BrokerOfferMode" AS ENUM ('CASHBACK', 'INSTANT_DISCOUNT');
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;

      DO $$ BEGIN
        CREATE TYPE "BrokerVerificationStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;

      DO $$ BEGIN
        CREATE TYPE "CashbackStatus" AS ENUM ('NOT_APPLICABLE', 'PENDING_VERIFICATION', 'AVAILABLE', 'CLAIM_REQUESTED', 'PAID', 'REJECTED');
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;

      CREATE TABLE IF NOT EXISTS "broker_offer_claims" (
        "id" TEXT PRIMARY KEY,
        "userId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "orderId" TEXT NOT NULL UNIQUE REFERENCES "orders"("id") ON DELETE CASCADE,
        "brokerName" TEXT NOT NULL DEFAULT 'Partner Broker',
        "brokerMemberId" TEXT NOT NULL,
        "proofUrl" TEXT,
        "mode" "BrokerOfferMode" NOT NULL DEFAULT 'CASHBACK',
        "verificationStatus" "BrokerVerificationStatus" NOT NULL DEFAULT 'PENDING',
        "verifiedAt" TIMESTAMP(3),
        "verifiedById" TEXT REFERENCES "users"("id") ON DELETE SET NULL,
        "rejectionReason" TEXT,
        "coursePrice" DECIMAL(12,2) NOT NULL,
        "offerPercentage" DECIMAL(5,2) NOT NULL DEFAULT 40.00,
        "calculatedAmount" DECIMAL(12,2) NOT NULL,
        "cashbackStatus" "CashbackStatus" NOT NULL DEFAULT 'PENDING_VERIFICATION',
        "payoutDetails" JSONB,
        "claimedAt" TIMESTAMP(3),
        "paidAt" TIMESTAMP(3),
        "paidById" TEXT REFERENCES "users"("id") ON DELETE SET NULL,
        "payoutTxRef" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      ALTER TABLE "broker_offer_claims" ADD COLUMN IF NOT EXISTS "proofUrl" TEXT;

      CREATE INDEX IF NOT EXISTS "broker_offer_claims_userId_cashbackStatus_idx" ON "broker_offer_claims"("userId", "cashbackStatus");
      CREATE INDEX IF NOT EXISTS "broker_offer_claims_verificationStatus_idx" ON "broker_offer_claims"("verificationStatus");
      CREATE INDEX IF NOT EXISTS "broker_offer_claims_cashbackStatus_idx" ON "broker_offer_claims"("cashbackStatus");
      CREATE INDEX IF NOT EXISTS "broker_offer_claims_brokerMemberId_idx" ON "broker_offer_claims"("brokerMemberId");
      CREATE INDEX IF NOT EXISTS "broker_offer_claims_createdAt_idx" ON "broker_offer_claims"("createdAt" DESC);
    `);
  } catch {
    // ignore
  }

  // Media Provider Configurations (Bunny CDN, Cloudflare R2, etc.)
  try {
    await prisma.$executeRawUnsafe(`
      DO $$ BEGIN
        CREATE TYPE "MediaProviderType" AS ENUM ('BUNNY', 'CLOUDFLARE_R2', 'AWS_S3', 'LOCAL');
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;

      CREATE TABLE IF NOT EXISTS "media_provider_configs" (
        "id" TEXT PRIMARY KEY,
        "provider" "MediaProviderType" NOT NULL DEFAULT 'BUNNY',
        "environment" TEXT NOT NULL DEFAULT 'production',
        "isEnabled" BOOLEAN NOT NULL DEFAULT true,
        "isProductionReady" BOOLEAN NOT NULL DEFAULT false,
        "accountApiKeyEncrypted" TEXT,
        "accountEmail" TEXT,
        "storageZoneId" TEXT,
        "storageZoneName" TEXT,
        "storagePasswordEncrypted" TEXT,
        "storageHostname" TEXT DEFAULT 'storage.bunnycdn.com',
        "pullZoneId" TEXT,
        "pullZoneName" TEXT,
        "cdnHostname" TEXT,
        "streamLibraryId" TEXT,
        "streamLibraryName" TEXT,
        "streamApiKeyEncrypted" TEXT,
        "tokenSecurityKeyEncrypted" TEXT,
        "enableTokenAuth" BOOLEAN NOT NULL DEFAULT false,
        "lastTestedAt" TIMESTAMP(3),
        "testResults" JSONB,
        "metadata" JSONB,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS "media_provider_configs_provider_environment_idx" ON "media_provider_configs"("provider", "environment");
      CREATE INDEX IF NOT EXISTS "media_provider_configs_isEnabled_isProductionReady_idx" ON "media_provider_configs"("isEnabled", "isProductionReady");
    `);
  } catch {
    // ignore
  }

  // Support Inquiries & Student Ticket System
  try {
    await prisma.$executeRawUnsafe(`
      DO $$ BEGIN
        CREATE TYPE "SupportInquiryStatus" AS ENUM ('OPEN', 'NEW', 'IN_PROGRESS', 'WAITING_FOR_USER', 'RESOLVED', 'CLOSED');
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;

      DO $$ BEGIN
        ALTER TYPE "SupportInquiryStatus" ADD VALUE IF NOT EXISTS 'OPEN';
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;

      DO $$ BEGIN
        ALTER TYPE "SupportInquiryStatus" ADD VALUE IF NOT EXISTS 'WAITING_FOR_USER';
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;

      CREATE TABLE IF NOT EXISTS "support_inquiries" (
        "id" TEXT PRIMARY KEY,
        "name" TEXT NOT NULL,
        "email" TEXT NOT NULL,
        "phone" TEXT,
        "subject" TEXT NOT NULL,
        "message" TEXT NOT NULL,
        "category" TEXT NOT NULL DEFAULT 'GENERAL',
        "source" TEXT NOT NULL DEFAULT 'PUBLIC_CONTACT',
        "status" "SupportInquiryStatus" NOT NULL DEFAULT 'OPEN',
        "orderNumber" TEXT,
        "adminNotes" TEXT,
        "userId" TEXT REFERENCES "users"("id") ON DELETE SET NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      ALTER TABLE "support_inquiries" ADD COLUMN IF NOT EXISTS "source" TEXT DEFAULT 'PUBLIC_CONTACT';
      ALTER TABLE "support_inquiries" ADD COLUMN IF NOT EXISTS "userId" TEXT;

      CREATE INDEX IF NOT EXISTS "support_inquiries_email_idx" ON "support_inquiries"("email");
      CREATE INDEX IF NOT EXISTS "support_inquiries_status_idx" ON "support_inquiries"("status");
      CREATE INDEX IF NOT EXISTS "support_inquiries_category_idx" ON "support_inquiries"("category");
      CREATE INDEX IF NOT EXISTS "support_inquiries_source_idx" ON "support_inquiries"("source");
      CREATE INDEX IF NOT EXISTS "support_inquiries_userId_idx" ON "support_inquiries"("userId");
      CREATE INDEX IF NOT EXISTS "support_inquiries_createdAt_idx" ON "support_inquiries"("createdAt" DESC);

      CREATE TABLE IF NOT EXISTS "support_inquiry_messages" (
        "id" TEXT PRIMARY KEY,
        "inquiryId" TEXT NOT NULL REFERENCES "support_inquiries"("id") ON DELETE CASCADE,
        "senderId" TEXT,
        "senderRole" TEXT NOT NULL,
        "senderName" TEXT NOT NULL,
        "message" TEXT NOT NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS "support_inquiry_messages_inquiryId_idx" ON "support_inquiry_messages"("inquiryId");
      CREATE INDEX IF NOT EXISTS "support_inquiry_messages_createdAt_idx" ON "support_inquiry_messages"("createdAt");

      CREATE TABLE IF NOT EXISTS "email_otps" (
        "id" TEXT PRIMARY KEY,
        "userId" TEXT REFERENCES "users"("id") ON DELETE CASCADE,
        "email" TEXT NOT NULL,
        "purpose" TEXT NOT NULL DEFAULT 'LOGIN_VERIFICATION',
        "otpHash" TEXT NOT NULL,
        "expiresAt" TIMESTAMP(3) NOT NULL,
        "attempts" INTEGER NOT NULL DEFAULT 0,
        "maxAttempts" INTEGER NOT NULL DEFAULT 5,
        "usedAt" TIMESTAMP(3),
        "ipAddress" VARCHAR(45),
        "userAgent" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS "email_otps_email_purpose_idx" ON "email_otps"("email", "purpose");
      CREATE INDEX IF NOT EXISTS "email_otps_userId_purpose_idx" ON "email_otps"("userId", "purpose");
      CREATE INDEX IF NOT EXISTS "email_otps_expiresAt_idx" ON "email_otps"("expiresAt");
      CREATE INDEX IF NOT EXISTS "email_otps_createdAt_idx" ON "email_otps"("createdAt");

      -- Auto-heal any staff accounts mistakenly set to BLOCKED by device limit
      UPDATE "users" 
      SET "status" = 'ACTIVE' 
      WHERE "role" IN ('SUPER_ADMIN', 'ADMIN', 'SUPPORT') 
        AND "status" = 'BLOCKED';

      -- Ensure only root Super Admin has SUPER_ADMIN base role in database
      UPDATE "users"
      SET "role" = 'ADMIN'
      WHERE "email" NOT IN ('vinayaksahu3@gmail.com', 'admin@superwarrior30.com')
        AND "role" = 'SUPER_ADMIN';

      -- Ensure all coupons are active and unmasked for production
      UPDATE "coupons"
      SET "isTestData" = false
      WHERE "isTestData" IS NULL OR "isTestData" = true;
    `);
  } catch {
    // ignore
  }

  // Ensure default system coupon SUPER30 exists in database
  try {
    const existingSuper30 = await prisma.coupon.findUnique({
      where: { code: "SUPER30" },
    });
    if (!existingSuper30) {
      await prisma.coupon.create({
        data: {
          code: "SUPER30",
          discountType: "PERCENTAGE",
          discountValue: 30,
          minOrderAmount: 0,
          maxDiscountAmount: 240,
          startDate: new Date("2024-01-01"),
          endDate: new Date("2035-12-31"),
          usageLimit: null,
          perUserLimit: 10,
          isActive: true,
          isTestData: false,
        },
      });
    } else if (existingSuper30.isTestData) {
      await prisma.coupon.update({
        where: { id: existingSuper30.id },
        data: { isTestData: false, isActive: true },
      });
    }
  } catch {
    // ignore
  }

  // 12. YouTube Live Trades (AI Trade Clip Finder) Tables
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "youtube_streams" (
        "id" TEXT PRIMARY KEY,
        "youtubeVideoId" TEXT UNIQUE NOT NULL,
        "url" TEXT NOT NULL,
        "title" TEXT NOT NULL,
        "thumbnail" TEXT,
        "channel" TEXT DEFAULT 'Rahul Trade Warrior Academy',
        "publishedAt" TIMESTAMP(3),
        "duration" INTEGER NOT NULL DEFAULT 0,
        "status" TEXT NOT NULL DEFAULT 'QUEUED',
        "transcriptStatus" TEXT NOT NULL DEFAULT 'PENDING',
        "analysisStatus" TEXT NOT NULL DEFAULT 'PENDING',
        "tradesCount" INTEGER NOT NULL DEFAULT 0,
        "clipsCount" INTEGER NOT NULL DEFAULT 0,
        "transcriptText" TEXT,
        "transcriptJson" JSONB,
        "isTestData" BOOLEAN NOT NULL DEFAULT false,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS "youtube_streams_youtubeVideoId_idx" ON "youtube_streams"("youtubeVideoId");
      CREATE INDEX IF NOT EXISTS "youtube_streams_status_idx" ON "youtube_streams"("status");
      CREATE INDEX IF NOT EXISTS "youtube_streams_analysisStatus_idx" ON "youtube_streams"("analysisStatus");
      CREATE INDEX IF NOT EXISTS "youtube_streams_createdAt_idx" ON "youtube_streams"("createdAt" DESC);

      CREATE TABLE IF NOT EXISTS "trade_candidates" (
        "id" TEXT PRIMARY KEY,
        "streamId" TEXT NOT NULL REFERENCES "youtube_streams"("id") ON DELETE CASCADE,
        "tradeNumber" INTEGER NOT NULL DEFAULT 1,
        "instrument" TEXT NOT NULL,
        "direction" TEXT NOT NULL,
        "marketContext" TEXT,
        "liquidity" JSONB,
        "marketStructure" JSONB,
        "priceAction" TEXT,
        "candleConfirmation" JSONB,
        "entryCriteria" TEXT,
        "plannedEntry" JSONB,
        "actualEntry" JSONB,
        "stopLoss" JSONB,
        "takeProfit" JSONB,
        "plannedRR" TEXT DEFAULT '1:3',
        "currentR" TEXT,
        "realizedR" TEXT,
        "riskStatus" TEXT NOT NULL DEFAULT 'ACTIVE',
        "result" TEXT NOT NULL DEFAULT 'TP',
        "confidence" DOUBLE PRECISION NOT NULL DEFAULT 0.85,
        "completenessScore" DOUBLE PRECISION NOT NULL DEFAULT 0.90,
        "clipStart" INTEGER,
        "clipEnd" INTEGER,
        "isVerified" BOOLEAN NOT NULL DEFAULT false,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS "trade_candidates_streamId_idx" ON "trade_candidates"("streamId");
      CREATE INDEX IF NOT EXISTS "trade_candidates_direction_idx" ON "trade_candidates"("direction");
      CREATE INDEX IF NOT EXISTS "trade_candidates_instrument_idx" ON "trade_candidates"("instrument");
      CREATE INDEX IF NOT EXISTS "trade_candidates_result_idx" ON "trade_candidates"("result");
      CREATE INDEX IF NOT EXISTS "trade_candidates_createdAt_idx" ON "trade_candidates"("createdAt" DESC);

      CREATE TABLE IF NOT EXISTS "trade_events" (
        "id" TEXT PRIMARY KEY,
        "tradeId" TEXT NOT NULL REFERENCES "trade_candidates"("id") ON DELETE CASCADE,
        "eventType" TEXT NOT NULL,
        "timestamp" INTEGER NOT NULL,
        "endTimestamp" INTEGER,
        "text" TEXT NOT NULL,
        "price" DOUBLE PRECISION,
        "confidence" TEXT NOT NULL DEFAULT 'HIGH',
        "source" TEXT NOT NULL DEFAULT 'TRANSCRIPT',
        "visualVerified" BOOLEAN NOT NULL DEFAULT false,
        "metadata" JSONB,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS "trade_events_tradeId_timestamp_idx" ON "trade_events"("tradeId", "timestamp");
      CREATE INDEX IF NOT EXISTS "trade_events_eventType_idx" ON "trade_events"("eventType");

      CREATE TABLE IF NOT EXISTS "trade_clips" (
        "id" TEXT PRIMARY KEY,
        "tradeId" TEXT NOT NULL REFERENCES "trade_candidates"("id") ON DELETE CASCADE,
        "masterVideoUrl" TEXT,
        "shortVideoUrl" TEXT,
        "srtUrl" TEXT,
        "jsonUrl" TEXT,
        "storageProvider" TEXT NOT NULL DEFAULT 'BUNNY',
        "durationSec" INTEGER DEFAULT 0,
        "status" TEXT NOT NULL DEFAULT 'READY',
        "metadata" JSONB,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS "trade_clips_tradeId_idx" ON "trade_clips"("tradeId");
      CREATE INDEX IF NOT EXISTS "trade_clips_status_idx" ON "trade_clips"("status");

      CREATE TABLE IF NOT EXISTS "trade_processing_jobs" (
        "id" TEXT PRIMARY KEY,
        "streamId" TEXT REFERENCES "youtube_streams"("id") ON DELETE CASCADE,
        "tradeId" TEXT,
        "jobType" TEXT NOT NULL,
        "stage" TEXT NOT NULL DEFAULT 'QUEUED',
        "progressPercent" INTEGER NOT NULL DEFAULT 0,
        "errorMessage" TEXT,
        "logs" JSONB,
        "startedAt" TIMESTAMP(3),
        "completedAt" TIMESTAMP(3),
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS "trade_processing_jobs_streamId_idx" ON "trade_processing_jobs"("streamId");
      CREATE INDEX IF NOT EXISTS "trade_processing_jobs_stage_idx" ON "trade_processing_jobs"("stage");
      CREATE INDEX IF NOT EXISTS "trade_processing_jobs_createdAt_idx" ON "trade_processing_jobs"("createdAt" DESC);

      CREATE TABLE IF NOT EXISTS "trade_settings" (
        "id" TEXT PRIMARY KEY,
        "key" TEXT UNIQUE NOT NULL,
        "value" TEXT NOT NULL,
        "description" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);
  } catch {
    // ignore
  }

  // 13. Copy Trading System (Master & Child Fleet) Tables
  try {
    await prisma.$executeRawUnsafe(`
      DO $$ BEGIN
        CREATE TYPE "CopyTradingStatus" AS ENUM ('PENDING_APPROVAL', 'ACTIVE', 'PAUSED', 'DISCONNECTED', 'REJECTED');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;

      DO $$ BEGIN
        CREATE TYPE "CopyTradingRiskMode" AS ENUM ('FIXED_LOT', 'MULTIPLIER', 'PROPORTIONAL_EQUITY');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;

      CREATE TABLE IF NOT EXISTS "copy_trading_masters" (
        "id" TEXT PRIMARY KEY,
        "accountName" TEXT NOT NULL,
        "brokerName" TEXT NOT NULL,
        "accountNumber" TEXT NOT NULL,
        "serverName" TEXT NOT NULL,
        "platform" TEXT NOT NULL DEFAULT 'MT5',
        "strategyDescription" TEXT,
        "riskLevel" TEXT NOT NULL DEFAULT 'MODERATE',
        "minCapitalUsd" DOUBLE PRECISION NOT NULL DEFAULT 100.0,
        "isActive" BOOLEAN NOT NULL DEFAULT true,
        "totalTrades" INTEGER NOT NULL DEFAULT 0,
        "winRate" DOUBLE PRECISION NOT NULL DEFAULT 78.5,
        "totalProfitUsd" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
        "profitFactor" DOUBLE PRECISION NOT NULL DEFAULT 2.4,
        "maxDrawdown" DOUBLE PRECISION NOT NULL DEFAULT 6.8,
        "roiMonthly" DOUBLE PRECISION NOT NULL DEFAULT 18.5,
        "vpsNodeName" TEXT DEFAULT 'Oracle-Ampere-Node1',
        "lastHeartbeat" TIMESTAMP(3),
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS "copy_trading_subscriptions" (
        "id" TEXT PRIMARY KEY,
        "userId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "masterId" TEXT NOT NULL REFERENCES "copy_trading_masters"("id") ON DELETE CASCADE,
        "brokerName" TEXT NOT NULL,
        "accountNumber" TEXT NOT NULL,
        "serverName" TEXT NOT NULL,
        "platform" TEXT NOT NULL DEFAULT 'MT5',
        "encryptedPassword" TEXT,
        "accountCurrency" TEXT NOT NULL DEFAULT 'USD',
        "balance" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
        "equity" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
        "riskMode" "CopyTradingRiskMode" NOT NULL DEFAULT 'MULTIPLIER',
        "multiplier" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
        "fixedLot" DOUBLE PRECISION NOT NULL DEFAULT 0.01,
        "maxDrawdownGuard" DOUBLE PRECISION NOT NULL DEFAULT 15.0,
        "maxLotLimit" DOUBLE PRECISION NOT NULL DEFAULT 0.50,
        "status" "CopyTradingStatus" NOT NULL DEFAULT 'PENDING_APPROVAL',
        "rejectionReason" TEXT,
        "vpsNode" TEXT DEFAULT 'Oracle-Ampere-Node1',
        "vpsSlotNumber" INTEGER,
        "latencyMs" INTEGER NOT NULL DEFAULT 3,
        "isOnline" BOOLEAN NOT NULL DEFAULT true,
        "lastSyncedAt" TIMESTAMP(3),
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "copy_trading_subscriptions_userId_masterId_unique" UNIQUE ("userId", "masterId")
      );
      CREATE INDEX IF NOT EXISTS "copy_trading_subscriptions_userId_idx" ON "copy_trading_subscriptions"("userId");
      CREATE INDEX IF NOT EXISTS "copy_trading_subscriptions_masterId_idx" ON "copy_trading_subscriptions"("masterId");
      CREATE INDEX IF NOT EXISTS "copy_trading_subscriptions_status_idx" ON "copy_trading_subscriptions"("status");

      CREATE TABLE IF NOT EXISTS "copy_trade_logs" (
        "id" TEXT PRIMARY KEY,
        "masterId" TEXT NOT NULL REFERENCES "copy_trading_masters"("id") ON DELETE CASCADE,
        "subscriptionId" TEXT REFERENCES "copy_trading_subscriptions"("id") ON DELETE CASCADE,
        "tradeTicket" TEXT NOT NULL,
        "symbol" TEXT NOT NULL,
        "orderType" TEXT NOT NULL,
        "masterLots" DOUBLE PRECISION NOT NULL,
        "copiedLots" DOUBLE PRECISION,
        "masterOpenPrice" DOUBLE PRECISION NOT NULL,
        "childOpenPrice" DOUBLE PRECISION,
        "masterClosePrice" DOUBLE PRECISION,
        "childClosePrice" DOUBLE PRECISION,
        "slippagePips" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
        "latencyMs" INTEGER NOT NULL DEFAULT 3,
        "profit" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
        "status" TEXT NOT NULL DEFAULT 'EXECUTED',
        "errorMessage" TEXT,
        "openedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "closedAt" TIMESTAMP(3)
      );
      CREATE INDEX IF NOT EXISTS "copy_trade_logs_masterId_idx" ON "copy_trade_logs"("masterId");
      CREATE INDEX IF NOT EXISTS "copy_trade_logs_subscriptionId_idx" ON "copy_trade_logs"("subscriptionId");
      CREATE INDEX IF NOT EXISTS "copy_trade_logs_symbol_idx" ON "copy_trade_logs"("symbol");
      CREATE INDEX IF NOT EXISTS "copy_trade_logs_openedAt_idx" ON "copy_trade_logs"("openedAt" DESC);

      CREATE TABLE IF NOT EXISTS "copy_trading_settings" (
        "id" TEXT PRIMARY KEY,
        "key" TEXT UNIQUE NOT NULL,
        "value" TEXT NOT NULL,
        "description" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS "copy_trading_vps_payments" (
        "id" TEXT PRIMARY KEY,
        "userId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "amount" DOUBLE PRECISION NOT NULL DEFAULT 1999.0,
        "status" TEXT NOT NULL DEFAULT 'ACTIVE',
        "paymentMethod" TEXT,
        "utrNumber" TEXT,
        "proofUrl" TEXT,
        "validFrom" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "validUntil" TIMESTAMP(3) NOT NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS "copy_trading_vps_payments_userId_idx" ON "copy_trading_vps_payments"("userId");
      CREATE INDEX IF NOT EXISTS "copy_trading_vps_payments_status_idx" ON "copy_trading_vps_payments"("status");

      CREATE TABLE IF NOT EXISTS "copy_trading_settlement_invoices" (
        "id" TEXT PRIMARY KEY,
        "subscriptionId" TEXT REFERENCES "copy_trading_subscriptions"("id") ON DELETE SET NULL,
        "userId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "invoiceNumber" TEXT UNIQUE NOT NULL,
        "weekPeriod" TEXT NOT NULL,
        "profitUsd" DOUBLE PRECISION NOT NULL,
        "profitInr" DOUBLE PRECISION NOT NULL,
        "investorShareInr" DOUBLE PRECISION NOT NULL,
        "academyShareInr" DOUBLE PRECISION NOT NULL,
        "affiliateShareInr" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
        "totalAmountDueInr" DOUBLE PRECISION NOT NULL,
        "affiliateUserId" TEXT REFERENCES "users"("id") ON DELETE SET NULL,
        "status" TEXT NOT NULL DEFAULT 'PENDING',
        "paymentMethod" TEXT,
        "utrNumber" TEXT,
        "proofUrl" TEXT,
        "paidAt" TIMESTAMP(3),
        "settledAt" TIMESTAMP(3),
        "notes" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS "copy_trading_settlement_invoices_userId_idx" ON "copy_trading_settlement_invoices"("userId");
      CREATE INDEX IF NOT EXISTS "copy_trading_settlement_invoices_status_idx" ON "copy_trading_settlement_invoices"("status");
      CREATE INDEX IF NOT EXISTS "copy_trading_settlement_invoices_affiliateUserId_idx" ON "copy_trading_settlement_invoices"("affiliateUserId");

      ALTER TABLE "copy_trading_settlement_invoices" ADD COLUMN IF NOT EXISTS "investorShareUsd" DOUBLE PRECISION DEFAULT 0.0;
      ALTER TABLE "copy_trading_settlement_invoices" ADD COLUMN IF NOT EXISTS "academyShareUsd" DOUBLE PRECISION DEFAULT 0.0;
      ALTER TABLE "copy_trading_settlement_invoices" ADD COLUMN IF NOT EXISTS "affiliateShareUsd" DOUBLE PRECISION DEFAULT 0.0;
      ALTER TABLE "copy_trading_settlement_invoices" ADD COLUMN IF NOT EXISTS "totalAmountDueUsd" DOUBLE PRECISION DEFAULT 0.0;
      ALTER TABLE "copy_trading_settlement_invoices" ADD COLUMN IF NOT EXISTS "currency" TEXT DEFAULT 'USDT';
      ALTER TABLE "copy_trading_settlement_invoices" ADD COLUMN IF NOT EXISTS "txnHash" TEXT;
      ALTER TABLE "copy_trading_settlement_invoices" ADD COLUMN IF NOT EXISTS "blockchainVerified" BOOLEAN DEFAULT false;
      ALTER TABLE "copy_trading_settlement_invoices" ADD COLUMN IF NOT EXISTS "network" TEXT DEFAULT 'BEP-20 (BNB Smart Chain)';
      ALTER TABLE "copy_trading_settlement_invoices" ADD COLUMN IF NOT EXISTS "depositAddress" TEXT DEFAULT '0x1Ca7cEbF067f1A0fdE2E09a3cf0D909B8c53d147';
      ALTER TABLE "copy_trading_settlement_invoices" ADD COLUMN IF NOT EXISTS "cycleEligibleNextWeek" BOOLEAN DEFAULT false;
      ALTER TABLE "copy_trading_subscriptions" ADD COLUMN IF NOT EXISTS "isCycleEligible" BOOLEAN DEFAULT true;
      ALTER TABLE "copy_trading_subscriptions" ADD COLUMN IF NOT EXISTS "cycleEligibilityStatus" TEXT DEFAULT 'ELIGIBLE';
    `);

    // Ensure default master account exists
    const masterCount = await prisma.copyTradingMaster.count();
    if (masterCount === 0) {
      await prisma.copyTradingMaster.create({
        data: {
          accountName: "SuperWarrior30 Master Trader",
          brokerName: "GTCFX",
          accountNumber: "148932014",
          serverName: "GTCFX MT5 - Server 2",
          platform: "MT5",
          strategyDescription: "Precision BTC & Gold (XAUUSD) Trading Strategy with strict risk management.",
          riskLevel: "MODERATE",
          minCapitalUsd: 100.0,
          isActive: true,
          totalTrades: 142,
          winRate: 78.5,
          totalProfitUsd: 18450.0,
          profitFactor: 2.65,
          maxDrawdown: 5.4,
          roiMonthly: 21.8,
          vpsNodeName: "SW30-CloudNode-01",
        },
      });
    } else {
      // Migrate any existing Exness or Oracle references to GTCFX & Cloud Node
      await prisma.copyTradingMaster.updateMany({
        where: { brokerName: "Exness" },
        data: {
          brokerName: "GTCFX",
          serverName: "GTCFX MT5 - Server 2",
          vpsNodeName: "SW30-CloudNode-01",
        },
      });
    }
  } catch {
    // ignore
  }

  try {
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
      ALTER TABLE "dream_form_submissions" ADD COLUMN IF NOT EXISTS "email" TEXT NOT NULL DEFAULT '';
      ALTER TABLE "dream_form_submissions" ADD COLUMN IF NOT EXISTS "contactNumber" TEXT NOT NULL DEFAULT '';
      ALTER TABLE "dream_form_submissions" ADD COLUMN IF NOT EXISTS "dreamCar" TEXT NOT NULL DEFAULT '';
      ALTER TABLE "dream_form_submissions" ADD COLUMN IF NOT EXISTS "dreamHouse" TEXT NOT NULL DEFAULT '';
      ALTER TABLE "dream_form_submissions" ADD COLUMN IF NOT EXISTS "placesToVisit" TEXT NOT NULL DEFAULT '';
      ALTER TABLE "dream_form_submissions" ADD COLUMN IF NOT EXISTS "lifeAfterFreedom" TEXT NOT NULL DEFAULT '';
    `);
  } catch {
    // ignore
  }

    syncedEnvironments.add(currentEnv);
  } finally {
    syncPromises.delete(currentEnv);
  }
};

const promise = runSync();
syncPromises.set(currentEnv, promise);
return promise;
}
