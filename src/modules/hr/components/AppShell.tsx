"use client";

import { Bell, CalendarDays, FileText, GraduationCap, Landmark, LayoutDashboard, MoreHorizontal, Settings, UserPlus, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { PropsWithChildren } from "react";

import { CurrentUserMenu } from "@/modules/hr/components/CurrentUserMenu";
import { NotificationsBell } from "@/modules/hr/components/NotificationsBell";
import "./hr-workspace.css";

const primary = [
  { href: "/rh", label: "Painel", icon: LayoutDashboard },
  { href: "/rh/colaboradores", label: "Colaboradores", icon: Users },
  { href: "/rh/documentos", label: "Documentos", icon: FileText },
  { href: "/rh/ocorrencias", label: "Ocorrências", icon: Bell },
];

const secondary = [
  { href: "/rh/movimentacoes", label: "Admissões e desligamentos", icon: UserPlus },
  { href: "/rh/ferias-afastamentos", label: "Férias e afastamentos", icon: CalendarDays },
  { href: "/rh/treinamentos", label: "Treinamentos", icon: GraduationCap },
  { href: "/rh/folha-pagamento", label: "Folha de pagamento", icon: Landmark },
  { href: "/rh/configuracoes", label: "Configurações do RH", icon: Settings },
];

export function AppShell({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const pageLink = (item: (typeof primary)[number]) => {
    const active = pathname === item.href || (item.href !== "/rh" && pathname.startsWith(item.href + "/"));
    return (
      <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className="rh-nav-link">
        <item.icon size={17} aria-hidden="true" />{item.label}
      </Link>
    );
  };

  return (
    <div className="rh-workspace min-h-screen">
      <header className="rh-header">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="flex min-h-16 items-center justify-between gap-3">
            <Link href="/rh" aria-label="Concept21 · Painel de RH" className="flex min-w-0 items-center gap-3">
              <Image src="/brand/concept21-aluminium.png" width={660} height={104} alt="Concept21 Aluminium" unoptimized className="h-auto w-28 sm:w-40" />
              <span className="rounded-md border border-[#cbd8e3] bg-[#e6eef5] px-2 py-1 text-xs font-bold text-[#304b65]">RH</span>
            </Link>
            <div className="flex min-w-0 items-center gap-2"><NotificationsBell /><CurrentUserMenu /></div>
          </div>
          <nav aria-label="Navegação do RH" className="relative flex flex-wrap items-center gap-1 border-t border-[#edf1f4] py-2">
            {primary.map(pageLink)}
            <details key={pathname} className="rh-more">
              <summary className="rh-nav-link cursor-pointer"><MoreHorizontal size={17} aria-hidden="true" />Mais</summary>
              <div className="rh-nav-menu">{secondary.map(pageLink)}</div>
            </details>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6 lg:px-8 lg:py-7">{children}</main>
    </div>
  );
}
