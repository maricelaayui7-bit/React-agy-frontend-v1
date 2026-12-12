import React from 'react';
import type { InvoiceStatus } from '../../types';
import { INVOICE_STATUS_META } from '../../utils/invoice';

interface InvoiceStatusBadgeProps {
  status?: InvoiceStatus | null;
  size?: 'xs' | 'sm';
}

export const InvoiceStatusBadge: React.FC<InvoiceStatusBadgeProps> = ({
  status = 'PENDING',
  size = 'xs',
}) => {
  const resolvedStatus: InvoiceStatus = status && status in INVOICE_STATUS_META ? status : 'PENDING';
  const meta = INVOICE_STATUS_META[resolvedStatus];
  const sizeClass = size === 'sm' ? 'text-xs px-2.5 py-1' : 'text-[11px] px-2 py-0.5';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold border ${sizeClass} ${meta.badgeClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
};
