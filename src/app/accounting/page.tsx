'use client';

import React, { useState } from 'react';

/* ---------------- Types ---------------- */
type TabKey = 'invoices' | 'transactions' | 'withdrawals' | 'topups' | 'transfers';

interface InvoiceRow {
  dateRange: string;
  id: string;
  amount: number;
  status: string;
  invoice: string;
}

interface TransactionRow {
  date: string;
  txId: string;
  type: string;
  amount: number;
  status: string;
}

interface WithdrawalRow {
  date: string;
  id: string;
  amount: number;
  fee: number;
  paidAmount: number;
  wallet: string;
  status: string;
}

interface TopUpRow {
  date: string;
  transferId: string;
  type: string;
  amount: number;
  status: string;
}

interface TransferRow {
  date: string;
  transferId: string;
  paidAmount: number;
  receivedAmount: number;
  type: string;
  wallet: string;
  status: string;
}

/* ---------------- Tabs ---------------- */
const tabs: { key: TabKey; label: string }[] = [
  { key: 'invoices', label: 'Invoices' },
  { key: 'transactions', label: 'Transactions' },
  { key: 'withdrawals', label: 'Withdrawals' },
  { key: 'topups', label: 'Top UPs' },
  { key: 'transfers', label: 'Transfers' },
];

