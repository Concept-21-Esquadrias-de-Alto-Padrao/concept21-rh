"use client";

import { Check, Plus, X } from "lucide-react";
import { useMemo, useState } from "react";

import { DataTable, type DataTableColumn } from "@/modules/hr/components/DataTable";
import { DocumentEditor } from "@/modules/hr/components/DocumentEditor";
import { EmptyState } from "@/modules/hr/components/EmptyState";
import { ErrorState } from "@/modules/hr/components/ErrorState";
import { LoadingState } from "@/modules/hr/components/LoadingState";
import { PageHeader } from "@/modules/hr/components/PageHeader";
import { SectionCard } from "@/modules/hr/components/SectionCard";
import { SignedDocumentLink } from "@/modules/hr/components/SignedDocumentLink";
import { StatusBadge } from "@/modules/hr/components/StatusBadge";
import { useAsyncResource } from "@/modules/hr/hooks/useAsyncResource";
import {
  approveEmployeeDocument,
  listDocumentTypes,
  listEmployeeDocuments,
  rejectEmployeeDocument,
} from "@/modules/hr/services/documents.service";
import { listEmployees } from "@/modules/hr/services/employees.service";
import type { DocumentType, Employee, EmployeeDocument } from "@/modules/hr/types";
import { toUserFriendlyErrorMessage } from "@/modules/hr/utils/errors";
import { formatDate, formatFileSize } from "@/modules/hr/utils/format";
import { documentStatusLabels } from "@/modules/hr/utils/status";

interface DocumentsPageData {
  documents: EmployeeDocument[];
  employees: Employee[];
  documentTypes: DocumentType[];
}

async function loadDocumentsPageData(): Promise<DocumentsPageData> {
  const [documents, employees, documentTypes] = await Promise.all([
    listEmployeeDocuments(),
    listEmployees({}),
    listDocumentTypes(),
  ]);

  return { documents, employees, documentTypes };
}

export function DocumentsPage() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const { data, loading, error, reload } = useAsyncResource(loadDocumentsPageData);

  const columns = useMemo<Array<DataTableColumn<EmployeeDocument>>>(
    () => [
      {
        key: "employee",
        header: "Colaborador",
        render: (document) => (
          <div>
            <p className="font-medium text-zinc-950">{document.employee?.full_name ?? "-"}</p>
            <p className="font-mono text-xs text-zinc-500">{document.employee?.employee_number}</p>
          </div>
        ),
      },
      {
        key: "type",
        header: "Documento",
        render: (document) => document.document_type?.name ?? "-",
      },
      {
        key: "expiration",
        header: "Validade",
        render: (document) => formatDate(document.expiration_date),
      },
      {
        key: "status",
        header: "Status",
        render: (document) => (
          <StatusBadge
            label={documentStatusLabels[document.status] ?? document.status}
            status={document.status}
          />
        ),
      },
      {
        key: "file",
        header: "Arquivo",
        render: (document) => (
          <div>
            <p className="text-xs text-zinc-500">{formatFileSize(document.file_size_bytes)}</p>
            <SignedDocumentLink document={document} />
          </div>
        ),
      },
      {
        key: "actions",
        header: "Ações",
        render: (document) => (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={async () => {
                setActionError(null);

                try {
                  await approveEmployeeDocument(document.id);
                  await reload();
                } catch (approveError) {
                  setActionError(toUserFriendlyErrorMessage(approveError, "Não foi possível aprovar o documento."));
                }
              }}
              className="grid h-9 w-9 place-items-center rounded-md border border-zinc-200 text-zinc-600 transition hover:border-emerald-200 hover:text-emerald-700"
              title="Aprovar"
            >
              <Check className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={async () => {
                const reason = window.prompt("Motivo da recusa");
                if (reason) {
                  setActionError(null);

                  try {
                    await rejectEmployeeDocument(document.id, reason);
                    await reload();
                  } catch (rejectError) {
                    setActionError(toUserFriendlyErrorMessage(rejectError, "Não foi possível recusar o documento."));
                  }
                }
              }}
              className="grid h-9 w-9 place-items-center rounded-md border border-zinc-200 text-zinc-600 transition hover:border-red-200 hover:text-red-600"
              title="Recusar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ),
      },
    ],
    [reload],
  );

  return (
    <div>
      <PageHeader
        eyebrow="Storage privado"
        title="Documentos"
        description="Controle de documentos dos colaboradores com validade, status, aprovação e abertura autenticada."
        actions={
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-2 rounded-md bg-[#f97316] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#ea580c]"
          >
            <Plus className="h-4 w-4" />
            Novo documento
          </button>
        }
      />

      {loading ? <LoadingState /> : null}
      {error ? <ErrorState message={error} /> : null}
      {actionError ? (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {actionError}
        </div>
      ) : null}

      {data ? (
        <SectionCard title="Documentos de RH" description={`${data.documents.length} documento(s)`}>
          <DataTable
            data={data.documents}
            columns={columns}
            getRowKey={(document) => document.id}
            emptyState={<EmptyState title="Nenhum documento enviado" />}
          />
        </SectionCard>
      ) : null}

      {drawerOpen && data && (
        <DocumentEditor
          employees={data.employees}
          documentTypes={data.documentTypes}
          onCancel={() => setDrawerOpen(false)}
          onSaved={async () => { setDrawerOpen(false); await reload(); }}
        />
      )}
    </div>
  );
}
