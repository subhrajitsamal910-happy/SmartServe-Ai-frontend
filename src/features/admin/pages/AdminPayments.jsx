import { useState } from "react";

import { useDashboard } from "../hooks/useDashboard";

import usePaymentFilters from "../hooks/usePaymentFilters";

import { selectPayments } from "../utils/payments";

import Dialog from "../components/Dialog";

import Icon from "../components/Icon";

import {
  PaymentDialog,
} from "../components/PaymentDialogs";

import {
  PaymentBanner,
  PaymentOverview,
  PaymentStats,
  TransactionList,
} from "../components/PaymentSummary";

import PaymentTable from "../components/PaymentTable";

import c from "../styles/AdminPayments.module.css";

export default function AdminPayments() {
  const { data } = useDashboard();

  const query = usePaymentFilters();

  const {
    filters,
    view,
    action,
    update,
    clear,
  } = query;

  const [allOpen, setAllOpen] = useState(false);

  // Filter payment transactions

  const rows = selectPayments(
    data.payments,
    filters
  );

  // Get available payment methods

  const methods = [
    ...new Set(
      data.payments.map((r) => r.method)
    ),
  ];

  // Open transaction details

  const open = (id, nextAction) => {
    setAllOpen(false);

    update({
      view: id,
      action: nextAction,
    });
  };

  return (
    <div className={c.page}>

      {/* Payment Management Banner */}

      <PaymentBanner />

      {/* Payment Statistics Cards */}

      <PaymentStats
        rows={data.payments}
        status={filters.status}
        onFilter={(status, reset) =>
          reset
            ? clear()
            : update({ status })
        }
      />

      {/* Main Payment Workspace */}

      <div className={c.workspace}>

        {/* Payment Table */}

        <PaymentTable
          rows={rows}
          methods={methods}
          query={query}
          onOpen={open}
        />

        {/* Right Sidebar */}

        <aside className={c.side}>

          {/* Payment Overview Chart */}

          <PaymentOverview
            rows={rows}
            onSelect={(status) =>
              update({
                status:
                  filters.status === status
                    ? ""
                    : status,
              })
            }
          />

          {/* Recent Transactions */}

          <section className={c.panel}>

            <div className={c.recentHeader}>

              <h2>
                <Icon name="bolt" />
                Recent Transactions
              </h2>

              <button
                type="button"
                disabled={!rows.length}
                onClick={() => setAllOpen(true)}
              >
                View All

                <Icon
                  name="arrowRight"
                  size={14}
                />
              </button>

            </div>

            <TransactionList
              rows={rows.slice(0, 3)}
              onOpen={open}
            />

          </section>

        </aside>

      </div>

      {/* All Transactions Drawer */}

      {allOpen && (
        <Dialog
          title={`Transactions (${rows.length})`}
          icon="history"
          variant="drawer"
          onClose={() => setAllOpen(false)}
        >
          <TransactionList
            rows={rows}
            onOpen={open}
          />
        </Dialog>
      )}

      {/* Payment Details Popup */}

      {view && (
        <PaymentDialog
          key={view}
          row={data.payments.find(
            (r) => r.id === view
          )}
          action={action}
          onClose={() =>
            update(
              {
                view: null,
                action: null,
              },
              {
                replace: true,
              }
            )
          }
        />
      )}

    </div>
  );
}