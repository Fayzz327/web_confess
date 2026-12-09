import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const ReplySchema = z.object({
  kind: z.enum(["chip", "text"]),
  body: z.string().trim().min(1).max(500),
});

export async function GET() {
  try {
    const replies = await db.reply.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({ replies });
  } catch {
    return NextResponse.json({ error: "gagal memuat balasan" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = ReplySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "balasan tidak valid" }, { status: 400 });
    }
    const reply = await db.reply.create({ data: parsed.data });
    return NextResponse.json({ reply }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "gagal menyimpan balasan" }, { status: 500 });
  }
}
