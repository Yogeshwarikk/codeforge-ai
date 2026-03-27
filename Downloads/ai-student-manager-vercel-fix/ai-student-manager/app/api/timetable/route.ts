import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { timetable } from '@/lib/db';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const userId = (session.user as { id?: string }).id!;
  return NextResponse.json(timetable.findByUser(userId));
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const userId = (session.user as { id?: string }).id!;
  const body = await req.json();

  const item = timetable.create({
    userId,
    day: body.day,
    startTime: body.startTime,
    endTime: body.endTime,
    subject: body.subject,
    room: body.room || '',
    teacher: body.teacher || '',
    color: body.color || '#3b82f6',
  });

  return NextResponse.json(item, { status: 201 });
}
