import crypto from "node:crypto";

/**
 * OAuth 2.1 with PKCE + Dynamic Client Registration (RFC 7591) for Swiggy MCP.
 * Ref: https://mcp.swiggy.com/builders/docs/start/authenticate.md
 *
 * Security / DPDP 2023: Tokens stay strictly in server memory (never plaintext disk logs).
 */
export interface StoredTokenSession {
  accessToken: string;
  refreshToken?: string;
  expiresAt: number; // epoch ms
  scope?: string;
}

interface PendingPkceState {
  codeVerifier: string;
  clientId: string;
  redirectUri: string;
  createdAt: number;
}

const globalOAuth = globalThis as typeof globalThis & {
  __swiggyOAuthSession?: StoredTokenSession | null;
  __swiggyPendingPkce?: Map<string, PendingPkceState>;
};

const OAUTH_BASE =
  process.env.SWIGGY_OAUTH_BASE_URL ?? "https://mcp.swiggy.com";
const DEFAULT_REDIRECT =
  process.env.SWIGGY_OAUTH_REDIRECT_URI ??
  "http://localhost:3000/auth/swiggy/callback";

function pendingMap(): Map<string, PendingPkceState> {
  if (!globalOAuth.__swiggyPendingPkce) {
    globalOAuth.__swiggyPendingPkce = new Map();
  }
  return globalOAuth.__swiggyPendingPkce;
}

export function getTokenSession(): StoredTokenSession | null {
  return globalOAuth.__swiggyOAuthSession ?? null;
}

export function clearTokenSession() {
  globalOAuth.__swiggyOAuthSession = null;
}

export async function startSwiggyOAuthFlow(
  redirectUri = DEFAULT_REDIRECT
): Promise<{ authorizeUrl: string; state: string }> {
  // 1. Dynamic Client Registration (RFC 7591)
  const dcrRes = await fetch(`${OAUTH_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_name: "Swiggy Squad Prototype",
      redirect_uris: [redirectUri],
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
      token_endpoint_auth_method: "none",
    }),
  });
  if (!dcrRes.ok) {
    throw new Error(`Swiggy DCR failed (${dcrRes.status})`);
  }
  const dcr = (await dcrRes.json()) as { client_id: string };

  // 2. Generate PKCE S256 verifier + challenge
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");
  const state = crypto.randomBytes(16).toString("base64url");

  pendingMap().set(state, {
    codeVerifier,
    clientId: dcr.client_id,
    redirectUri,
    createdAt: Date.now(),
  });

  const params = new URLSearchParams({
    response_type: "code",
    client_id: dcr.client_id,
    redirect_uri: redirectUri,
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
    state,
    scope: "mcp:tools",
  });

  return {
    authorizeUrl: `${OAUTH_BASE}/auth/authorize?${params.toString()}`,
    state,
  };
}

export async function exchangeSwiggyCode(
  code: string,
  state: string
): Promise<StoredTokenSession> {
  const pending = pendingMap().get(state);
  if (!pending) {
    throw new Error("Invalid or expired OAuth state parameter");
  }
  pendingMap().delete(state);

  const tokenRes = await fetch(`${OAUTH_BASE}/auth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "authorization_code",
      code,
      code_verifier: pending.codeVerifier,
      redirect_uri: pending.redirectUri,
    }),
  });
  if (!tokenRes.ok) {
    throw new Error(`Token exchange failed (${tokenRes.status})`);
  }
  const data = (await tokenRes.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in: number;
    scope?: string;
  };
  const session: StoredTokenSession = {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: Date.now() + data.expires_in * 1000,
    scope: data.scope,
  };
  globalOAuth.__swiggyOAuthSession = session;
  return session;
}

export async function refreshSwiggyToken(): Promise<StoredTokenSession> {
  const current = getTokenSession();
  if (!current?.refreshToken) {
    throw new Error("No refresh token available; re-authenticate required");
  }
  const res = await fetch(`${OAUTH_BASE}/auth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "refresh_token",
      refresh_token: current.refreshToken,
    }),
  });
  if (!res.ok) {
    clearTokenSession();
    throw new Error(`Token refresh failed (${res.status})`);
  }
  const data = (await res.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in: number;
    scope?: string;
  };
  // Refresh token rotates — always store the latest one.
  const next: StoredTokenSession = {
    accessToken: data.access_token,
    refreshToken: data.refresh_token ?? current.refreshToken,
    expiresAt: Date.now() + data.expires_in * 1000,
    scope: data.scope ?? current.scope,
  };
  globalOAuth.__swiggyOAuthSession = next;
  return next;
}

export async function getValidAccessToken(): Promise<string | null> {
  const session = getTokenSession();
  if (!session) return null;
  // Proactively refresh when <= 60s remain
  if (session.expiresAt - Date.now() <= 60_000) {
    try {
      const refreshed = await refreshSwiggyToken();
      return refreshed.accessToken;
    } catch {
      return null;
    }
  }
  return session.accessToken;
}

