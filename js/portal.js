'use strict';
(function () {
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (v, c = 'TZS') => new Intl.NumberFormat('en-TZ', { style: 'currency', currency: c || 'TZS', maximumFractionDigits: 2 }).format(Number(v || 0));
  const date = (v) => (v ? new Date(v).toLocaleDateString() : '—');
  const rawToken = (window.location.hash || '').replace(/^#/, '').trim() || new URLSearchParams(window.location.search).get('token') || '';
  const errEl = document.getElementById('portalError');
  const contentEl = document.getElementById('portalContent');
  const titleEl = document.getElementById('portalCustomer');

  if (!/^[a-f0-9]{48,64}$/i.test(rawToken)) {
    titleEl.textContent = 'Portal access unavailable';
    errEl.textContent = 'This portal link is missing or invalid. Please request a new link from THOMMIC TECH.';
    errEl.classList.remove('hidden');
    return;
  }

  fetch(`/api/portal/${encodeURIComponent(rawToken)}`, { headers: { Accept: 'application/json' } })
    .then(async (res) => {
      const data = await res.json().catch(() => ({ error: 'Unable to load portal.' }));
      if (!res.ok) throw new Error(data.error || 'Portal link expired or invalid.');
      return data;
    })
    .then((d) => {
      titleEl.textContent = d.customer.customer_name || 'Customer Account';
      const balances = (d.balances || []).map((b) =>
        `<div class="stat"><p>${esc(b.currency)} Outstanding</p><strong>${money(b.outstanding, b.currency)}</strong><small>Invoiced ${money(b.invoiced, b.currency)} · Paid ${money(b.paid, b.currency)}</small></div>`
      ).join('') || '<div class="stat"><p>Account Balance</p><strong>—</strong><small>No active invoices</small></div>';

      const projects = (d.projects || []).map((p) =>
        `<div class="list-row"><div><strong>${esc(p.project_name)}</strong><small>Start: ${date(p.start_date)} · Deadline: ${date(p.deadline)}</small></div><span class="badge ${esc(p.status)}">${esc(p.status)}</span></div>`
      ).join('') || '<p class="muted">No active projects.</p>';

      const invoices = (d.invoices || []).map((i) =>
        `<tr><td>${esc(i.invoice_number)}</td><td>${date(i.due_date)}</td><td><span class="badge ${esc(i.status)}">${esc(i.status)}</span></td><td>${money(i.amount, i.currency)}</td></tr>`
      ).join('') || '<tr><td colspan="4" class="empty">No invoices issued.</td></tr>';

      const payments = (d.payments || []).map((p) =>
        `<tr><td>${date(p.payment_date)}</td><td>${esc(p.invoice_number)}</td><td>${esc(p.payment_method)}</td><td>${money(p.amount, p.currency)}</td></tr>`
      ).join('') || '<tr><td colspan="4" class="empty">No payments recorded.</td></tr>';

      contentEl.innerHTML = `
        <div class="stats" style="margin-bottom:18px">${balances}</div>
        <div class="grid-two">
          <section class="panel"><h2>Projects</h2><div class="list">${projects}</div></section>
          <section class="panel"><h2>Payments</h2><div class="table-wrap"><table><thead><tr><th>Date</th><th>Invoice</th><th>Method</th><th>Amount</th></tr></thead><tbody>${payments}</tbody></table></div></section>
        </div>
        <section class="panel" style="margin-top:18px"><h2>Invoices</h2><div class="table-wrap"><table><thead><tr><th>Invoice</th><th>Due Date</th><th>Status</th><th>Amount</th></tr></thead><tbody>${invoices}</tbody></table></div></section>
      `;
    })
    .catch((err) => {
      titleEl.textContent = 'Portal access unavailable';
      errEl.textContent = err.message;
      errEl.classList.remove('hidden');
    });
})();
