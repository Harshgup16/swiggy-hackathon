import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

export interface SwiggyToolError extends Error {
  reportId?: string;
  reportHint?: string;
  isAuthError?: boolean;
  isRateLimited?: boolean;
}

/**
 * Spec-compliant reader for Swiggy MCP tool results.
 * Always prefers `structuredContent`; falls back to parsing the JSON envelope
 * from `content` only when `structuredContent` is missing/empty.
 * Ref: https://mcp.swiggy.com/builders/docs/build/read-tool-results.md
 */
export function readToolData<T = Record<string, unknown>>(
  result: CallToolResult
): T {
  const structured = result.structuredContent as
    | Record<string, unknown>
    | undefined;
  const textBlock = result.content?.find((b) => b.type === "text");
  const text = textBlock && textBlock.type === "text" ? textBlock.text : undefined;

  let envelope: Record<string, unknown> | undefined;
  if (text) {
    try {
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed === "object") {
        envelope = parsed as Record<string, unknown>;
      }
    } catch {
      // Prose summary — not machine-readable JSON
    }
  }

  const isFailed = (payload?: Record<string, unknown>) =>
    payload?.success === false && payload?.error != null;

  if (result.isError || isFailed(structured) || isFailed(envelope)) {
    const rawErr = (structured?.error ?? envelope?.error) as
      | string
      | { message?: string; reportId?: string; reportHint?: string }
      | undefined;
    const message =
      (typeof rawErr === "object" ? rawErr?.message : rawErr) ??
      text ??
      "Swiggy MCP tool call failed";
    const err = new Error(message) as SwiggyToolError;
    if (typeof rawErr === "object" && rawErr) {
      err.reportId = rawErr.reportId;
      err.reportHint = rawErr.reportHint;
    }
    throw err;
  }

  if (structured && Object.keys(structured).length > 0) {
    return structured as T;
  }

  if (envelope) {
    const { success: _s, message: _m, data, ...siblings } = envelope;
    if (data === undefined) return siblings as T;
    if (data && typeof data === "object" && !Array.isArray(data)) {
      return { ...siblings, ...(data as Record<string, unknown>) } as T;
    }
    return data as T;
  }

  throw new Error("Swiggy MCP tool result has no machine-readable payload");
}

