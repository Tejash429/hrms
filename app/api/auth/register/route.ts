import { connectDB } from '@/lib/db';
import User from '@/models/user.model';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
  try {
    await connectDB();

    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return Response.json({
        message: 'Email and password are required',
        status: 400,
      });
    }
    const existingUser = await User.find({ email });
    if (!existingUser) {
      return Response.json({
        message: 'User Already Exists',
        status: 409,
      });
    }

    const hassedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      email,
      password: hassedPassword,
    });

    return Response.json(
      {
        message: 'User Registered Succcessfully',
        userId: newUser._id,
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.log('Register Error', error);

    return Response.json({
      message: 'Internal Server Error',
      status: 500,
    });
  }
}
