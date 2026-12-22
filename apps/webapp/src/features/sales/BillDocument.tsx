import {
  Banknote,
  CalendarDays,
  CircleCheck,
  Clock,
  CreditCard,
  Landmark,
  ReceiptText,
} from 'lucide-react';
import type React from 'react';

import PrintLayout from '@/components/print/PrintLayout';

import { money, timestamp } from '../accounts/__helpers';
import { fee, shortId } from './__helpers';
import type { Bill } from './__types';

type Props = { bill: Bill; title: string };

const BillDocument: React.FC<Props> = ({ bill, title }) => {
  const paid = bill.status === 'PAID';
  const booking = bill.billType === 'RESERVATION_FEE';

  const PaymentIcon =
    bill.paymentType === 'CASH'
      ? Banknote
      : bill.paymentType === 'CREDIT_CARD'
        ? CreditCard
        : Landmark;

  return (
    <PrintLayout
      title={title}
      patient={bill.patient}
      address={bill.address}
      clinic={bill.clinicName}
      clinicAddress={bill.clinicAddress}
      badge={
        paid ? (
          <span className="badge success">
            <CircleCheck /> Paid
          </span>
        ) : (
          <span className="badge">
            <Clock /> Unpaid
          </span>
        )
      }
      details={
        <>
          <h2>
            <CalendarDays />
            Reservation
          </h2>
          <strong>{shortId(bill.reservationId)}</strong>
          <p>Issued {timestamp(bill.createdAt)}</p>
        </>
      }
    >
      <h2>
        <ReceiptText />
        Charges
      </h2>
      <table>
        <thead>
          <tr>
            <th>Item</th>
            {(booking || bill.items.length > 0) && <th className="qty">Qty</th>}
            <th className="amount">Amount</th>
          </tr>
        </thead>
        <tbody>
          {bill.items.length ? (
            bill.items.map((item, index) => {
              const cents = Math.round(Number(item.amount) * 100);
              const showUnit = item.quantity > 1 && cents % item.quantity === 0;

              return (
                <tr key={index}>
                  <td>
                    {item.name}
                    <small>
                      {item.category}
                      {showUnit &&
                        ' · ' +
                          money(cents / item.quantity / 100, true) +
                          ' each'}
                    </small>
                  </td>
                  <td className="qty">{item.quantity}</td>
                  <td className="amount">{money(item.amount, true)}</td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td>{fee[bill.billType]}</td>
              {booking && <td className="qty">1</td>}
              <td className="amount">{money(bill.amount, true)}</td>
            </tr>
          )}
        </tbody>
      </table>
      <footer>
        <div className="row total">
          {paid ? 'Total paid' : 'Total due'}
          <strong>{money(bill.amount, true)}</strong>
        </div>
        {paid ? (
          <div className="payment">
            <h2>
              <PaymentIcon />
              Payment details
            </h2>
            <div className="row">
              <b>{bill.methodName ?? bill.paymentType}</b>
              {bill.paidAt && <p>{timestamp(bill.paidAt)}</p>}
            </div>
            {bill.tendered && (
              <>
                <div className="row">
                  Received<span>{money(bill.tendered, true)}</span>
                </div>
                <div className="row">
                  Change
                  <span>
                    {money(Number(bill.tendered) - Number(bill.amount), true)}
                  </span>
                </div>
              </>
            )}
          </div>
        ) : (
          <p className="payment">
            Please quote bill #{bill.id} when arranging payment with the clinic.
          </p>
        )}
      </footer>
    </PrintLayout>
  );
};

export default BillDocument;
