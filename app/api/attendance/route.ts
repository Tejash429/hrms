import { connectDB } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import User from '@/models/user.model';
import Attendance from '@/models/attendance.model';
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
    const date = url.searchParams.get('date');
    const employeeId = url.searchParams.get('employeeId');
    const startDate = url.searchParams.get('startDate');
    const endDate = url.searchParams.get('endDate');

    const query: Record<string, unknown> = { companyId: user.companyId };

    if (employeeId) {
      query.employeeId = employeeId;
    }

    if (date) {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      query.date = { $gte: d, $lt: next };
    } else if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const attendance = await Attendance.find(query)
      .populate('employeeId', 'firstName lastName employeeCode')
      .sort({ date: -1, clockIn: -1 });

    return Response.json({ attendance });
  } catch (error) {
    console.error('Get attendance error:', error);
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
    const { action, employeeId } = body;

    // Determine which employee
    let empId = employeeId;
    if (!empId) {
      const employee = await Employee.findOne({ userId: authUser.id });
      if (!employee) {
        return Response.json({ message: 'Employee not found' }, { status: 404 });
      }
      empId = employee._id;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (action === 'clock-in') {
      // Check if already clocked in today
      const existing = await Attendance.findOne({
        employeeId: empId,
        date: { $gte: today, $lt: tomorrow },
      });

      if (existing) {
        return Response.json(
          { message: 'Already clocked in today' },
          { status: 400 }
        );
      }

      const now = new Date();
      const isLate = now.getHours() > 9 || (now.getHours() === 9 && now.getMinutes() > 15);

      const attendance = await Attendance.create({
        employeeId: empId,
        companyId: user.companyId,
        date: today,
        clockIn: now,
        status: isLate ? 'LATE' : 'PRESENT',
      });

      return Response.json(
        { message: 'Clocked in successfully', attendance },
        { status: 201 }
      );
    } else if (action === 'clock-out') {
      const attendance = await Attendance.findOne({
        employeeId: empId,
        date: { $gte: today, $lt: tomorrow },
      });

      if (!attendance) {
        return Response.json(
          { message: 'No clock-in record found for today' },
          { status: 400 }
        );
      }

      if (attendance.clockOut) {
        return Response.json(
          { message: 'Already clocked out today' },
          { status: 400 }
        );
      }

      const now = new Date();
      const totalHours =
        (now.getTime() - attendance.clockIn.getTime()) / (1000 * 60 * 60);
      const overtime = Math.max(0, totalHours - 8);

      attendance.clockOut = now;
      attendance.totalHours = Math.round(totalHours * 100) / 100;
      attendance.overtime = Math.round(overtime * 100) / 100;

      if (totalHours < 4) {
        attendance.status = 'HALF_DAY';
      }

      await attendance.save();

      return Response.json({
        message: 'Clocked out successfully',
        attendance,
      });
    }

    return Response.json({ message: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Attendance action error:', error);
    return Response.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
