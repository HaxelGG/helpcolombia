import { getDashboardStats } from '@/lib/db';

export async function GET() {
  const stats = await getDashboardStats();
  return Response.json({ data: stats }, {
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
      'Pragma': 'no-cache',
      'Expires': '0',
    },
  });
}
