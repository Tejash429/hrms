import { connectDB } from '@/lib/db';

export async function GET() {
  try {
    await connectDB();
    return Response.json({
      status: 'DB Connected',
    });
  } catch (error) {
    return Response.json(
      {
        status: 'DB Connection Failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}
