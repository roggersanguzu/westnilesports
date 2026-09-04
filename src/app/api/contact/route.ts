import { NextResponse } from "next/server";
import { z } from "zod";
import { connectMongo } from "@/lib/mongodb";
import { ContactSubmission } from "@/models/ContactSubmission";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email(),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(10).max(5000),
});

export async function POST(request: Request) {
  try {
    const data = schema.parse(await request.json());
    await connectMongo();
    const submission = await ContactSubmission.create({
      senderName: data.name,
      senderEmail: data.email,
      subject: data.subject,
      message: data.message,
    });
    return NextResponse.json({ ok: true, id: submission.id }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError)
      return NextResponse.json(
        {
          ok: false,
          error: "Please check the form fields",
          fields: error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    console.error("Contact submission failed", error);
    return NextResponse.json(
      { ok: false, error: "The newsroom could not receive your message" },
      { status: 500 },
    );
  }
}
