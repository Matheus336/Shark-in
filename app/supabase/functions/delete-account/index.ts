import { createClient } from "npm:@supabase/supabase-js@2";

Deno.serve(async (request) => {
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const authorization = request.headers.get("Authorization");
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return Response.json({ error: "Authentication required" }, { status: 401 });

  const url = Deno.env.get("SUPABASE_URL");
  const rawSecretKeys = Deno.env.get("SUPABASE_SECRET_KEYS");
  const legacyServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const secretKey = rawSecretKeys ? (JSON.parse(rawSecretKeys) as Record<string, string>).default : legacyServiceKey;
  if (!url || !secretKey) return Response.json({ error: "Supabase admin credentials are not configured" }, { status: 500 });

  const admin = createClient(url, secretKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data: { user }, error: authError } = await admin.auth.getUser(token);
  if (authError || !user) return Response.json({ error: "Invalid session" }, { status: 401 });

  while (true) {
    const { data: files, error: listError } = await admin.storage.from("post-images").list(user.id, { limit: 100 });
    if (listError) return Response.json({ error: listError.message }, { status: 500 });
    if (!files?.length) break;
    const { error } = await admin.storage.from("post-images").remove(files.map((file: { name: string }) => `${user.id}/${file.name}`));
    if (error) return Response.json({ error: error.message }, { status: 500 });
    if (files.length < 100) break;
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
  if (deleteError) return Response.json({ error: deleteError.message }, { status: 500 });
  return Response.json({ deleted: true });
});
