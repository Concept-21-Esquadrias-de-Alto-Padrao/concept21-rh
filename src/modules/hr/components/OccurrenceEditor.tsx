"use client";

import { useState } from "react";
import { DrawerForm } from "./DrawerForm";
import { fieldClassName, FormField } from "./FormField";
import { useAsyncResource } from "@/modules/hr/hooks/useAsyncResource";
import { createOccurrence, listOccurrenceTypes, updateOccurrence } from "@/modules/hr/services/occurrences.service";
import type { Employee, EmployeeOccurrence, OccurrenceStatus, OccurrenceType, OccurrenceVisibility } from "@/modules/hr/types";
import { toUserFriendlyErrorMessage } from "@/modules/hr/utils/errors";

interface OccurrenceEditorProps {
  employees?: Employee[];
  fixedEmployee?: Employee;
  occurrenceTypes?: OccurrenceType[];
  editingOccurrence?: EmployeeOccurrence | null;
  onCancel: () => void;
  onSaved: () => Promise<void>;
}

export function OccurrenceEditor({
  employees = [], fixedEmployee, occurrenceTypes, editingOccurrence, onCancel, onSaved,
}: OccurrenceEditorProps) {
  const options = useAsyncResource(async () => occurrenceTypes ?? listOccurrenceTypes());
  const types = occurrenceTypes ?? options.data;
  const [form, setForm] = useState<Record<string, string>>((): Record<string, string> => {
    const occurrence = editingOccurrence;
    if (!occurrence) return { employee_id: fixedEmployee?.id ?? "", visibility: "restricted", status: "open" };
    return {
      employee_id: occurrence.employee_id,
      occurrence_type_id: occurrence.occurrence_type_id,
      title: occurrence.title,
      description: occurrence.description,
      start_date: occurrence.start_date ?? occurrence.occurred_at.slice(0, 10),
      end_date: occurrence.end_date ?? "",
      total_days: occurrence.total_days ? String(occurrence.total_days) : "",
      justification_summary: occurrence.justification_summary ?? "",
      occurred_at: occurrence.occurred_at.slice(0, 16),
      visibility: occurrence.visibility ?? "restricted",
      status: occurrence.status ?? "open",
      internal_notes: occurrence.internal_notes ?? "",
      notes: occurrence.notes ?? "",
    };
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  function setField(key: string, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError(null);

    try {
      if (!form.employee_id || !form.occurrence_type_id || !form.title || !form.description) {
        throw new Error("Colaborador, tipo, título e descrição são obrigatórios.");
      }

      const selectedType = types?.find((type) => type.id === form.occurrence_type_id);
      const selectedEmployee = fixedEmployee ?? employees.find((employee) => employee.id === form.employee_id);
      const startDate = form.start_date || form.occurred_at?.slice(0, 10) || new Date().toISOString().slice(0, 10);

      const payload = {
        employee_id: form.employee_id,
        occurrence_type_id: form.occurrence_type_id,
        occurrence_category_id: selectedType?.occurrence_category_id,
        department_id: selectedEmployee?.department_id,
        title: form.title,
        description: form.description,
        occurred_at: form.occurred_at || `${startDate}T12:00:00`,
        start_date: startDate,
        end_date: form.end_date,
        total_days: form.total_days ? Number(form.total_days) : undefined,
        justification_summary: form.justification_summary,
        internal_notes: form.internal_notes,
        status: (form.status || "open") as OccurrenceStatus,
        visibility: (form.visibility || "restricted") as OccurrenceVisibility,
        notes: form.notes,
      };

      if (editingOccurrence) {
        await updateOccurrence(editingOccurrence.id, payload);
      } else {
        await createOccurrence(payload);
      }

      await onSaved();
    } catch (submitError) {
      setFormError(toUserFriendlyErrorMessage(submitError, "Não foi possível salvar."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <DrawerForm
      open
      title={editingOccurrence ? "Editar ocorrência" : "Registrar ocorrência"}
      onClose={() => { if (!saving) onCancel(); }}
    >
      <form onSubmit={submit} className="space-y-4">
        {options.error && <p role="alert" className="text-sm text-red-700">{options.error}</p>}
        {formError ? (
          <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {formError}
          </div>
        ) : null}

        {fixedEmployee ? (
          <FormField label="Colaborador" htmlFor="fixed-employee">
            <input id="fixed-employee" className={fieldClassName} readOnly value={fixedEmployee.full_name} />
          </FormField>
        ) : (
          <FormField label="Colaborador" required htmlFor="occ-employee">
            <select id="occ-employee"
              className={fieldClassName}
              value={form.employee_id ?? ""}
              onChange={(event) => setField("employee_id", event.target.value)}
            >
              <option value="">Selecione</option>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.full_name}
                </option>
              ))}
            </select>
          </FormField>
        )}

        <FormField label="Tipo de ocorrência" required htmlFor="occ-type">
          <select id="occ-type"
            className={fieldClassName}
            value={form.occurrence_type_id ?? ""}
            onChange={(event) => setField("occurrence_type_id", event.target.value)}
          >
            <option value="">Selecione</option>
            {types?.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Título" required htmlFor="occ-title">
          <input id="occ-title"
            className={fieldClassName}
            value={form.title ?? ""}
            onChange={(event) => setField("title", event.target.value)}
          />
        </FormField>

        <FormField label="Descrição" required htmlFor="occ-description">
          <textarea id="occ-description"
            className={`${fieldClassName} min-h-32`}
            value={form.description ?? ""}
            onChange={(event) => setField("description", event.target.value)}
          />
        </FormField>

        <div className="grid gap-4 md:grid-cols-3">
          <FormField label="Data inicial" htmlFor="occ-start">
            <input id="occ-start"
              type="date"
              className={fieldClassName}
              value={form.start_date ?? ""}
              onChange={(event) => setField("start_date", event.target.value)}
            />
          </FormField>
          <FormField label="Data final" htmlFor="occ-end">
            <input id="occ-end"
              type="date"
              className={fieldClassName}
              value={form.end_date ?? ""}
              onChange={(event) => setField("end_date", event.target.value)}
            />
          </FormField>
          <FormField label="Quantidade de dias" htmlFor="occ-day-count">
            <input id="occ-day-count"
              type="number"
              min="1"
              className={fieldClassName}
              value={form.total_days ?? ""}
              onChange={(event) => setField("total_days", event.target.value)}
            />
          </FormField>
        </div>

        <FormField label="Justificativa resumida" htmlFor="occ-reason">
          <textarea id="occ-reason"
            className={`${fieldClassName} min-h-20`}
            value={form.justification_summary ?? ""}
            onChange={(event) => setField("justification_summary", event.target.value)}
          />
        </FormField>

        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="Data da ocorrência" htmlFor="occ-date">
            <input id="occ-date"
              type="datetime-local"
              className={fieldClassName}
              value={form.occurred_at ?? ""}
              onChange={(event) => setField("occurred_at", event.target.value)}
            />
          </FormField>
          <FormField label="Visibilidade" htmlFor="occ-visibility">
            <select id="occ-visibility"
              className={fieldClassName}
              value={form.visibility ?? "restricted"}
              onChange={(event) => setField("visibility", event.target.value)}
            >
              <option value="restricted">Restrita</option>
              <option value="manager">Gestor</option>
              <option value="employee">Colaborador</option>
              <option value="public_internal">Interna pública</option>
            </select>
          </FormField>
        </div>

        <FormField label="Status" htmlFor="occ-status">
          <select id="occ-status"
            className={fieldClassName}
            value={form.status ?? "open"}
            onChange={(event) => setField("status", event.target.value)}
          >
            <option value="open">Aberta</option>
            <option value="in_review">Em análise</option>
            <option value="approved">Aprovada</option>
            <option value="rejected">Recusada</option>
            <option value="closed">Fechada</option>
            <option value="cancelled">Cancelada</option>
          </select>
        </FormField>

        <FormField label="Observações internas" htmlFor="occ-internal-notes">
          <textarea id="occ-internal-notes"
            className={`${fieldClassName} min-h-20`}
            value={form.internal_notes ?? ""}
            onChange={(event) => setField("internal_notes", event.target.value)}
          />
        </FormField>

        <FormField label="Observações gerais" htmlFor="occ-notes">
          <textarea id="occ-notes"
            className={`${fieldClassName} min-h-24`}
            value={form.notes ?? ""}
            onChange={(event) => setField("notes", event.target.value)}
          />
        </FormField>

        <div className="flex justify-end gap-2 border-t border-zinc-200 pt-5">
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving || !types}
            className="rh-action rh-action-primary disabled:opacity-60"
          >
            {saving ? "Salvando..." : editingOccurrence ? "Salvar alterações" : "Salvar ocorrência"}
          </button>
        </div>
      </form>
    </DrawerForm>
  );
}
