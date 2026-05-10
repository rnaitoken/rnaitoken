"use client";

import { FormEvent, useMemo, useRef, useState } from "react";
import type { ChatMessage, PermissionState } from "../lib/chat";

const permissionLabels: Record<keyof PermissionState, string> = {
  web: "Web",
  files: "Archivos",
  deploy: "Deploy",
  shell: "Terminal"
};

const initialMessages: ChatMessage[] = [
  {
    id: "welcome",
    role: "assistant",
    content:
      "Hola. Soy el bot interno de RN AI Token. Activa permisos, escribe una orden o prompt y te responderé con un plan seguro antes de ejecutar acciones sensibles.",
    createdAt: new Date().toISOString()
  }
];

function formatTime(value: string) {
  return new Intl.DateTimeFormat("es", {
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

export function ChatShell() {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [permissions, setPermissions] = useState<PermissionState>({
    web: true,
    files: false,
    deploy: false,
    shell: false
  });
  const formRef = useRef<HTMLFormElement>(null);

  const enabledPermissions = useMemo(
    () => Object.entries(permissions).filter(([, enabled]) => enabled).length,
    [permissions]
  );

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = message.trim();

    if (!trimmed || isLoading) {
      return;
    }

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmed,
      createdAt: new Date().toISOString()
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setMessage("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: messages.slice(-12),
          permissions
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error ?? "No se pudo contactar el bot");
      }

      setMessages([
        ...nextMessages,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.reply,
          createdAt: new Date().toISOString()
        }
      ]);
    } catch (error) {
      setMessages([
        ...nextMessages,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            error instanceof Error
              ? `Error: ${error.message}`
              : "Error desconocido al enviar el mensaje.",
          createdAt: new Date().toISOString()
        }
      ]);
    } finally {
      setIsLoading(false);
      formRef.current?.querySelector("textarea")?.focus();
    }
  }

  return (
    <main className="shell">
      <aside className="sidebar" aria-label="Panel de control del bot">
        <div className="brand">
          <div className="brandMark">RN</div>
          <div>
            <p className="eyebrow">Workspace interno</p>
            <h1>AI Command Chat</h1>
          </div>
        </div>

        <section className="card">
          <p className="eyebrow">Permisos activos</p>
          <h2>{enabledPermissions} / 4 módulos</h2>
          <div className="permissionGrid">
            {Object.entries(permissionLabels).map(([key, label]) => {
              const permission = key as keyof PermissionState;
              return (
                <label className="permission" key={permission}>
                  <input
                    checked={permissions[permission]}
                    onChange={(event) =>
                      setPermissions((current) => ({
                        ...current,
                        [permission]: event.target.checked
                      }))
                    }
                    type="checkbox"
                  />
                  <span>{label}</span>
                </label>
              );
            })}
          </div>
        </section>

        <section className="card muted">
          <p className="eyebrow">MCP</p>
          <p>
            Playwright MCP y Vercel MCP quedan documentados para conectarlos desde tu cliente MCP. El endpoint <code>/api/mcp</code> sirve como base del MCP propio.
          </p>
        </section>
      </aside>

      <section className="phone" aria-label="Chat interno">
        <header className="chatHeader">
          <div className="avatar">🤖</div>
          <div>
            <strong>RN AI Bot</strong>
            <span>{isLoading ? "escribiendo..." : "online"}</span>
          </div>
        </header>

        <div className="messages" role="log" aria-live="polite">
          {messages.map((item) => (
            <article className={`bubble ${item.role}`} key={item.id}>
              <p>{item.content}</p>
              <time>{formatTime(item.createdAt)}</time>
            </article>
          ))}
          {isLoading ? <div className="typing">● ● ●</div> : null}
        </div>

        <form className="composer" onSubmit={sendMessage} ref={formRef}>
          <textarea
            aria-label="Mensaje para el bot"
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                formRef.current?.requestSubmit();
              }
            }}
            placeholder="Escribe una orden, prompt o tarea interna..."
            rows={1}
            value={message}
          />
          <button disabled={isLoading || !message.trim()} type="submit">
            Enviar
          </button>
        </form>
      </section>
    </main>
  );
}
