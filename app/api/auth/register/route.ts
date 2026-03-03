import { connectDB } from '@/lib/db';
import User from '@/models/user.model';
import Company from '@/models/company.model';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
  try {
    await connectDB();

    const body = await req.json();
    const { email, password, companyName, companyEmail, role } = body;

    if (!email || !password) {
      return Response.json(
        { message: 'Email and password are required' },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return Response.json(
        { message: 'User already exists' },
        { status: 409 }
      );
    }

    // If registering as admin, create company first
    let companyId;
    if (role === 'ADMIN' || !role) {
      if (!companyName) {
        return Response.json(
          { message: 'Company name is required for registration' },
          { status: 400 }
        );
      }

      const company = await Company.create({
        companyName,
        companyEmail: companyEmail || email,
      });
      companyId = company._id;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      companyId,
      role: role || 'ADMIN',
    });

    // Update company createdBy
    if (companyId) {
      await Company.findByIdAndUpdate(companyId, { createdBy: newUser._id });
    }

    return Response.json(
      {
        message: 'Registration successful',
        userId: newUser._id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.log('Register Error', error);
    return Response.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
