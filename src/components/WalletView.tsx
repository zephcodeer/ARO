import { ChevronRight, Globe2, ShieldCheck, Ticket } from 'lucide-react';
import { Brand } from './Brand';

export function WalletView({
  budget,
  days,
  onBudget,
  onDays,
  onTickets,
  onToast,
}: {
  budget: string;
  days: string;
  onBudget: (value: string) => void;
  onDays: (value: string) => void;
  onTickets: () => void;
  onToast: (text: string) => void;
}) {
  const numericBudget = Number(budget);
  const numericDays = Number(days);
  const daysInvalid = days.trim() !== '' && (Number.isNaN(numericDays) || numericDays < 1 || numericDays > 90);
  const count = Math.min(90, Math.max(1, Number.isFinite(numericDays) && numericDays >= 1 ? Math.round(numericDays) : 1));
  const daily = Number.isFinite(numericBudget) && numericBudget > 0 ? Math.round(numericBudget / count) : 0;

  return (
    <div className="wallet-page page-enter">
      <div className="page-heading">
        <span className="eyebrow">TRAVEL WALLET</span>
        <h1>
          Keep the details
          <br />
          in one place.
        </h1>
        <p>Tickets, plans, and a simple budget note for your trip.</p>
      </div>

      <section className="wallet-card">
        <div className="wallet-card-top">
          <Brand compact />
          <span className="wallet-tag">TRAVEL NOTES</span>
        </div>
        <div className="wallet-card-copy">
          <span>YOUR NEXT JOURNEY</span>
          <strong>Namangan</strong>
          <small>Namangan Region · Uzbekistan</small>
        </div>
        <div className="wallet-card-bottom">
          <span>ARO TRAVEL WALLET</span>
          <span>LOCAL PREVIEW</span>
        </div>
      </section>

      <div className="integration-note">
        <ShieldCheck size={19} aria-hidden="true" />
        <span>
          <strong>Payments are not connected</strong>
          <small>This preview does not hold money, store cards, or confirm transactions.</small>
        </span>
      </div>

      <div className="wallet-actions">
        <button onClick={onTickets}>
          <span aria-hidden="true">
            <Ticket size={19} />
          </span>
          <b>Tickets &amp; bookings</b>
          <small>View passes and confirmations</small>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
        <button onClick={() => onToast('Currency rates are not connected; no conversion is shown')}>
          <span aria-hidden="true">
            <Globe2 size={19} />
          </span>
          <b>Currency tools</b>
          <small>Exchange rates unavailable</small>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
      </div>

      <section className="budget-card">
        <div className="budget-title">
          <div>
            <span className="eyebrow">A SIMPLE PLANNING TOOL</span>
            <h2>Split a trip budget</h2>
          </div>
          <span className="budget-symbol">UZS</span>
        </div>
        <p>
          Example estimate · editable · not a quote. Divide your own estimate across the days you enter; no exchange
          rate or spending recommendation is provided.
        </p>
        <div className="budget-inputs">
          <label>
            Trip total (UZS)
            <input
              type="number"
              min="0"
              inputMode="numeric"
              value={budget}
              onChange={(event) => onBudget(event.target.value)}
              placeholder="Enter an amount"
            />
          </label>
          <label>
            Days (1–90)
            <input
              type="number"
              min="1"
              max="90"
              inputMode="numeric"
              value={days}
              aria-invalid={daysInvalid}
              onChange={(event) => onDays(event.target.value)}
            />
          </label>
        </div>
        {daysInvalid && (
          <p className="input-hint" role="alert">
            Enter between 1 and 90 days for an accurate daily split.
          </p>
        )}
        {daily > 0 && (
          <div className="budget-result">
            <span>Simple daily split</span>
            <strong className="tabular-nums">
              {daily.toLocaleString('en-US')} <small>UZS / day</small>
            </strong>
          </div>
        )}
      </section>
    </div>
  );
}
