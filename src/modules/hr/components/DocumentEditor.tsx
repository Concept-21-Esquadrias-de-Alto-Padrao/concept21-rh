"use client";

import { useState } from "react";
import { DrawerForm } from "./DrawerForm";
import { FileUploadField } from "./FileUploadField";
import { fieldClassName, FormField } from "./FormField";
import { useAsyncResource } from "@/modules/hr/hooks/useAsyncResource";
import { listDocumentTypes, uploadEmployeeDocument } from "@/modules/hr/services/documents.service";
import type { DocumentType, Employee } from "@/modules/hr/types";
import { toUserFriendlyErrorMessage } from "@/modules/hr/utils/errors";

interface DocumentEditorProps {
  employees?: Employee[];
  fixedEmployee?: Employee;
  documentTypes?: DocumentType[];
  onCancel: () => void;
  onSaved: () => Promise<void>;
}

export function DocumentEditor({ employees = [], fixedEmployee, documentTypes, onCancel, onSaved }: DocumentEditorProps) {
  const options = useAsyncResource(async () => documentTypes ?? listDocumentTypes());
  const types = documentTypes ?? options.data;
  const [employeeId, setEmployeeId] = useState(fixedEmployee?.id ?? "");
  const [documentTypeId, setDocumentTypeId] = useState("");
  const [issueDate, setIssueDate] = useState("");
  const [expirationDate, setExpirationDate] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function submitDocument(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError(null);

    try {
      if (!employeeId || !documentTypeId) {
        throw new Error("Colaborador e tipo de documento são obrigatórios.");
      }

      if (fixedEmployee && !file) throw new Error("Selecione o arquivo que deseja anexar.");

      await uploadEmployeeDocument({
        employeeId,
        documentTypeId,
        file: file ?? undefined,
        issueDate: issueDate || undefined,
        expirationDate: expirationDate || undefined,
        notes: notes || undefined,
      });

      await onSaved();
    } catch (submitError) {
      setFormError(toUserFriendlyErrorMessage(submitError, "Não foi possível salvar o documento."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <DrawerForm
      open
      title={fixedEmployee ? "Anexar documento" : "Novo documento"}
      description={fixedEmployee ? undefined : "Cadastre o documento e anexe um arquivo agora ou depois."}
      onClose={() => { if (!saving) onCancel(); }}
    >
      <form onSubmit={submitDocument} className="space-y-4">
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
          <FormField label="Colaborador" required htmlFor="doc-employee">
            <select id="doc-employee"
              className={fieldClassName}
              value={employeeId}
              onChange={(event) => setEmployeeId(event.target.value)}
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

        <FormField label="Tipo de documento" required htmlFor="doc-type">
          <select id="doc-type"
            className={fieldClassName}
            value={documentTypeId}
            onChange={(event) => setDocumentTypeId(event.target.value)}
          >
            <option value="">Selecione</option>
            {types?.map((documentType) => (
              <option key={documentType.id} value={documentType.id}>
                {documentType.name}
              </option>
            ))}
          </select>
        </FormField>

        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="Data de emissão" htmlFor="doc-issued">
            <input id="doc-issued"
              type="date"
              className={fieldClassName}
              value={issueDate}
              onChange={(event) => setIssueDate(event.target.value)}
            />
          </FormField>
          <FormField label="Data de validade" htmlFor="doc-expires">
            <input id="doc-expires"
              type="date"
              className={fieldClassName}
              value={expirationDate}
              onChange={(event) => setExpirationDate(event.target.value)}
            />
          </FormField>
        </div>

        <FileUploadField
          label={fixedEmployee ? "Arquivo" : "Arquivo (opcional)"}
          file={file}
          accept=".pdf,.jpg,.jpeg,.png,.docx,.xlsx"
          hint="PDF, imagem, DOCX ou XLSX até 15 MB"
          onChange={setFile}
        />

        <FormField label="Observações" htmlFor="doc-notes">
          <textarea id="doc-notes"
            className={`${fieldClassName} min-h-24`}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
        </FormField>

        <div className="flex justify-end gap-2 border-t border-zinc-200 pt-5">
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving || !types}
            className="rh-action rh-action-primary disabled:opacity-60"
          >
            {saving ? "Salvando..." : "Salvar documento"}
          </button>
        </div>
      </form>
    </DrawerForm>
  );
}
