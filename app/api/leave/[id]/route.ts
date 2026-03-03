import { connectDB } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import Leave from '@/models/leave.model';
import LeaveBalance from '@/models/leave-balance.model';

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = getAuthUser(req);
    if (!authUser || !['ADMIN', 'HR'].includes(authUser.role)) {
      return Response.json({ message: 'Forbidden' }, { status: 403 });
    }

    await connectDB();
    const { id } = await params;
    const body = await req.json();
    const { status, approverRemarks } = body;

    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return Response.json({ message: 'Invalid status' }, { status: 400 });
    }

    const leave = await Leave.findById(id);
    if (!leave) {
      return Response.json({ message: 'Leave not found' }, { status: 404 });
    }

    if (leave.status !== 'PENDING') {
      return Response.json(
        { message: 'Leave request already processed' },
        { status: 400 }
      );
    }

    leave.status = status;
    leave.approvedBy = authUser.id;
    leave.approverRemarks = approverRemarks || null;
    leave.approvedAt = new Date();
    await leave.save();

    // If approved, update leave balance
    if (status === 'APPROVED') {
      const year = new Date().getFullYear();
      const leaveTypeKey = leave.leaveType.toLowerCase();

      if (leaveTypeKey !== 'unpaid') {
        await LeaveBalance.findOneAndUpdate(
          { employeeId: leave.employeeId, year },
          { $inc: { [`${leaveTypeKey}.used`]: leave.totalDays } }
        );
      } else {
        await LeaveBalance.findOneAndUpdate(
          { employeeId: leave.employeeId, year },
          { $inc: { 'unpaid.used': leave.totalDays } }
        );
      }
    }

    return Response.json({
      message: `Leave request ${status.toLowerCase()}`,
      leave,
    });
  } catch (error) {
    console.error('Update leave error:', error);
    return Response.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
