import { connectDB } from '@/lib/db';
import User from '@/models/user.model';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export async function POST(req: Request) {
  try {
    await connectDB();

    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return Response.json(
        { message: 'Email and password are required' },
        { status: 400 }
      );
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select('+password');

    if (!user) {
      return Response.json(
        { message: 'Invalid Credentials' },
        { status: 401 }
      );
    }
    if (!user.isActive) {
      return Response.json(
        { message: 'Account is Deactivated' },
        { status: 403 }
      );
    }

    const isPassword = await bcrypt.compare(password, user.password);

    if (!isPassword) {
      return Response.json(
        { message: 'Invalid Credentials' },
        { status: 401 }
      );
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET as string,
      {
        expiresIn: '1d',
      },
    );

    user.lastLogin = new Date();
    await user.save();

    const userResponse = {
      id: user._id,
      email: user.email,
      role: user.role,
    };

    return Response.json(
      {
        message: 'Login Successful',
        token,
        user: userResponse,
      },
      { status: 200 }
    );
  } catch (error) {
    console.log('Login Error', error);
    return Response.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
