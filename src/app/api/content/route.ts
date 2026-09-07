import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectMongo } from "@/lib/mongodb";
import { ContentEntry } from "@/models/ContentEntry";
import { requireRoles } from "@/lib/permissions";

const schema = z.object({
  kind: z.enum(["HOMEPAGE", "SECTION", "SPORT", "COMPETITION", "TEAM", "VENUE"]), slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().min(2).max(180), eyebrow: z.string().max(80).optional(), summary: z.string().min(20).max(500), content: z.array(z.string().min(10)).default([]),
  image: z.object({ url: z.url(), publicId: z.string().optional(), alt: z.string().optional(), credit: z.string().optional(), license: z.string().optional() }).optional(),
  facts: z.array(z.string()).default([]), related: z.array(z.object({ label: z.string(), href: z.string() })).default([]), status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
});
export async function GET(request: NextRequest) {
  try { await connectMongo(); const kind=request.nextUrl.searchParams.get("kind"); const slug=request.nextUrl.searchParams.get("slug"); const filter:Record<string,unknown>={status:"PUBLISHED"}; if(kind) filter.kind=kind.toUpperCase(); if(slug) filter.slug=slug; const entries=await ContentEntry.find(filter).sort({publishedAt:-1,updatedAt:-1}).limit(100).lean(); return NextResponse.json({entries}); }
  catch { return NextResponse.json({entries:[],mode:"editorial-fallback"}); }
}
export async function POST(request: NextRequest) {
  const user=await requireRoles(["SUPER_ADMIN","ADMIN","CONTRIBUTOR"]); if(!user) return NextResponse.json({error:"Forbidden"},{status:403});
  const input=schema.parse(await request.json()); await connectMongo(); const entry=await ContentEntry.findOneAndUpdate({kind:input.kind,slug:input.slug},{...input,updatedBy:user.sub,...(input.status==="PUBLISHED"?{publishedAt:new Date()}: {})},{upsert:true,new:true,runValidators:true}); return NextResponse.json({entry},{status:201});
}
