import { matchEndpoint } from '../src/server/matchEndpoint.js';

/** POST /api/match, deployed as a Vercel Function. */
export async function POST(request: Request): Promise<Response> {
  const body: unknown = await request.json().catch(() => null);
  const result = matchEndpoint(body);
  return Response.json(result.body, {
    status: result.status,
    headers: { 'cache-control': 'no-store' },
  });
}
