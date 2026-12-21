import { Link, createFileRoute } from '@tanstack/react-router';
import { ReceiptText } from 'lucide-react';

export const Route = createFileRoute('/_protected/(finance)/bills/$billId')({
  component: BillDetails,
});

function BillDetails() {
  const { billId } = Route.useParams();

  return (
    <main className="flex flex-col items-center gap-3 px-6 py-20 text-center text-[#233248]">
      <ReceiptText aria-hidden className="size-10 text-slate-400" />
      <h1 className="max-w-full break-words text-2xl font-bold">
        Bill #{billId}
      </h1>
      <p className="text-sm text-slate-500">
        Bill details are under development.
      </p>
      <Link
        to="/accounts"
        className="text-sm font-semibold text-primary-500 hover:underline"
      >
        Back to accounts
      </Link>
    </main>
  );
}
