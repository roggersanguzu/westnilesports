import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectMongo } from "@/lib/mongodb";
import { Article } from "@/models/Article";

const articleSchema = z.object({
  title: z.string().min(8).max(180),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  summary: z.string().min(20).max(400),
  content: z.string().min(80),
  category: z.string().min(2),
  sport: z.string().optional(),
  tags: z.array(z.string()).default([]),
  author: z.string(),
  status: z.enum(["DRAFT", "IN_REVIEW"]).default("DRAFT"),
  media: z
    .array(
      z.object({
        url: z.url(),
        publicId: z.string(),
        resourceType: z.enum(["image", "video", "raw"]),
        alt: z.string().optional(),
      }),
    )
    .default([]),
});

export async function GET(request: NextRequest) {
  const page = Math.max(
    1,
    Number(request.nextUrl.searchParams.get("page")) || 1,
  );
  const limit = Math.min(
    50,
    Math.max(1, Number(request.nextUrl.searchParams.get("limit")) || 12),
  );
  const filter: Record<string, unknown> = { status: "PUBLISHED" };
  const sport = request.nextUrl.searchParams.get("sport");
  if (sport) filter.sport = sport;
  try {
    await connectMongo();
    const [articles, total] = await Promise.all([
    Article.find(filter)
      .sort(request.nextUrl.searchParams.get("sort")==="popular" ? { views:-1, publishedAt:-1 } : { publishedAt: -1, createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("author", "name")
      .lean(),
    Article.countDocuments(filter),
  ]);
    return NextResponse.json({ articles, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch {
    return NextResponse.json({ articles: [], pagination: { page, limit, total: 0, pages: 0 }, mode: "editorial-fallback" }, { headers: { "Cache-Control": "no-store" } });
  }
}

export async function POST(request: NextRequest) {
  if (
    !process.env.ADMIN_BOOTSTRAP_SECRET ||
    request.headers.get("authorization") !==
      `Bearer ${process.env.ADMIN_BOOTSTRAP_SECRET}`
  )
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const input = articleSchema.parse(await request.json());
    await connectMongo();
    const article = await Article.create(input);
    return NextResponse.json({ article }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError)
      return NextResponse.json(
        { error: "Invalid article", fields: error.flatten().fieldErrors },
        { status: 400 },
      );
    throw error;
  }
}
