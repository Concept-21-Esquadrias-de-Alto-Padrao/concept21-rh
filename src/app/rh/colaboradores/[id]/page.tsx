import { EmployeeProfilePage } from "@/modules/hr/pages/EmployeeProfilePage";

export default async function EmployeeProfileRoute({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ aba?: string | string[] }>;
}) {
  const [{ id }, { aba }] = await Promise.all([params, searchParams]);
  const tab = aba === "documentos" ? "documents" : aba === "treinamentos" ? "trainings" : "personal";
  return <EmployeeProfilePage key={id + tab} employeeId={id} initialTab={tab} />;
}
