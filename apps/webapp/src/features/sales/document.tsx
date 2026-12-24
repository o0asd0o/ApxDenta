import { billDocumentTitle, createBillPdf } from '@repo/domain/billing';

import { renderDocument } from '@/components/print/document';

import type { Bill } from './__types';
import BillDocument from './BillDocument';

export async function documentFor(bill: Bill, action: 'print' | 'download') {
  const title = billDocumentTitle(bill);

  if (action === 'download') {
    const pdf = await createBillPdf(bill);
    await pdf.download(`${title}.pdf`);

    return;
  }

  const doc = document.implementation.createHTMLDocument(title);
  renderDocument(doc, title, <BillDocument bill={bill} title={title} />);
  const html = '<!doctype html>' + doc.documentElement.outerHTML;

  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0';
  frame.onload = () => {
    frame.contentWindow?.print();
    setTimeout(() => frame.remove(), 60000);
  };

  frame.srcdoc = html;
  document.body.append(frame);
}