/* ---------------- Helpers ---------------- */
const fmtAmount = (n: number) =>
  n
    .toLocaleString('en-GB', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
    .replace('.', ',');

/* ---------------- Dummy Data (adjust as you like) ---------------- */
const invoiceRows: InvoiceRow[] = [
  { dateRange: '11/08/25 - 17/08/25', id: '#399840 -11082025', amount: 0, status: '/', invoice: 'No report' },
  { dateRange: '04/08/25 - 10/08/25', id: '#399840 -04082025', amount: 0, status: '/', invoice: 'No report' },
  { dateRange: '28/07/25 - 03/08/25', id: '#399840 -28072025', amount: 0, status: '/', invoice: 'No report' },
];

const transactionRows: TransactionRow[] = [
  { date: '17/08/25', txId: '#TX-99231', type: 'Bonus', amount: 0, status: 'Completed' },
  { date: '12/08/25', txId: '#TX-99207', type: 'Commission', amount: 0, status: 'Completed' },
  { date: '05/08/25', txId: '#TX-99151', type: 'Purchase', amount: 0, status: 'Pending' },
];

const withdrawalRows: WithdrawalRow[] = [
  { date: '18/08/25', id: '#WD-113', amount: 0, fee: 0, paidAmount: 0, wallet: '0xAB...29F4', status: 'Processing' },
  { date: '09/08/25', id: '#WD-111', amount: 0, fee: 0, paidAmount: 0, wallet: '0xAB...29F4', status: 'Paid' },
];

const topUpRows: TopUpRow[] = [
  { date: '16/08/25', transferId: '#TP-884', type: 'Card', amount: 0, status: 'Completed' },
];

const transferRows: TransferRow[] = [
  { date: '19/08/25', transferId: '#TR-211', paidAmount: 0, receivedAmount: 0, type: 'Internal', wallet: '0xAB...29F4', status: 'Completed' },
  { date: '02/08/25', transferId: '#TR-204', paidAmount: 0, receivedAmount: 0, type: 'External', wallet: '0xF1...7C9D', status: 'Completed' },
];

/* ---------------- Page ---------------- */
export default function AccountingPage() {
  const [active, setActive] = useState<TabKey>('invoices');

  return (
    <div className="mx-auto w-full container py-8">
      <h1 className="mb-8 text-5xl font-extrabold tracking-tight md:text-4xl sm:text-3xl">Accounting</h1>

      {/* Tabs */}
      <div className="mb-8 flex flex-wrap gap-3">
        {tabs.map((t) => (
          <TabButton key={t.key} active={active === t.key} onClick={() => setActive(t.key)}>
            {t.label}
          </TabButton>
        ))}
      </div>

      {/* Content */}
      <div className="w-full">
        {active === 'invoices' && (
          <ResponsiveTable<InvoiceRow>
            headers={['Date', 'Invoice ID', 'Amount', 'Status', 'Invoice']}
            rows={invoiceRows}
            columns={[
              (r) => r.dateRange,
              (r) => r.id,
              (r) => fmtAmount(r.amount),
              (r) => r.status,
              (r) => r.invoice,
            ]}
            emptyMessage="No invoices."
          />
        )}

        {active === 'transactions' && (
          <ResponsiveTable<TransactionRow>
            headers={['Date', 'Transaction ID', 'Type', 'Amount', 'Status']}
            rows={transactionRows}
            columns={[
              (r) => r.date,
              (r) => r.txId,
              (r) => r.type,
              (r) => fmtAmount(r.amount),
              (r) => r.status,
            ]}
            emptyMessage="You don’t have any transactions."
          />
        )}

        {active === 'withdrawals' && (
          <ResponsiveTable<WithdrawalRow>
            headers={['Date', 'Id', 'Amount', 'Fee', 'Paid amount', 'Wallet', 'Status']}
            rows={withdrawalRows}
            columns={[
              (r) => r.date,
              (r) => r.id,
              (r) => fmtAmount(r.amount),
              (r) => fmtAmount(r.fee),
              (r) => fmtAmount(r.paidAmount),
              (r) => r.wallet,
              (r) => r.status,
            ]}
            emptyMessage="You don’t have any withdrawals."
          />
        )}

        {active === 'topups' && (
          <ResponsiveTable<TopUpRow>
            headers={['Date', 'Transfer ID', 'Type', 'Amount', 'Status']}
            rows={topUpRows}
            columns={[
              (r) => r.date,
              (r) => r.transferId,
              (r) => r.type,
              (r) => fmtAmount(r.amount),
              (r) => r.status,
            ]}
            emptyMessage="You don’t have any Top Ups."
          />
        )}

        {active === 'transfers' && (
          <ResponsiveTable<TransferRow>
            headers={['Date', 'Transfer ID', 'Paid amount', 'Received amount', 'Type', 'Wallet', 'Status']}
            rows={transferRows}
            columns={[
              (r) => r.date,
              (r) => r.transferId,
              (r) => fmtAmount(r.paidAmount),
              (r) => fmtAmount(r.receivedAmount),
              (r) => r.type,
              (r) => r.wallet,
              (r) => r.status,
            ]}
            emptyMessage="You don’t have any withdrawals."
          />
        )}
      </div>
    </div>
  );
}

/* ---------------- Reusable UI ---------------- */

function TabButton({
  active,
  onClick,
  children,
}: {
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={[
        'rounded-full px-6 py-2 text-sm font-semibold shadow-sm transition',
        active ? 'bg-[#315591] text-white' : 'bg-white text-black hover:bg-gray-50',
      ].join(' ')}
    >
      {children}
    </button>
  );
}

/**
 * Renders:
 * - A semantic <table> on md+ screens
 * - Stacked, card-like rows on small screens
 */
function ResponsiveTable<T>({
  headers,
  rows,
  columns,
  emptyMessage,
}: {
  headers: string[];
  rows: T[];
  columns: Array<(row: T) => React.ReactNode>;
  emptyMessage: string;
}) {
  if (!rows.length) {
    return (
      <>
        <HeaderRow headers={headers} className="hidden md:grid" />
        <EmptyState message={emptyMessage} />
      </>
    );
  }

  return (
    <>
      {/* Desktop & tablet: semantic table */}
      <div className="hidden overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 md:block">
        <table className="min-w-full table-fixed">
          <thead>
            <tr className="text-left text-sm font-semibold text-black/80">
              {headers.map((h) => (
                <th key={h} className="px-6 py-4">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-black/5 text-sm text-black/80">
                {columns.map((col, j) => (
                  <td key={j} className="px-6  py-4 align-middle">{col(r)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: stacked cards */}
      <div className="md:hidden">
        {rows.map((r, i) => (
          <div
            key={i}
            className="mb-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5"
          >
            {headers.map((h, idx) => (
              <div key={h} className="grid grid-cols-2 gap-2 py-1 text-sm">
                <div className="font-semibold text-black/70">{h}</div>
                <div className="text-black/90">{columns[idx](r)}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

function HeaderRow({ headers, className = '' }: { headers: string[]; className?: string }) {
  return (
    <div
      className={`mb-4 grid grid-cols-5 gap-4 px-2 text-sm font-semibold text-black/80 ${className}`}
    >
      {headers.map((h) => (
        <div key={h}>{h}</div>
      ))}
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-64 items-center justify-center">
      <p className="text-xl font-extrabold text-black/90">{message}</p>
    </div>
  );
}
