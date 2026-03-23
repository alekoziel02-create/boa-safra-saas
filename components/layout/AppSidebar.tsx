"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Leaf, Users, Database, BarChart3, Map, LogOut } from "lucide-react";
import { toast } from "sonner";

const navItems = [
  { href: "/dados/cadastro", label: "Cadastro", icon: Database },
  { href: "/dados/integrado", label: "Integrado", icon: BarChart3 },
  { href: "/dados/campo", label: "Campo", icon: Map },
];

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { isAdmin } = useAuth();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    toast.success("Sessão encerrada");
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="w-60 min-h-screen bg-white border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5">
        <div className="w-9 h-9 bg-green-agro-700 rounded-lg flex items-center justify-center">
          <Leaf className="w-5 h-5 text-white" />
        </div>
        <span className="text-base font-extrabold tracking-tight text-gray-900">
          Boa Safra
        </span>
      </div>
      <div className="h-px bg-green-100 mx-3 my-2" />

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "border-l-[3px] border-green-agro-700 pl-2 bg-green-50 font-semibold text-green-agro-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors duration-150 rounded-lg"
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          );
        })}

        {isAdmin && (
          <Link
            href="/usuarios"
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
              pathname.startsWith("/usuarios")
                ? "border-l-[3px] border-green-agro-700 pl-2 bg-green-50 font-semibold text-green-agro-700"
                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors duration-150 rounded-lg"
            )}
          >
            <Users className="w-4 h-4" />
            Usuários
          </Link>
        )}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-gray-100">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm text-red-400 hover:text-red-500 hover:bg-red-50 transition-colors duration-150"
        >
          <LogOut className="w-4 h-4" />
          Sair
        </button>
      </div>
    </aside>
  );
}
