"use client";

import { ArrowUpRight, CalendarClock, ChevronDown, FileClock, FileWarning, GraduationCap } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { HrDashboardAlertsData } from "@/modules/hr/services/hr-dashboard.service";
import { formatDate } from "@/modules/hr/utils/format";
import { ErrorState } from "./ErrorState";

const queues = [
  { key: "expiredDocuments", label: "Documentos vencidos", icon: FileWarning, tab: "documentos", overdue: true },
  { key: "expiringDocuments", label: "Documentos a vencer", icon: FileClock, tab: "documentos", overdue: false },
  { key: "expiredTrainings", label: "Treinamentos vencidos", icon: GraduationCap, tab: "treinamentos", overdue: true },
  { key: "expiringTrainings", label: "Treinamentos a vencer", icon: CalendarClock, tab: "treinamentos", overdue: false },
] as const;

type Queue = (typeof queues)[number]["key"];

export function DashboardPriorities({ data, loading, error }: {
  data: HrDashboardAlertsData | null;
  loading: boolean;
  error: string | null;
}) {
  const [selected, setSelected] = useState<Queue | null>(null);
  const [visibleCount, setVisibleCount] = useState(8);
  const current = queues.find((queue) => queue.key === selected);
  const items = current && data ? data.alerts[current.key] : [];
  return (
    <section className="rh-panel p-4 sm:p-5" aria-labelledby="rh-prioridades" aria-busy={loading}>
      <h2 id="rh-prioridades" className="rh-section-heading">Pendências do RH</h2>
      <p className="mt-1 text-sm text-slate-600">Abra uma lista para consultar os prazos. “A vencer” inclui os próximos 30 dias.</p>
      {error ? <ErrorState message={error} /> : (
        <>
          <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-3">
            {queues.map((queue) => {
              const count = data?.summary[queue.key];
              const expanded = selected === queue.key;
              return (
                <button key={queue.key} type="button" className="rh-queue" aria-expanded={expanded} aria-controls="rh-lista-pendencias"
                  disabled={loading || !data} onClick={() => { setSelected(expanded ? null : queue.key); setVisibleCount(8); }}>
                  <span className="flex items-center justify-between gap-2">
                    <span className={queue.overdue && count ? "text-[#943f52]" : "text-[#42647d]"}><queue.icon size={21} aria-hidden="true" /></span>
                    <ChevronDown aria-hidden="true" size={16} className={expanded ? "rotate-180" : "text-slate-500"} />
                  </span>
                  <span className="mt-3 block text-2xl font-semibold tabular-nums">{loading || count === undefined ? "—" : count}</span>
                  <span className="mt-1 block text-sm font-semibold">{queue.label}</span>
                </button>
              );
            })}
          </div>
          <div id="rh-lista-pendencias" hidden={!current || loading}>
            {current && !loading && (
              <section aria-label={current.label} className="mt-4 border-t border-slate-200 pt-4">
                <h3 className="font-semibold">{current.label}</h3>
                {items.length === 0 ? <p className="py-3 text-sm text-slate-600">Nenhuma pendência nesta lista com os filtros atuais.</p> : (
                  <ul className="divide-y divide-slate-100">
                    {items.slice(0, visibleCount).map((item) => (
                      <li key={item.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
                        <div className="min-w-0 break-words"><p className="font-medium">{item.employee}</p><p className="text-sm text-slate-600">{"document" in item ? item.document : item.training}</p></div>
                        <div className="flex items-center gap-3 text-sm"><time dateTime={item.expirationDate}>{formatDate(item.expirationDate)}</time>
                          {item.employeeId && <Link href={`/rh/colaboradores/${item.employeeId}?aba=${current.tab}`} className="rh-action" aria-label={`Abrir ficha de ${item.employee}`}>Abrir ficha <ArrowUpRight size={15} aria-hidden="true" /></Link>}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
                {items.length > visibleCount && <button type="button" className="rh-action" onClick={() => setVisibleCount(visibleCount + 8)}>Mostrar mais</button>}
              </section>
            )}
          </div>
        </>
      )}
    </section>
  );
}
