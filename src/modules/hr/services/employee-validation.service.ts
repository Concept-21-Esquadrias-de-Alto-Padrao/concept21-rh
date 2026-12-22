import { getHrSupabaseClient } from "@/modules/hr/services/service-utils";
import { type EmployeeRegistrationFields, validateRequiredEmployeeFields } from "@/modules/hr/utils/validation";

export async function assertValidEmployeeRegistration(employee: EmployeeRegistrationFields) {
  let cpfMayBePending = false;
  if (!employee.cpf?.trim() && employee.employment_type_id) {
    const { data, error } = await getHrSupabaseClient()
      .from("employment_types")
      .select("cpf_optional")
      .eq("id", employee.employment_type_id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    cpfMayBePending = data?.cpf_optional === true;
  }

  const validation = validateRequiredEmployeeFields(employee, cpfMayBePending);
  if (!validation.valid) throw new Error(validation.errors.join(" "));
}
