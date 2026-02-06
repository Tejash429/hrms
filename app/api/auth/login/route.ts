import { connectDB } from '@/lib/db';
import User from '@/models/user.model';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export async function POST(req: Request) {
  try {
    await connectDB();

    const body = await req.json();
    const { loginId, email, password } = body;

    if (!password || (!loginId && !email)) {
      return Response.json({
        message: 'LoginId/Email and password are required',
        status: 400,
      });
    }

    const orConditions: Array<{ loginId?: string; email?: string }> = [];
    if (loginId) orConditions.push({ loginId });
    if (email) orConditions.push({ email: email.toLowerCase().trim() });

    const user = await User.findOne(
      orConditions.length > 0 ? { $or: orConditions } : {},
    ).select('+password');

    if (!user) {
      return Response.json({
        message: 'Invalid Credentials',
        status: 401,
      });
    }
    if (!user.isActive) {
      return Response.json({
        message: 'Account is Deactivated',
        status: 403,
      });
    }

    const isPassword = await bcrypt.compare(password, user.password);

    if (!isPassword) {
      return Response.json({
        messgae: 'Invlaid Credentials',
        status: 401,
      });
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
      loginId: user.loginId,
      role: user.role,
    };

    return Response.json(
      {
        message: 'Login Successfull',
        token,
        user: userResponse,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.log('Login Error', error);
    return Response.json({
      messgae: 'Internal Server Error',
      status: 500,
    });
  }
}
