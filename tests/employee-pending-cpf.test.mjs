import assert from "node:assert/strict";
import test from "node:test";
import { formatCpf } from "../src/modules/hr/utils/format.ts";
import { normalizeCpf, validateRequiredEmployeeFields } from "../src/modules/hr/utils/validation.ts";

const employee = { full_name: "Prestador de teste", employee_number: "TESTE", hire_date: "2026-01-01" };

test("CPF em branco depende do vínculo e CPF informado passa pela validação", () => {
  for (const cpf of [null, undefined, "", "  "]) {
    assert.equal(validateRequiredEmployeeFields({ ...employee, cpf }, true).valid, true);
    assert.equal(validateRequiredEmployeeFields({ ...employee, cpf }).valid, false);
  }
  for (const cpf of ["CPF pendente", "000.000.000-00", "123", "529.982.247-24"]) {
    assert.equal(validateRequiredEmployeeFields({ ...employee, cpf }, true).valid, false);
  }
  const cpf = "529.982.247-25";
  assert.equal(validateRequiredEmployeeFields({ ...employee, cpf }).valid, true);
  assert.equal(normalizeCpf(cpf), "52998224725");
  assert.equal(formatCpf(normalizeCpf(cpf)), cpf);
  assert.equal(formatCpf(null), "CPF pendente");
});
