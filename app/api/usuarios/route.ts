import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const role = user?.app_metadata?.role;
  if (role !== "admin") throw new Error("Acesso negado");
  return user;
}

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const admin = createAdminClient();
  const {
    data: { users },
    error,
  } = await admin.auth.admin.listUsers();
  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });

  const mapped = users.map((u) => ({
    id: u.id,
    email: u.email ?? "",
    nome: (u.user_metadata?.nome as string) ?? "",
    role: (u.app_metadata?.role as string) ?? "visualizador",
    created_at: u.created_at,
  }));

  return NextResponse.json(mapped);
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const { email, password, nome, role } = await req.json();
  const admin = createAdminClient();

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    user_metadata: { nome },
    app_metadata: { role },
    email_confirm: true,
  });

  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data.user, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const { id, nome, role } = await req.json();
  const admin = createAdminClient();

  const { data, error } = await admin.auth.admin.updateUserById(id, {
    user_metadata: { nome },
    app_metadata: { role },
  });

  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data.user);
}
