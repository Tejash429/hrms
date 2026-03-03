import Employee from '@/models/employee.model';

export async function generateEmployeeCode(companyId: string): Promise<string> {
  const count = await Employee.countDocuments({ companyId });
  return `EMP${String(count + 1).padStart(4, '0')}`;
}
