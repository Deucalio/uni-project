import { NextRequest, NextResponse } from 'next/server';
import Pusher from 'pusher';

const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID!,
  key: process.env.PUSHER_KEY!,
  secret: process.env.PUSHER_SECRET!,
  cluster: process.env.PUSHER_CLUSTER!,
  useTLS: true,
});

const VALID_EMOTIONS = ['happy', 'sad', 'angry', 'neutral', 'surprised', 'fearful'];
const ADMIN_SECRET = process.env.ADMIN_SECRET!;

export async function POST(req: NextRequest) {
  const { emotion, secret, durationMs } = await req.json();

  if (!ADMIN_SECRET || secret !== ADMIN_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!VALID_EMOTIONS.includes(emotion)) {
    return NextResponse.json({ error: 'Invalid emotion' }, { status: 400 });
  }

  await pusher.trigger('vibecheck', 'admin-override', {
    emotion,
    durationMs: durationMs ?? 8000,
  });

  return NextResponse.json({ ok: true });
}
