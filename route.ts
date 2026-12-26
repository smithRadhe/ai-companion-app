import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.redirect(new URL("/login", request.url));
  const character = await prisma.character.findFirst({ where: { id: params.id, userId: session.user.id }, select: { id: true } });
  if (!character) return NextResponse.json({ error: "Character not found" }, { status: 404 });
  const form = await request.formData();
  const prompt = String(form.get("prompt") || "").trim().slice(0, 6000);
  if (!prompt) return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "Add GEMINI_API_KEY to Vercel Environment Variables." }, { status: 503 });
  try {
    const ai = new GoogleGenAI({ apiKey });
    const result = await ai.models.generateContent({
      model: process.env.GEMINI_IMAGE_MODEL || "gemini-2.0-flash-preview-image-generation",
      contents: prompt,
      config: { responseModalities: ["TEXT", "IMAGE"] },
    });
    const parts = result.candidates?.[0]?.content?.parts || [];
    const imagePart = parts.find((part: any) => part.inlineData?.data);
    if (!imagePart?.inlineData?.data) return NextResponse.json({ error: "The image model returned no image. Check that your Gemini account has access to the configured image model." }, { status: 502 });
    const mimeType = imagePart.inlineData.mimeType || "image/png";
    const dataUrl = `data:${mimeType};base64,${imagePart.inlineData.data}`;
    return new NextResponse(`<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Generated portrait</title><style>body{font:16px system-ui;background:#e9edef;margin:0;padding:24px;color:#17252c}.card{max-width:760px;margin:auto;background:white;padding:24px;border-radius:18px}img{display:block;max-width:100%;max-height:75vh;margin:16px auto;border-radius:12px}a{display:inline-block;background:#008069;color:white;padding:12px 18px;border-radius:9px;text-decoration:none}</style></head><body><main class="card"><h1>Generated character portrait</h1><img src="${dataUrl}" alt="Generated character portrait"><a download="character-portrait.png" href="${dataUrl}">Download portrait</a> <a href="/characters/${params.id}">Back to character</a></main></body></html>`, { headers: { "content-type": "text/html; charset=utf-8" } });
  } catch (error) {
    console.error("Portrait generation failed", error);
    return NextResponse.json({ error: "Portrait generation failed. Check GEMINI_IMAGE_MODEL and Gemini API access." }, { status: 502 });
  }
}
