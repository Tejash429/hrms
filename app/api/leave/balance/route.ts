import { connectDB } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import User from '@/models/user.model';
import LeaveBalance from '@/models/leave-balance.model';
import Employee from '@/models/employee.model';

export async function GET(req: Request) {
  try {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return Response.json({ message: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const user = await User.findById(authUser.id);
    if (!user) {
      return Response.json({ message: 'User not found' }, { status: 404 });
    }

    const url = new URL(req.url);
    const employeeId = url.searchParams.get('employeeId');
    const year = parseInt(
      url.searchParams.get('year') || new Date().getFullYear().toString()
    );

    let empId = employeeId;
    if (!empId) {
      const employee = await Employee.findOne({ userId: authUser.id });
      if (employee) {
        empId = employee._id.toString();
      }
    }

    if (!empId) {
      return Response.json(
        { message: 'Employee not found' },
        { status: 404 }
      );
    }

    let balance = await LeaveBalance.findOne({ employeeId: empId, year });

    if (!balance) {
      balance = await LeaveBalance.create({
        employeeId: empId,
        companyId: user.companyId,
        year,
      });
    }

    return Response.json({ balance });
  } catch (error) {
    console.error('Get leave balance error:', error);
    return Response.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
