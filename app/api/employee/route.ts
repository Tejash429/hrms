import { connectDB } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import User from '@/models/user.model';
import Employee from '@/models/employee.model';
import bcrypt from 'bcryptjs';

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
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const search = url.searchParams.get('search') || '';
    const department = url.searchParams.get('department') || '';
    const status = url.searchParams.get('status') || '';
    const employmentType = url.searchParams.get('employmentType') || '';

    const query: Record<string, unknown> = { companyId: user.companyId };

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { employeeCode: { $regex: search, $options: 'i' } },
      ];
    }

    if (department) query.departmentId = department;
    if (status) query.status = status;
    if (employmentType) query.employmentType = employmentType;

    const [employees, total] = await Promise.all([
      Employee.find(query)
        .populate('departmentId', 'name')
        .populate('designationId', 'name')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Employee.countDocuments(query),
    ]);

    return Response.json({
      employees,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get employees error:', error);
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
    const adminUser = await User.findById(authUser.id);
    if (!adminUser) {
      return Response.json({ message: 'User not found' }, { status: 404 });
    }

    const body = await req.json();
    const {
      firstName,
      lastName,
      email,
      phone,
      gender,
      dob,
      address,
      departmentId,
      designationId,
      joiningDate,
      employmentType,
      password,
    } = body;

    if (!firstName || !lastName || !email) {
      return Response.json(
        { message: 'First name, last name, and email are required' },
        { status: 400 }
      );
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return Response.json(
        { message: 'Email already in use' },
        { status: 409 }
      );
    }

    // Create user account for employee
    const hashedPassword = await bcrypt.hash(password || 'Welcome@123', 10);
    const newUser = await User.create({
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      companyId: adminUser.companyId,
      role: 'EMPLOYEE',
    });

    // Generate employee code
    const count = await Employee.countDocuments({ companyId: adminUser.companyId });
    const employeeCode = `EMP${String(count + 1).padStart(4, '0')}`;

    // Sanitize optional fields — empty strings become null/undefined
    const sanitizedPhone = phone?.trim() || undefined;
    const sanitizedGender = gender || undefined;
    const sanitizedDob = dob || undefined;
    const sanitizedAddress = address?.trim() || undefined;
    const sanitizedDeptId = departmentId && departmentId.trim() !== '' ? departmentId : undefined;
    const sanitizedDesigId = designationId && designationId.trim() !== '' ? designationId : undefined;

    // Create employee record
    const employee = await Employee.create({
      userId: newUser._id,
      companyId: adminUser.companyId,
      employeeCode,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: sanitizedPhone,
      gender: sanitizedGender,
      dob: sanitizedDob,
      address: sanitizedAddress,
      departmentId: sanitizedDeptId,
      designationId: sanitizedDesigId,
      joiningDate: joiningDate || new Date(),
      employmentType: employmentType || 'FULL_TIME',
    });

    return Response.json(
      {
        message: 'Employee created successfully',
        employee,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create employee error:', error);

    // Handle MongoDB duplicate key errors
    if (error instanceof Error && 'code' in error && (error as Record<string, unknown>).code === 11000) {
      const keyPattern = (error as Record<string, unknown>).keyPattern as Record<string, unknown> | undefined;
      const field = keyPattern ? Object.keys(keyPattern)[0] : 'field';
      return Response.json(
        { message: `Duplicate value for ${field}. This ${field} is already in use.` },
        { status: 409 }
      );
    }

    // Handle Mongoose validation errors
    if (error instanceof Error && error.name === 'ValidationError') {
      return Response.json(
        { message: error.message },
        { status: 400 }
      );
    }

    return Response.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
