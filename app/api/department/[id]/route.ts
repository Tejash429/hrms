import { connectDB } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import Department from '@/models/department.model';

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

    const department = await Department.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    });

    if (!department) {
      return Response.json({ message: 'Department not found' }, { status: 404 });
    }

    return Response.json({
      message: 'Department updated successfully',
      department,
    });
  } catch (error) {
    console.error('Update department error:', error);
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

    const department = await Department.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!department) {
      return Response.json({ message: 'Department not found' }, { status: 404 });
    }

    return Response.json({ message: 'Department deleted successfully' });
  } catch (error) {
    console.error('Delete department error:', error);
    return Response.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
