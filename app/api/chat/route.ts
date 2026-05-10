import OpenAI from "openai";
import { NextResponse } from "next/server";
import {
  buildDeveloperInstruction,
  chatRequestSchema,
  toOpenAIInput
} from "../../lib/chat";

export const runtime = "nodejs";

const fallbackMessage =
  "Modo demo activo: configura OPENAI_API_KEY en Vercel o en .env.local para recibir respuestas reales del modelo. Ya tengo la estructura de chat, permisos y API lista para conectarse.";

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = chatRequestSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Solicitud inválida", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ reply: fallbackMessage, demo: true });
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const model = process.env.OPENAI_MODEL ?? "gpt-5";

  const response = await client.responses.create({
    model,
    instructions: buildDeveloperInstruction(parsed.data.permissions),
    input: toOpenAIInput(parsed.data.history, parsed.data.message)
  });

  return NextResponse.json({ reply: response.output_text, model });
}
