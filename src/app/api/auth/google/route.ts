// Google OAuth stub. Real OAuth requires GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET
// server-side secrets which are not configured in this environment. This route
// documents the intended flow and returns a clear error so the UI can react.
export async function GET() {
  const configured = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  if (!configured) {
    return Response.json(
      {
        error:
          "Google login is not configured on this server. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to enable it.",
      },
      { status: 501 }
    );
  }
  return Response.json({ error: "Not implemented" }, { status: 501 });
}
