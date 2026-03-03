import { connectDB } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import User from '@/models/user.model';
import Designation from '@/models/designation.model';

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
    const departmentId = url.searchParams.get('departmentId');

    const query: Record<string, unknown> = {
      companyId: user.companyId,
      isActive: true,
    };

    if (departmentId) {
      query.departmentId = departmentId;
    }

    const designations = await Designation.find(query)
      .populate('departmentId', 'name')
      .sort({ name: 1 });

    return Response.json({ designations });
  } catch (error) {
    console.error('Get designations error:', error);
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
    const { name, description, departmentId } = body;

    if (!name) {
      return Response.json(
        { message: 'Designation name is required' },
        { status: 400 }
      );
    }

    const sanitizedDeptId =
      departmentId && departmentId.trim() !== '' ? departmentId : null;

    const designation = await Designation.create({
      name: name.trim(),
      description: description || null,
      departmentId: sanitizedDeptId,
      companyId: user.companyId,
    });

    return Response.json(
      { message: 'Designation created successfully', designation },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create designation error:', error);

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
