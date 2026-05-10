import { NextResponse } from "next/server";

export const runtime = "nodejs";

const tools = [
  {
    name: "internal_chat_status",
    description: "Devuelve el estado básico de la app interna de chat.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false
    }
  }
];

export async function GET() {
  return NextResponse.json({
    name: "rnaitoken-internal-chat-mcp",
    version: "0.1.0",
    transport: "http",
    note: "Endpoint placeholder para documentar el MCP del proyecto. Para producción se recomienda completar el protocolo JSON-RPC con @modelcontextprotocol/sdk.",
    tools
  });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));

  if (body?.method === "tools/list") {
    return NextResponse.json({ tools });
  }

  if (body?.method === "tools/call" && body?.params?.name === "internal_chat_status") {
    return NextResponse.json({
      content: [
        {
          type: "text",
          text: "La app interna de chat está disponible y lista para conectarse a OpenAI cuando OPENAI_API_KEY esté configurada."
        }
      ]
    });
  }

  return NextResponse.json(
    { error: "Método MCP no implementado en este scaffold" },
    { status: 501 }
  );
}
