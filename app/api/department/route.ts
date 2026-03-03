import { connectDB } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import User from '@/models/user.model';
import Department from '@/models/department.model';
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

    const departments = await Department.find({
      companyId: user.companyId,
      isActive: true,
    }).populate('managerId', 'firstName lastName');

    // Get employee count per department
    const deptCounts = await Employee.aggregate([
      { $match: { companyId: user.companyId, status: 'ACTIVE' } },
      { $group: { _id: '$departmentId', count: { $sum: 1 } } },
    ]);

    const countMap = new Map(
      deptCounts.map((d: { _id: string; count: number }) => [
        d._id?.toString(),
        d.count,
      ])
    );

    const result = departments.map((dept) => ({
      ...dept.toObject(),
      employeeCount: countMap.get(dept._id.toString()) || 0,
    }));

    return Response.json({ departments: result });
  } catch (error) {
    console.error('Get departments error:', error);
    return Response.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const authUser = getAuthUser(req);
    if (!authUser || !['ADMIN', 'HR'].includes(authUser.role)) {
      return Response.json({ message: 'Forbidden' }, { status: 403 });
    }

    await connectDB();
    const user = await User.findById(authUser.id);
    if (!user) {
      return Response.json({ message: 'User not found' }, { status: 404 });
    }

    const body = await req.json();
    const { name, description, managerId } = body;

    if (!name) {
      return Response.json(
        { message: 'Department name is required' },
        { status: 400 }
      );
    }

    const department = await Department.create({
      name,
      description,
      managerId: managerId || null,
      companyId: user.companyId,
    });

    return Response.json(
      { message: 'Department created successfully', department },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create department error:', error);
    return Response.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
