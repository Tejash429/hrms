import { connectDB } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import User from '@/models/user.model';
import Company from '@/models/company.model';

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

    const company = await Company.findById(user.companyId);
    if (!company) {
      return Response.json({ message: 'Company not found' }, { status: 404 });
    }

    return Response.json({ company });
  } catch (error) {
    console.error('Get company error:', error);
    return Response.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const authUser = getAuthUser(req);
    if (!authUser || authUser.role !== 'ADMIN') {
      return Response.json({ message: 'Forbidden' }, { status: 403 });
    }

    await connectDB();
    const user = await User.findById(authUser.id);
    if (!user) {
      return Response.json({ message: 'User not found' }, { status: 404 });
    }

    const body = await req.json();
    const { companyName, companyEmail, phone, address, industry } = body;

    const company = await Company.findByIdAndUpdate(
      user.companyId,
      {
        ...(companyName && { companyName }),
        ...(companyEmail && { companyEmail }),
        ...(phone !== undefined && { phone }),
        ...(address !== undefined && { address }),
        ...(industry !== undefined && { industry }),
      },
      { new: true, runValidators: true }
    );

    if (!company) {
      return Response.json({ message: 'Company not found' }, { status: 404 });
    }

    return Response.json({
      message: 'Company updated successfully',
      company,
    });
  } catch (error) {
    console.error('Update company error:', error);
    return Response.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
