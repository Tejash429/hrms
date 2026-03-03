import { connectDB } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import User from '@/models/user.model';
import Announcement from '@/models/announcement.model';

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

    const announcements = await Announcement.find({
      companyId: user.companyId,
      isActive: true,
    })
      .populate('createdBy', 'email')
      .sort({ isPinned: -1, createdAt: -1 });

    return Response.json({ announcements });
  } catch (error) {
    console.error('Get announcements error:', error);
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
    const { title, content, priority, isPinned } = body;

    if (!title || !content) {
      return Response.json(
        { message: 'Title and content are required' },
        { status: 400 }
      );
    }

    const announcement = await Announcement.create({
      companyId: user.companyId,
      title,
      content,
      priority: priority || 'NORMAL',
      isPinned: isPinned || false,
      createdBy: authUser.id,
    });

    return Response.json(
      { message: 'Announcement created successfully', announcement },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create announcement error:', error);
    return Response.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
