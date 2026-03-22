// scripts/create-admin.mjs
// Usage: node scripts/create-admin.mjs
// Env required: NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL), SUPABASE_SERVICE_ROLE_KEY
// Optional overrides: ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NOME

import { createClient } from "@supabase/supabase-js";

const url =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error(
    "ERROR: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env.local"
  );
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const email = process.env.ADMIN_EMAIL ?? "admin@boasafra.com";
const password = process.env.ADMIN_PASSWORD ?? "admin123456";
const nome = process.env.ADMIN_NOME ?? "Administrador";

const { data, error } = await supabase.auth.admin.createUser({
  email,
  password,
  user_metadata: { nome },
  app_metadata: { role: "admin" },
  email_confirm: true,
});

if (error) {
  console.error("Erro ao criar admin:", error.message);
  process.exit(1);
}

console.log("✓ Admin criado com sucesso:", data.user.email);
console.log("  ID:", data.user.id);
console.log("  Role:", data.user.app_metadata.role);
