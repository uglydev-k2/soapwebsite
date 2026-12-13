import { jsonResponse } from "@/lib/api-helpers";
import { getAdminSession } from "@/lib/admin-auth";
import { getMissingProductionEnv, isDatabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET() {
  const missing = getMissingProductionEnv();
  const database = isDatabaseConfigured();
  const admin = await getAdminSession();

  return jsonResponse({
    status: missing.length === 0 && database ? "ok" : "degraded",
    database,
    missingEnv: admin ? missing : [],
    timestamp: new Date().toISOString(),
  });
}
