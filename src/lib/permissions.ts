import { readSession } from "@/lib/auth";
export async function requireRoles(roles: string[]) {
  const session = await readSession();
  if (!session || !roles.includes(session.role)) return null;
  return session;
}
