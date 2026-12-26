import { en } from "@/lib/i18n/en";
import {
  buildVariantLabel,
  formatBdt,
  formatDhakaDateTime,
} from "@/lib/orders/adminOrderState";
import { getDiscountBreakdown } from "@/lib/store/cartValidation";
import type { AdminOrderDetail } from "@/lib/types/adminOrderTypes";

const copy = en.adminOrders.detail;

function attributesToOptions(attributes: Record<string, unknown>): Record<string, string> {
  const options: Record<string, string> = {};
  for (const [key, value] of Object.entries(attributes)) {
    if (value !== null && value !== undefined && String(value).trim()) {
      options[key] = String(value);
    }
  }
  return options;
}

export function AdminOrderInvoice({ order }: { order: AdminOrderDetail }) {
  const breakdown = getDiscountBreakdown(order.discount, order.coupon_discount);

  return (
    <section
      aria-label={copy.invoiceHeading}
      className="rounded-lg border border-border bg-card p-6 text-foreground print:rounded-none print:border-0 print:p-0"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
        <div>
          <p className="text-xl font-semibold tracking-tight">{en.brand.name}</p>
          <p className="mt-1 text-sm text-muted-foreground">{copy.invoiceFooter}</p>
        </div>
        <div className="text-right">
          <h2 className="text-lg font-semibold uppercase tracking-wide">
            {copy.invoiceHeading}
          </h2>
          <p className="mt-1 font-mono text-sm">{order.order_number}</p>
        </div>
      </div>

      <div className="grid gap-4 py-4 text-sm sm:grid-cols-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {copy.invoiceOrderNumber}
          </p>
          <p className="mt-1 font-mono font-medium">{order.order_number}</p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {copy.invoiceDate}
          </p>
          <p className="mt-1">{formatDhakaDateTime(order.created_at)}</p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {copy.invoiceStatus}
          </p>
          <p className="mt-1">{order.status}</p>
        </div>
      </div>

      <div className="grid gap-4 border-t border-border py-4 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {copy.invoiceCustomer}
          </p>
          <p className="mt-1 font-medium">{order.name}</p>
          <p className="mt-0.5">{order.phone}</p>
          <p className="mt-0.5 text-muted-foreground">
            {order.address}, {order.thana}, {order.district}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {copy.invoicePayment}
          </p>
          <p className="mt-1">{copy.cod}</p>
          {order.note ? (
            <p className="mt-1 text-muted-foreground">
              {en.adminOrders.customOrder.noteLabel.replace(" (optional)", "")}: {order.note}
            </p>
          ) : null}
        </div>
      </div>

      <div className="overflow-x-auto border-t border-border pt-4">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th scope="col" className="py-2 pr-3 font-medium">
                {copy.item}
              </th>
              <th scope="col" className="py-2 pr-3 text-right font-medium">
                {copy.unitPrice}
              </th>
              <th scope="col" className="py-2 pr-3 text-right font-medium">
                {copy.qty}
              </th>
              <th scope="col" className="py-2 text-right font-medium">
                {copy.lineTotal}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {order.items.map((item) => (
              <tr key={item.id}>
                <td className="py-2 pr-3">
                  <p className="font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {buildVariantLabel(attributesToOptions(item.attributes), item.sku)}
                  </p>
                </td>
                <td className="py-2 pr-3 text-right tabular-nums">{formatBdt(item.price)}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{item.qty}</td>
                <td className="py-2 text-right font-medium tabular-nums">
                  {formatBdt(item.line_total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex justify-end border-t border-border pt-4">
        <dl className="w-full max-w-xs space-y-1.5 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{copy.subtotal}</dt>
            <dd className="tabular-nums">{formatBdt(order.subtotal)}</dd>
          </div>
          {breakdown.couponDiscountPaisa > 0 ? (
            <>
              {breakdown.offerDiscountPaisa > 0 ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{copy.offerDiscount}</dt>
                  <dd className="tabular-nums">−{formatBdt(breakdown.offerDiscount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-4 text-emerald-700 dark:text-emerald-400 print:text-foreground">
                <dt>
                  {copy.couponDiscount}
                  {order.coupon_code ? ` (${order.coupon_code})` : ""}
                </dt>
                <dd className="tabular-nums">−{formatBdt(breakdown.couponDiscount)}</dd>
              </div>
            </>
          ) : (
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{copy.discount}</dt>
              <dd className="tabular-nums">{formatBdt(order.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{copy.delivery}</dt>
            <dd className="tabular-nums">{formatBdt(order.delivery_charge)}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-border pt-2 text-base font-semibold">
            <dt>{copy.total}</dt>
            <dd className="tabular-nums">{formatBdt(order.total)}</dd>
          </div>
        </dl>
      </div>

      <p className="mt-6 border-t border-border pt-4 text-center text-xs text-muted-foreground">
        {copy.invoiceThankYou}
      </p>
    </section>
  );
}
