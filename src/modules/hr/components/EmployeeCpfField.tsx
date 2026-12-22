import { useId } from "react";

import { fieldClassName, FormField } from "@/modules/hr/components/FormField";
import type { EmploymentType } from "@/modules/hr/types";

interface EmployeeCpfFieldProps {
  employmentType?: EmploymentType;
  hasRegisteredCpf?: boolean;
  value?: string | null;
  onChange: (value: string) => void;
}

export function EmployeeCpfField({ employmentType, hasRegisteredCpf, value, onChange }: EmployeeCpfFieldProps) {
  const id = useId();
  const optional = employmentType?.cpf_optional === true && !hasRegisteredCpf;
  return (
    <FormField label="CPF" htmlFor={id} required={!optional}>
      <input
        id={id}
        className={fieldClassName}
        inputMode="numeric"
        required={!optional}
        value={value ?? ""}
        aria-describedby={optional ? `${id}-hint` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {optional && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-zinc-600">
          Para PJ, você pode deixar em branco e completar o CPF depois na ficha.
        </p>
      )}
    </FormField>
  );
}
