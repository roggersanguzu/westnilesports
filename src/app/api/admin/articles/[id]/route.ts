import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles } from "@/lib/permissions";
import { connectMongo } from "@/lib/mongodb";
import { Article } from "@/models/Article";
import { AuditLog } from "@/models/AuditLog";
const schema = z.object({
  status: z.enum(["DRAFT", "IN_REVIEW", "PUBLISHED", "ARCHIVED"]),
});
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const actor = await requireRoles(["SUPER_ADMIN", "ADMIN"]);
  if (!actor) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const { status } = schema.parse(await request.json());
  await connectMongo();
  const article = await Article.findByIdAndUpdate(
    id,
    {
      $set: {
        status,
        reviewedBy: actor.sub,
        ...(status === "PUBLISHED" ? { publishedAt: new Date() } : {}),
      },
    },
    { new: true },
  );
  if (!article)
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  await AuditLog.create({
    actor: actor.sub,
    action: `ARTICLE_${status}`,
    targetType: "Article",
    targetId: id,
  });
  return NextResponse.json({ article });
}
