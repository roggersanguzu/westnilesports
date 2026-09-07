import { readSession } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";
import { User } from "@/models/User";
export async function requireRoles(roles: string[]) {
  const session = await readSession();
  if (!session) return null;
  try {
    await connectMongo();
    const account = await User.findById(session.sub).select("role status").lean() as { role?: string; status?: string } | null;
    if (!account || account.status !== "ACTIVE" || !account.role || !roles.includes(account.role)) return null;
    return { ...session, role: account.role };
  } catch {
    return null;
  }
}
