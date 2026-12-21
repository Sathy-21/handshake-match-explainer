import { describe, expect, it } from 'vitest';
import { POST } from '../api/match';
import { maya } from '../src/data/profile';

const send = (body: string) =>
  POST(new Request('http://localhost/api/match', { method: 'POST', body }));

describe('POST /api/match', () => {
  it('returns an explanation for every job', async () => {
    const response = await send(JSON.stringify({ profile: maya }));
    expect(response.status).toBe(200);
    const { results } = (await response.json()) as { results: Record<string, unknown> };
    expect(Object.keys(results)).toHaveLength(7);
  });

  it.each([
    ['broken JSON', '{'],
    ['no profile', '{}'],
    ['an impossible month', JSON.stringify({ profile: { ...maya, primary: { ...maya.primary, graduates: '2028-13' } } })],
    ['a GPA that isn’t a number', JSON.stringify({ profile: { ...maya, primary: { ...maya.primary, gpa: '4' } } })],
  ])('rejects %s', async (_, body) => {
    expect((await send(body)).status).toBe(400);
  });
});
