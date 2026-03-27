import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { attendance } from '@/lib/db';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const userId = (session.user as { id?: string }).id!;
  return NextResponse.json(attendance.findByUser(userId));
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const userId = (session.user as { id?: string }).id!;
  const body = await req.json();

  const item = attendance.create({
    userId,
    subject: body.subject,
    totalClasses: Number(body.totalClasses),
    attendedClasses: Number(body.attendedClasses),
  });

  return NextResponse.json(item, { status: 201 });
}
