import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';

import styles from './document.css?inline';

export function renderDocument(
  doc: Document,
  title: string,
  content: ReactNode,
) {
  const container = document.createElement('div');
  const root = createRoot(container);
  flushSync(() => root.render(content));
  const style = doc.createElement('style');
  style.textContent = styles;
  const charset = doc.createElement('meta');
  charset.setAttribute('charset', 'utf-8');
  const viewport = doc.createElement('meta');
  viewport.name = 'viewport';
  viewport.content = 'width=device-width, initial-scale=1';
  doc.head.replaceChildren(charset, viewport, style);
  doc.title = title;
  doc.documentElement.lang = 'en';
  doc.body.replaceChildren(
    ...Array.from(container.children, (node) => node.cloneNode(true)),
  );
  root.unmount();
}
