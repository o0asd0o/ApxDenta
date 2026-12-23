import type React from 'react';

import PrintLayout from '@/components/print/PrintLayout';

import { money, timestamp } from '../accounts/__helpers';
import { fee, shortId } from './__helpers';
import type { Bill } from './__types';

type Props = { bill: Bill; title: string };

const BillDocument: React.FC<Props> = ({ bill, title }) => {
  const paid = bill.status === 'PAID';
  const booking = bill.billType === 'RESERVATION_FEE';

  return (
    <PrintLayout
      title={title}
      patient={bill.patient}
      address={bill.address}
      clinic={bill.clinicName}
      clinicAddress={bill.clinicAddress}
      badge={
        <span className={paid ? 'badge success' : 'badge'}>
          {paid ? 'Paid' : 'Unpaid'}
        </span>
      }
      details={
        <>
          <h2>Reservation</h2>
          <strong>{shortId(bill.reservationId)}</strong>
          <p>{timestamp(bill.createdAt)}</p>
        </>
      }
    >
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
          <span>{paid ? 'Total paid' : 'Total due'}</span>
          <strong>{money(bill.amount, true)}</strong>
        </div>
        {paid ? (
          <div className="payment">
            <h2>Payment details</h2>
            <div className="row">
              <b>{bill.methodName ?? bill.paymentType}</b>
              {bill.paidAt && <p>{timestamp(bill.paidAt)}</p>}
            </div>
            {bill.tendered && (
              <>
                <div className="row">
                  <span>Received</span>
                  <span>{money(bill.tendered, true)}</span>
                </div>
                <div className="row">
                  <span>Change</span>
                  <span>
                    {money(Number(bill.tendered) - Number(bill.amount), true)}
                  </span>
                </div>
              </>
            )}
          </div>
        ) : (
          <p className="payment">Reference Bill #{bill.id} when paying.</p>
        )}
      </footer>
    </PrintLayout>
  );
};

export default BillDocument;
