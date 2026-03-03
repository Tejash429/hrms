import { connectDB } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import User from '@/models/user.model';
import Employee from '@/models/employee.model';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return Response.json({ message: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { id } = await params;

    const employee = await Employee.findById(id)
      .populate('departmentId', 'name')
      .populate('designationId', 'name');

    if (!employee) {
      return Response.json({ message: 'Employee not found' }, { status: 404 });
    }

    return Response.json({ employee });
  } catch (error) {
    console.error('Get employee error:', error);
    return Response.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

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

    // Sanitize empty strings to undefined to avoid MongoDB issues
    const sanitized: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(body)) {
      if (typeof value === 'string' && value.trim() === '') {
        // For fields with unique/enum constraints, set to undefined (removes the field)
        if (['phone', 'gender', 'departmentId', 'designationId'].includes(key)) {
          sanitized[key] = null;
        } else {
          sanitized[key] = value;
        }
      } else {
        sanitized[key] = value;
      }
    }

    const employee = await Employee.findByIdAndUpdate(id, sanitized, {
      new: true,
      runValidators: true,
    })
      .populate('departmentId', 'name')
      .populate('designationId', 'name');

    if (!employee) {
      return Response.json({ message: 'Employee not found' }, { status: 404 });
    }

    return Response.json({
      message: 'Employee updated successfully',
      employee,
    });
  } catch (error) {
    console.error('Update employee error:', error);
    return Response.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    const employee = await Employee.findByIdAndUpdate(
      id,
      { status: 'TERMINATED' },
      { new: true }
    );

    if (!employee) {
      return Response.json({ message: 'Employee not found' }, { status: 404 });
    }

    // Deactivate user account
    await User.findByIdAndUpdate(employee.userId, { isActive: false });

    return Response.json({
      message: 'Employee terminated successfully',
    });
  } catch (error) {
    console.error('Delete employee error:', error);
    return Response.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
