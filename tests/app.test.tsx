// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { matchEndpoint } from '../src/server/matchEndpoint';

let online = true;

beforeEach(() => {
  online = true;
  vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
    if (!online) throw new TypeError('Failed to fetch');
    const { status, body } = matchEndpoint(JSON.parse(init.body as string));
    return Response.json(body, { status });
  });
  // jsdom doesn't lay out pages or open dialogs.
  Element.prototype.scrollTo = () => {};
  Element.prototype.scrollIntoView = () => {};
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
});
afterEach(cleanup);

it('goes from an unchecked match to an application with a note', async () => {
  const user = userEvent.setup();
  render(<App />);

  await user.click(await screen.findByRole('button', { name: 'Use May 2028' }));
  await screen.findByRole('heading', { name: /The posting includes you/ });
  expect(screen.getByText('May 2028 saved. You now match 2 more jobs.')).toBeTruthy();
  expect(document.activeElement?.id).toBe('match-summary');

  await user.click(screen.getByRole('button', { name: 'Add a note for the recruiter' }));
  await user.click(screen.getByRole('button', { name: 'Add to application' }));
  await user.click(screen.getByRole('button', { name: 'Apply' }));
  const dialog = screen.getByRole('dialog', { name: 'Apply to Lumenfold' });
  expect(within(dialog).getByText(/I graduate in May 2028/)).toBeTruthy();

  await user.click(within(dialog).getByRole('button', { name: 'Submit application' }));
  expect(screen.getByText('Your note went with it.')).toBeTruthy();
});

it('offers the note again for students who go straight to Apply', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(await screen.findByRole('button', { name: 'Use May 2028' }));
  await screen.findByRole('heading', { name: /The posting includes you/ });
  await user.click(screen.getByRole('button', { name: 'Apply' }));
  const dialog = screen.getByRole('dialog');
  expect(within(dialog).getByRole('button', { name: 'Add a note for the recruiter' })).toBeTruthy();
});

it('lets a student correct a wrong date and drops the note about it', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(await screen.findByRole('button', { name: 'Use May 2028' }));
  await user.click(await screen.findByRole('button', { name: 'Add a note for the recruiter' }));
  await user.click(screen.getByRole('button', { name: 'Add to application' }));
  await user.click(screen.getByRole('button', { name: 'Change date' }));
  await user.selectOptions(screen.getByLabelText('Month'), 'December');
  await user.selectOptions(screen.getByLabelText('Year'), '2027');
  await user.click(screen.getByRole('button', { name: 'Save date' }));
  expect(await screen.findByText('You match all qualifications. Nice!')).toBeTruthy();

  // The note mentioned May 2028, so it must not go out with the new date.
  await user.click(screen.getByRole('button', { name: 'Apply' }));
  expect(within(screen.getByRole('dialog')).queryByText(/May 2028/)).toBeNull();
});

it('doesn’t claim jobs were rechecked when the check fails', async () => {
  const user = userEvent.setup();
  render(<App />);
  const save = await screen.findByRole('button', { name: 'Use May 2028' });
  online = false;
  await user.click(save);
  await screen.findByText('We couldn’t check your match. You can still apply.');
  expect(screen.queryByText(/saved/)).toBeNull();

  online = true;
  await user.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('May 2028 saved. You now match 2 more jobs.')).toBeTruthy();
});
