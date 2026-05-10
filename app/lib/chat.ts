import { z } from "zod";

export const permissionSchema = z.object({
  web: z.boolean().default(false),
  files: z.boolean().default(false),
  deploy: z.boolean().default(false),
  shell: z.boolean().default(false)
});

export const chatMessageSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(8000),
  createdAt: z.string()
});

export const chatRequestSchema = z.object({
  message: z.string().min(1).max(8000),
  history: z.array(chatMessageSchema).max(20).default([]),
  permissions: permissionSchema.default({})
});

export type PermissionState = z.infer<typeof permissionSchema>;
export type ChatMessage = z.infer<typeof chatMessageSchema>;

export function buildDeveloperInstruction(permissions: PermissionState) {
  const enabled = Object.entries(permissions)
    .filter(([, isEnabled]) => isEnabled)
    .map(([name]) => name);

  return [
    "Eres un asistente interno para RN AI Token con una interfaz tipo mensajería.",
    "Responde en español claro, con pasos accionables y con advertencias de seguridad cuando proceda.",
    "No afirmes que has ejecutado acciones externas si solo has generado instrucciones.",
    "Permisos declarados por el usuario para esta conversación: " +
      (enabled.length ? enabled.join(", ") : "ninguno"),
    "Si una tarea requiere permisos no activados, pide activarlos antes de continuar.",
    "No ejecutes comandos destructivos, despliegues, compras, transferencias, cambios legales o acciones irreversibles sin confirmación explícita."
  ].join("\n");
}

export function toOpenAIInput(history: ChatMessage[], message: string) {
  return [
    ...history.map((item) => ({
      role: item.role,
      content: item.content
    })),
    { role: "user" as const, content: message }
  ];
}
