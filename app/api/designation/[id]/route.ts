import { connectDB } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import Designation from '@/models/designation.model';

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

    const { name, description, departmentId } = body;

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name.trim();
    if (description !== undefined) updateData.description = description || null;
    if (departmentId !== undefined) {
      updateData.departmentId =
        departmentId && departmentId.trim() !== '' ? departmentId : null;
    }

    const designation = await Designation.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).populate('departmentId', 'name');

    if (!designation) {
      return Response.json(
        { message: 'Designation not found' },
        { status: 404 }
      );
    }

    return Response.json({
      message: 'Designation updated successfully',
      designation,
    });
  } catch (error) {
    console.error('Update designation error:', error);

    if (
      error instanceof Error &&
      'code' in error &&
      (error as Record<string, unknown>).code === 11000
    ) {
      return Response.json(
        { message: 'A designation with this name already exists' },
        { status: 409 }
      );
    }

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

    const designation = await Designation.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!designation) {
      return Response.json(
        { message: 'Designation not found' },
        { status: 404 }
      );
    }

    return Response.json({ message: 'Designation deleted successfully' });
  } catch (error) {
    console.error('Delete designation error:', error);
    return Response.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
