import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { notes } from '@/lib/db';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const userId = (session.user as { id?: string }).id!;
  const data = notes.findByUser(userId).map(n => ({
    ...n,
    pdfData: undefined, // Don't send PDF data in list
  }));
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const userId = (session.user as { id?: string }).id!;
  const body = await req.json();

  const item = notes.create({
    userId,
    title: body.title,
    content: body.content || '',
    subject: body.subject || '',
    tags: body.tags || [],
    pdfData: body.pdfData,
    pdfName: body.pdfName,
  });

  return NextResponse.json({ ...item, pdfData: undefined }, { status: 201 });
}
