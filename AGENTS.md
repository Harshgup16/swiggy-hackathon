# Swiggy Builders Club MCP Rules

Always consult Swiggy Builders Club authoritative docs before writing or changing Swiggy MCP code:

- Index: https://mcp.swiggy.com/builders/llms.txt
- Full text: https://mcp.swiggy.com/builders/llms-full.txt
- Per-page markdown: append `.md` to any `https://mcp.swiggy.com/builders/docs/...` URL
- Tool schemas: `/docs/reference/{food,instamart,dineout,scenes}/{tool}.md`
- Error codes: `/docs/reference/errors.md`
- Auth flow: `/docs/start/authenticate.md`
- Protocol: `/docs/reference/protocol.md`

Rules:
1. Before recommending or using a tool name, parameter, error code, rate limit, or auth flow, fetch the relevant `.md` doc and verify.
2. Never invent tool names or parameters. If the docs don't cover it, say so and ask.
3. Prefer `.md` page fetches over `llms-full.txt` when you know the exact area.
4. Swiggy Food MCP endpoint: `POST https://mcp.swiggy.com/food` (20 verified tools).
5. Always read tool payloads from `structuredContent` (check both `isError: true` and `success === false`). Never `JSON.parse(content[0].text)` directly.
6. Never auto-retry `place_food_order` (not idempotent). Enforce explicit user confirmation and the ₹1000 Builders Club cart cap.
7. Do not persist Swiggy PII/tokens in plaintext logs (DPDP 2023).

