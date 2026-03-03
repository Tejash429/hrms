import { connectDB } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import User from '@/models/user.model';
import Employee from '@/models/employee.model';
import Leave from '@/models/leave.model';
import Attendance from '@/models/attendance.model';
import Department from '@/models/department.model';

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

    const companyId = user.companyId;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Run all queries in parallel
    const [
      totalEmployees,
      activeEmployees,
      todayAttendance,
      pendingLeaves,
      departments,
      recentEmployees,
      recentLeaves,
    ] = await Promise.all([
      Employee.countDocuments({ companyId }),
      Employee.countDocuments({ companyId, status: 'ACTIVE' }),
      Attendance.countDocuments({
        companyId,
        date: { $gte: today, $lt: tomorrow },
        status: { $in: ['PRESENT', 'LATE'] },
      }),
      Leave.countDocuments({ companyId, status: 'PENDING' }),
      Department.find({ companyId, isActive: true }).select('name'),
      Employee.find({ companyId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('firstName lastName employeeCode joiningDate status'),
      Leave.find({ companyId })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('employeeId', 'firstName lastName')
        .select('leaveType startDate endDate status totalDays'),
    ]);

    // Weekly attendance for chart
    const weekStart = new Date(today);
    weekStart.setDate(weekStart.getDate() - 6);
    const weeklyAttendance = await Attendance.aggregate([
      {
        $match: {
          companyId: user.companyId,
          date: { $gte: weekStart, $lt: tomorrow },
          status: { $in: ['PRESENT', 'LATE', 'HALF_DAY'] },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          count: { $sum: 1 },
          avgHours: { $avg: '$totalHours' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Department-wise employee count
    const departmentStats = await Employee.aggregate([
      { $match: { companyId: user.companyId, status: 'ACTIVE' } },
      {
        $group: {
          _id: '$departmentId',
          count: { $sum: 1 },
        },
      },
    ]);

    return Response.json({
      stats: {
        totalEmployees,
        activeEmployees,
        presentToday: todayAttendance,
        pendingLeaves,
        departmentCount: departments.length,
      },
      weeklyAttendance,
      departmentStats,
      recentEmployees,
      recentLeaves,
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return Response.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
