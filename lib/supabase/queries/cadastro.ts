import { createClient } from "@/lib/supabase/client";

export async function getCadastroList(
  search = "",
  page = 1,
  pageSize = 20
) {
  const supabase = createClient();
  let query = supabase
    .from("cadastro")
    .select("*", { count: "exact" })
    .order("nome")
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (search) {
    query = query.or(
      `nome.ilike.%${search}%,cpf_cnpj.ilike.%${search}%`
    );
  }

  return query;
}

export async function getCadastroNomes() {
  const supabase = createClient();
  return supabase.from("cadastro").select("id, nome").order("nome");
}
