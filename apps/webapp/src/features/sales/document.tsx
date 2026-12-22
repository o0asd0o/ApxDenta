import { renderDocument } from '@/components/print/document';

import { download } from './__helpers';
import type { Bill } from './__types';
import BillDocument from './BillDocument';

export function documentFor(bill: Bill, action: 'print' | 'download') {
  const title = (bill.status === 'PAID' ? 'Receipt' : 'Bill') + ' #' + bill.id;

  const doc = document.implementation.createHTMLDocument(title);
  renderDocument(doc, title, <BillDocument bill={bill} title={title} />);
  const html = '<!doctype html>' + doc.documentElement.outerHTML;

  if (action === 'download') {
    download(
      new Blob([html], {
        type: 'text/html;charset=utf-8',
      }),
      title + '.html',
    );

    return;
  }

  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0';
  frame.onload = () => {
    frame.contentWindow?.print();
    setTimeout(() => frame.remove(), 60000);
  };

  frame.srcdoc = html;
  document.body.append(frame);
}
