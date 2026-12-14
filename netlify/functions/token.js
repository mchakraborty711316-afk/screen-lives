import { AccessToken } from "livekit-server-sdk";

export default async (req) => {
  if (req.method !== "POST") return new Response("POST only", { status: 405 });
  const { key, role } = await req.json().catch(() => ({}));
  const e = process.env;
  const host = role === "host";
  const expected = host ? e.HOST_KEY : e.VIEW_KEY;
  if (!expected || key !== expected) return new Response("ভুল পাসওয়ার্ড", { status: 401 });
  const at = new AccessToken(e.LIVEKIT_API_KEY, e.LIVEKIT_API_SECRET, {
    identity: host ? "phone" : "viewer-" + crypto.randomUUID(), ttl: "6h" });
  at.addGrant({ room: "screen", roomJoin: true, canPublish: host, canSubscribe: !host });
  return Response.json({ url: e.LIVEKIT_URL, token: await at.toJwt() });
};
