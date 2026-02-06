import bcrypt from 'bcryptjs';
import User from '@/models/user.model';
import Employee from '@/models/employee.model';

function generateEmployeeCode(
  firstName: string,
  lastName: string,
  joininggDate: Date
) {
  const companyPrefix = 'OI';
}
