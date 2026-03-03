import { connectDB } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import User from '@/models/user.model';
import Leave from '@/models/leave.model';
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
    const status = url.searchParams.get('status');
    const employeeId = url.searchParams.get('employeeId');
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');

    const query: Record<string, unknown> = { companyId: user.companyId };

    if (status) query.status = status;
    if (employeeId) query.employeeId = employeeId;

    const [leaves, total] = await Promise.all([
      Leave.find(query)
        .populate('employeeId', 'firstName lastName employeeCode')
        .populate('approvedBy', 'email')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Leave.countDocuments(query),
    ]);

    return Response.json({
      leaves,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get leaves error:', error);
    return Response.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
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

    const body = await req.json();
    const { employeeId, leaveType, startDate, endDate, reason, isHalfDay } = body;

    // Determine which employee is applying
    let empId = employeeId;
    if (!empId) {
      const employee = await Employee.findOne({ userId: authUser.id });
      if (!employee) {
        return Response.json({ message: 'Employee not found' }, { status: 404 });
      }
      empId = employee._id;
    }

    if (!leaveType || !startDate || !endDate || !reason) {
      return Response.json(
        { message: 'Leave type, dates, and reason are required' },
        { status: 400 }
      );
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const totalDays = isHalfDay ? 0.5 : Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    // Check leave balance
    const year = new Date().getFullYear();
    let balance = await LeaveBalance.findOne({ employeeId: empId, year });

    if (!balance) {
      balance = await LeaveBalance.create({
        employeeId: empId,
        companyId: user.companyId,
        year,
      });
    }

    const leaveTypeKey = leaveType.toLowerCase() as string;
    if (leaveTypeKey !== 'unpaid' && leaveTypeKey in balance && (balance as Record<string, {total: number; used: number}>)[leaveTypeKey]) {
      const balanceEntry = (balance as Record<string, {total: number; used: number}>)[leaveTypeKey];
      const remaining = balanceEntry.total - balanceEntry.used;
      if (totalDays > remaining) {
        return Response.json(
          {
            message: `Insufficient ${leaveType} leave balance. Available: ${remaining} days`,
          },
          { status: 400 }
        );
      }
    }

    const leave = await Leave.create({
      employeeId: empId,
      companyId: user.companyId,
      leaveType,
      startDate: start,
      endDate: end,
      totalDays,
      isHalfDay: isHalfDay || false,
      reason,
    });

    return Response.json(
      { message: 'Leave request submitted', leave },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create leave error:', error);
    return Response.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
