import type { AppRouter } from '@repo/domain/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { createTRPCClient } from '@trpc/client';
import { observable } from '@trpc/server/observable';
import { afterEach, expect, it } from 'vitest';

import { renderDocument } from '@/components/print/document';
import { TRPCProvider } from '@/lib/trpc';

import type { Bill } from './__types';
import BillDocument from './BillDocument';
import History from './History';

const comment = (
  id: string,
  replyToId: string | null = null,
): Bill['history'][number] => ({
  id,
  replyToId,
  actorName: 'Alex',
  firstName: null,
  lastName: null,
  description: id,
  createdAt: new Date(),
  type: 'COMMENT',
});

const bill: Bill = {
  id: 1,
  patient: 'Test Patient',
  reservationId: 'abcdef012345',
  address: 'Test address',
  clinicName: 'Test Clinic',
  clinicAddress: 'Clinic address',
  account: 'Cash',
  assetId: 'account',
  amount: '500.00',
  tendered: '600.00',
  createdAt: new Date(),
  paidAt: new Date(),
  paymentType: 'CASH',
  methodName: 'Cash',
  status: 'PAID',
  billType: 'TREATMENT_FEE',
  items: [
    {
      category: 'Treatment',
      name: '<b>Cleaning</b>',
      quantity: 1,
      amount: '500.00',
    },
  ],
  canUpdate: true,
  history: [
    comment('Second', 'Parent'),
    comment('Other'),
    comment('First', 'Parent'),
    comment('Parent'),
  ],
};

afterEach(cleanup);

it('groups replies oldest first and posts inline without clearing a top-level draft', async () => {
  const client = new QueryClient();
  const inputs: unknown[] = [];

  const trpc = createTRPCClient<AppRouter>({
    links: [
      () =>
        ({ op }) =>
          observable((observer) => {
            inputs.push(op.input);
            observer.next({ result: { data: {} } });
            observer.complete();
          }),
    ],
  });

  render(
    <QueryClientProvider client={client}>
      <TRPCProvider trpcClient={trpc} queryClient={client}>
        <History bill={bill} />
      </TRPCProvider>
    </QueryClientProvider>,
  );
  const articles = screen.getAllByRole('article');
  expect(
    articles.map((article) => article.querySelector('p')?.textContent),
  ).toEqual(['Other', 'Parent', 'First', 'Second']);
  const draft = screen.getByLabelText('Comment');
  fireEvent.change(draft, { target: { value: 'Draft' } });
  const parent = within(articles[1]);
  fireEvent.click(parent.getByText('Reply'));
  const reply = parent.getByLabelText('Reply to Alex');
  expect(document.activeElement).toBe(reply);
  fireEvent.change(reply, { target: { value: 'Thanks' } });
  fireEvent.click(parent.getByLabelText('Post reply'));
  await waitFor(() => expect(parent.queryByRole('textbox')).toBeNull());
  expect(inputs).toEqual([
    { billId: 1, description: 'Thanks', replyToId: 'Parent' },
  ]);
  expect(draft).toHaveProperty('value', 'Draft');
});

it('prints itemized receipts without interpreting markup or exposing comments', () => {
  const doc = document.implementation.createHTMLDocument();
  act(() =>
    renderDocument(
      doc,
      'Receipt #1',
      <BillDocument title="Receipt #1" bill={bill} />,
    ),
  );
  expect(doc.querySelector('table b')).toBeNull();
  expect(doc.body.textContent).toContain('<b>Cleaning</b>');
  expect(doc.body.textContent).toContain('₱100.00');
  expect(doc.body.textContent).not.toContain('Parent');
  expect(doc.querySelector('svg')).toBeTruthy();
});

it('shows a single booking fee with the issuing clinic and no payment details', () => {
  const doc = document.implementation.createHTMLDocument();

  const booking: Bill = {
    ...bill,
    items: [],
    status: 'UNPAID',
    billType: 'RESERVATION_FEE',
    paidAt: null,
    tendered: null,
  };

  act(() =>
    renderDocument(
      doc,
      'Bill #1',
      <BillDocument title="Bill #1" bill={booking} />,
    ),
  );
  expect(doc.querySelector('tbody .qty')?.textContent).toBe('1');
  expect(doc.body.textContent).toContain('Test Clinic');
  expect(doc.body.textContent).toContain('Clinic address');
  expect(doc.body.textContent).toContain('Total due');
  expect(doc.body.textContent).not.toContain('Payment details');
});
