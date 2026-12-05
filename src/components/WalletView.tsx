import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  Car,
  ChevronRight,
  Minus,
  Plus,
  ShoppingBag,
  SlidersHorizontal,
  Ticket,
  Trash2,
  User,
  Utensils,
  X,
} from 'lucide-react';
import type { WalletCategory, WalletTransaction } from '../types';

type ActiveWalletSheet = 'none' | 'fund' | 'expense' | 'budget';

const EXPENSE_CATEGORIES: Exclude<WalletCategory, 'Top-up'>[] = [
  'Dining',
  'Transport',
  'Tickets',
  'Crafts',
];

const ALL_FILTERS: Array<'All' | WalletCategory> = [
  'All',
  'Dining',
  'Transport',
  'Tickets',
  'Crafts',
  'Top-up',
];

const FUND_PRESETS = [100000, 250000, 500000] as const;
const EXPENSE_PRESETS = [25000, 50000, 120000] as const;
const DAY_PRESETS = [1, 3, 5, 7] as const;

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 18) return 'Good Afternoon';
  return 'Good Evening';
}

function categoryIcon(category: WalletCategory) {
  switch (category) {
    case 'Dining':
      return <Utensils size={17} strokeWidth={1.9} aria-hidden="true" />;
    case 'Transport':
      return <Car size={17} strokeWidth={1.9} aria-hidden="true" />;
    case 'Tickets':
      return <Ticket size={17} strokeWidth={1.9} aria-hidden="true" />;
    case 'Crafts':
      return <ShoppingBag size={17} strokeWidth={1.9} aria-hidden="true" />;
    case 'Top-up':
      return <ArrowDownLeft size={17} strokeWidth={2} aria-hidden="true" />;
  }
}

export function WalletView({
  travelerName = 'Namangan Traveler',
  budget,
  days,
  entries,
  onBudget,
  onDays,
  onEntries,
  onTickets,
  onNotifications,
  onToast,
}: {
  travelerName?: string;
  budget: string;
  days: string;
  entries: WalletTransaction[];
  onBudget: (value: string) => void;
  onDays: (value: string) => void;
  onEntries: (next: WalletTransaction[]) => void;
  onTickets: () => void;
  onNotifications: () => void;
  onToast: (text: string) => void;
}) {
  const [activeSheet, setActiveSheet] = useState<ActiveWalletSheet>('none');
  const [showAllTransactions, setShowAllTransactions] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<'All' | WalletCategory>('All');

  const [fundAmount, setFundAmount] = useState('250000');
  const [fundNote, setFundNote] = useState('Trip Budget Top-up');

  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseCategory, setExpenseCategory] = useState<Exclude<WalletCategory, 'Top-up'>>('Dining');
  const [expenseAmount, setExpenseAmount] = useState('');

  const [draftBudget, setDraftBudget] = useState(budget);
  const [draftDays, setDraftDays] = useState(days);

  useEffect(() => {
    if (activeSheet === 'none') return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setActiveSheet('none');
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeSheet]);

  const numericBudget = Math.max(0, Number.isFinite(Number(budget)) ? Math.round(Number(budget)) : 0);
  const numericDays = Number(days);
  const count = Math.min(90, Math.max(1, Number.isFinite(numericDays) && numericDays >= 1 ? Math.round(numericDays) : 1));

  const totalSpent = useMemo(
    () => entries.reduce((sum, item) => (item.type === 'expense' ? sum + item.amountUZS : sum), 0),
    [entries],
  );

  const remaining = Math.max(0, numericBudget - totalSpent);
  const dailyAllowance = remaining > 0 ? Math.round(remaining / count) : 0;
  const spentRatio = numericBudget > 0 ? Math.min(1, totalSpent / numericBudget) : 0;

  const filteredEntries = useMemo(() => {
    if (!showAllTransactions || categoryFilter === 'All') return entries;
    return entries.filter((item) => item.category === categoryFilter);
  }, [entries, showAllTransactions, categoryFilter]);

  const visibleEntries = showAllTransactions ? filteredEntries : entries.slice(0, 3);

  function openBudgetSheet() {
    setDraftBudget(String(numericBudget || ''));
    setDraftDays(String(count));
    setActiveSheet('budget');
  }

  function stepDays(delta: number) {
    const next = Math.min(90, Math.max(1, count + delta));
    onDays(String(next));
  }

  function handleSaveBudgetSplit(event: React.FormEvent) {
    event.preventDefault();
    const parsedBudget = Math.round(Number(draftBudget));
    const parsedDays = Math.round(Number(draftDays));
    if (!Number.isFinite(parsedBudget) || parsedBudget < 0) {
      onToast('Enter a valid UZS budget total');
      return;
    }
    if (!Number.isFinite(parsedDays) || parsedDays < 1 || parsedDays > 90) {
      onToast('Days must be between 1 and 90');
      return;
    }
    onBudget(String(parsedBudget));
    onDays(String(parsedDays));
    setActiveSheet('none');
    onToast('Trip budget split updated');
  }

  function handleAddFund(event: React.FormEvent) {
    event.preventDefault();
    const amount = Math.round(Number(fundAmount));
    if (!Number.isFinite(amount) || amount <= 0) {
      onToast('Enter a valid UZS amount');
      return;
    }
    const nextBudget = numericBudget + amount;
    onBudget(String(nextBudget));
    const newEntry: WalletTransaction = {
      id: `tx-fund-${Date.now()}`,
      title: fundNote.trim() || 'Trip Budget Top-up',
      category: 'Top-up',
      dateLabel: 'Just now',
      amountUZS: amount,
      type: 'fund',
    };
    onEntries([newEntry, ...entries]);
    setActiveSheet('none');
    onToast(`Added ${amount.toLocaleString('en-US')} UZS to trip budget`);
  }

  function handleLogExpense(event: React.FormEvent) {
    event.preventDefault();
    const amount = Math.round(Number(expenseAmount));
    if (!expenseTitle.trim()) {
      onToast('Enter a short expense description');
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      onToast('Enter a valid UZS expense amount');
      return;
    }
    const newEntry: WalletTransaction = {
      id: `tx-exp-${Date.now()}`,
      title: expenseTitle.trim(),
      category: expenseCategory,
      dateLabel: 'Just now',
      amountUZS: amount,
      type: 'expense',
    };
    onEntries([newEntry, ...entries]);
    setExpenseTitle('');
    setExpenseAmount('');
    setActiveSheet('none');
    onToast(`Logged ${amount.toLocaleString('en-US')} UZS`);
  }

  function removeTransaction(entry: WalletTransaction) {
    if (entry.type === 'fund') {
      const adjusted = Math.max(0, numericBudget - entry.amountUZS);
      onBudget(String(adjusted));
    }
    onEntries(entries.filter((item) => item.id !== entry.id));
    onToast('Entry removed');
  }

  const draftBudgetNum = Math.max(0, Number.isFinite(Number(draftBudget)) ? Math.round(Number(draftBudget)) : 0);
  const draftDaysNum = Math.min(90, Math.max(1, Number.isFinite(Number(draftDays)) && Number(draftDays) >= 1 ? Math.round(Number(draftDays)) : 1));
  const draftPreviewRemaining = Math.max(0, draftBudgetNum - totalSpent);
  const draftPreviewDaily = Math.round(draftPreviewRemaining / draftDaysNum);

  return (
    <>
      <div className="wallet-page page-enter">
        <header className="wallet-greeting-bar">
          <div className="wallet-profile-chip">
            <span className="wallet-avatar" aria-hidden="true">
              <User size={19} strokeWidth={1.9} />
            </span>
            <div className="wallet-greeting-copy">
              <span>{getGreeting()}</span>
              <strong>{travelerName}</strong>
            </div>
          </div>
          <button
            type="button"
            className="wallet-bell-btn"
            onClick={onNotifications}
            aria-label="Open notifications"
          >
            <Bell size={19} strokeWidth={1.85} aria-hidden="true" />
          </button>
        </header>

        <div className="wallet-workspace-grid">
          <div className="wallet-primary-col">
            <div className="wallet-section-head">
              <h1>My Wallet</h1>
            </div>

            <section className="wallet-obsidian-card" aria-label="Namangan trip balance card">
              <div className="wallet-card-top">
                <span className="wallet-card-brand">ARO Wallet</span>
                <span className="wallet-card-currency">UZS</span>
              </div>

              <div className="wallet-balance-block">
                <span className="wallet-balance-label">Current Balance</span>
                <strong className="wallet-balance-value tabular-nums">
                  {remaining.toLocaleString('en-US')} <small>UZS</small>
                </strong>
                <span className="wallet-daily-chip tabular-nums">
                  {dailyAllowance.toLocaleString('en-US')} UZS / day · {count} {count === 1 ? 'day' : 'days'}
                </span>
              </div>

              <div className="wallet-card-bottom">
                <span className="wallet-card-number tabular-nums">•••• •••• •••• 2026</span>
                <button type="button" className="wallet-card-plan-btn" onClick={openBudgetSheet}>
                  <span className="tabular-nums">{count}D Split</span>
                  <ChevronRight size={14} aria-hidden="true" />
                </button>
              </div>
            </section>

            <div className="wallet-actions-grid" role="group" aria-label="Wallet quick actions">
              <button
                type="button"
                className="wallet-action-tile"
                onClick={() => {
                  setFundAmount('250000');
                  setActiveSheet('fund');
                }}
              >
                <span className="wallet-tile-badge" aria-hidden="true">
                  <Plus size={18} strokeWidth={2.2} />
                </span>
                <strong>Add Fund</strong>
              </button>

              <button
                type="button"
                className="wallet-action-tile"
                onClick={() => setActiveSheet('expense')}
              >
                <span className="wallet-tile-badge" aria-hidden="true">
                  <ArrowUpRight size={18} strokeWidth={2.2} />
                </span>
                <strong>Log Expense</strong>
              </button>

              <button type="button" className="wallet-action-tile" onClick={onTickets}>
                <span className="wallet-tile-badge" aria-hidden="true">
                  <Ticket size={18} strokeWidth={2} />
                </span>
                <strong>Tickets</strong>
              </button>
            </div>

            <section className="wallet-pace-card" aria-label="Trip budget pace">
              <div className="wallet-pace-head">
                <div>
                  <span className="wallet-pace-kicker">Daily Allowance</span>
                  <strong className="wallet-pace-amount tabular-nums">
                    {dailyAllowance.toLocaleString('en-US')} <small>UZS / day</small>
                  </strong>
                </div>
                <button type="button" className="wallet-pace-edit" onClick={openBudgetSheet}>
                  <SlidersHorizontal size={14} aria-hidden="true" />
                  <span>Adjust</span>
                </button>
              </div>

              <div className="wallet-pace-track" aria-hidden="true">
                <span
                  className="wallet-pace-fill"
                  style={{ transform: `scaleX(${Math.max(0.03, spentRatio)})` }}
                />
              </div>

              <div className="wallet-pace-foot">
                <span className="wallet-pace-meta tabular-nums">
                  {totalSpent.toLocaleString('en-US')} spent of {numericBudget.toLocaleString('en-US')} UZS
                </span>
                <div className="wallet-day-stepper" role="group" aria-label="Adjust trip days">
                  <button
                    type="button"
                    onClick={() => stepDays(-1)}
                    disabled={count <= 1}
                    aria-label="Decrease trip days"
                  >
                    <Minus size={13} />
                  </button>
                  <span className="tabular-nums">{count}d</span>
                  <button
                    type="button"
                    onClick={() => stepDays(1)}
                    disabled={count >= 90}
                    aria-label="Increase trip days"
                  >
                    <Plus size={13} />
                  </button>
                </div>
              </div>
            </section>
          </div>

          <section className="wallet-ledger-col" aria-label="Trip transactions">
            <div className="wallet-ledger-head">
              <h2>Transaction</h2>
              {entries.length > 3 && (
                <button
                  type="button"
                  className="wallet-view-all"
                  onClick={() => {
                    setShowAllTransactions((open) => !open);
                    setCategoryFilter('All');
                  }}
                >
                  {showAllTransactions ? 'Show Less' : 'View All'}
                </button>
              )}
            </div>

            {showAllTransactions && entries.length > 0 && (
              <div className="wallet-filter-strip" role="group" aria-label="Filter transactions by category">
                {ALL_FILTERS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={categoryFilter === cat ? 'wallet-filter-btn is-active' : 'wallet-filter-btn'}
                    onClick={() => setCategoryFilter(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {visibleEntries.length === 0 ? (
              <div className="wallet-empty-ledger">
                <p>
                  {entries.length === 0
                    ? 'No trip expenses logged yet. Add a meal, ride, or ticket pass to track your UZS balance.'
                    : `No ${categoryFilter.toLowerCase()} entries recorded yet.`}
                </p>
                <button
                  type="button"
                  className="wallet-empty-cta"
                  onClick={() => {
                    if (entries.length === 0) {
                      setActiveSheet('expense');
                    } else {
                      setCategoryFilter('All');
                    }
                  }}
                >
                  {entries.length === 0 ? 'Log First Expense' : 'Show All Entries'}
                </button>
              </div>
            ) : (
              <ul className="wallet-tx-list">
                {visibleEntries.map((entry) => (
                  <li key={entry.id} className="wallet-tx-row">
                    <span
                      className={
                        entry.type === 'fund' ? 'wallet-tx-icon is-fund' : 'wallet-tx-icon'
                      }
                    >
                      {categoryIcon(entry.category)}
                    </span>
                    <div className="wallet-tx-copy">
                      <strong>{entry.title}</strong>
                      <span>
                        {entry.category} · {entry.dateLabel}
                      </span>
                    </div>
                    <div className="wallet-tx-right">
                      <span
                        className={
                          entry.type === 'fund'
                            ? 'wallet-tx-amount is-fund tabular-nums'
                            : 'wallet-tx-amount tabular-nums'
                        }
                      >
                        {entry.type === 'fund' ? '+' : '-'}
                        {entry.amountUZS.toLocaleString('en-US')} UZS
                      </span>
                      {showAllTransactions && (
                        <button
                          type="button"
                          className="wallet-tx-delete"
                          onClick={() => removeTransaction(entry)}
                          aria-label={`Remove ${entry.title}`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <p className="wallet-preview-note">
              Local travel budget tracker in UZS — balances and entries stay saved on this device.
            </p>
          </section>
        </div>
      </div>

      {activeSheet !== 'none' && (
        <div
          className="wallet-sheet-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) setActiveSheet('none');
          }}
        >
          <div
            className="wallet-modal-sheet"
            role="dialog"
            aria-modal="true"
            aria-label={
              activeSheet === 'fund'
                ? 'Add funds to trip budget'
                : activeSheet === 'expense'
                  ? 'Log a trip expense'
                  : 'Adjust trip budget and days'
            }
          >
            <span className="wallet-sheet-grabber" aria-hidden="true" />
            <div className="wallet-modal-head">
              <h3>
                {activeSheet === 'fund'
                  ? 'Add Fund'
                  : activeSheet === 'expense'
                    ? 'Log Expense'
                    : 'Trip Budget & Days'}
              </h3>
              <button
                type="button"
                className="wallet-modal-close"
                onClick={() => setActiveSheet('none')}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {activeSheet === 'fund' && (
              <form className="wallet-sheet-form" onSubmit={handleAddFund}>
                <div className="wallet-preset-row" role="group" aria-label="Quick top-up presets">
                  {FUND_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={
                        Number(fundAmount) === preset
                          ? 'wallet-preset-btn is-active'
                          : 'wallet-preset-btn'
                      }
                      onClick={() => setFundAmount(String(preset))}
                    >
                      +{preset.toLocaleString('en-US')}
                    </button>
                  ))}
                </div>

                <label>
                  Amount (UZS)
                  <input
                    type="number"
                    min="1000"
                    step="1000"
                    inputMode="numeric"
                    value={fundAmount}
                    onChange={(event) => setFundAmount(event.target.value)}
                    placeholder="250000"
                    required
                  />
                </label>

                <label>
                  Source note
                  <input
                    type="text"
                    value={fundNote}
                    onChange={(event) => setFundNote(event.target.value)}
                    placeholder="Cash reserve or card top-up"
                  />
                </label>

                <div className="wallet-sheet-actions">
                  <button
                    type="button"
                    className="wallet-sheet-cancel"
                    onClick={() => setActiveSheet('none')}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="wallet-sheet-submit">
                    Add to Budget
                  </button>
                </div>
              </form>
            )}

            {activeSheet === 'expense' && (
              <form className="wallet-sheet-form" onSubmit={handleLogExpense}>
                <label>
                  What was this for?
                  <input
                    type="text"
                    value={expenseTitle}
                    onChange={(event) => setExpenseTitle(event.target.value)}
                    placeholder="e.g. Taxi to Axsikent"
                    required
                  />
                </label>

                <div className="wallet-sheet-field">
                  <span>Category</span>
                  <div className="wallet-category-row" role="group" aria-label="Expense category">
                    {EXPENSE_CATEGORIES.map((category) => (
                      <button
                        key={category}
                        type="button"
                        className={
                          expenseCategory === category
                            ? 'wallet-preset-btn is-active'
                            : 'wallet-preset-btn'
                        }
                        onClick={() => setExpenseCategory(category)}
                      >
                        {category}
                      </button>
                    ))}
                  </div>
                </div>

                <label>
                  Amount (UZS)
                  <input
                    type="number"
                    min="100"
                    step="500"
                    inputMode="numeric"
                    value={expenseAmount}
                    onChange={(event) => setExpenseAmount(event.target.value)}
                    placeholder="45000"
                    required
                  />
                </label>

                <div className="wallet-preset-row" role="group" aria-label="Quick amount presets">
                  {EXPENSE_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={
                        Number(expenseAmount) === preset
                          ? 'wallet-preset-btn is-active'
                          : 'wallet-preset-btn'
                      }
                      onClick={() => setExpenseAmount(String(preset))}
                    >
                      {preset.toLocaleString('en-US')}
                    </button>
                  ))}
                </div>

                <div className="wallet-sheet-actions">
                  <button
                    type="button"
                    className="wallet-sheet-cancel"
                    onClick={() => setActiveSheet('none')}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="wallet-sheet-submit">
                    Save Expense
                  </button>
                </div>
              </form>
            )}

            {activeSheet === 'budget' && (
              <form className="wallet-sheet-form" onSubmit={handleSaveBudgetSplit}>
                <label>
                  Trip budget total (UZS)
                  <input
                    type="number"
                    min="0"
                    step="10000"
                    inputMode="numeric"
                    value={draftBudget}
                    onChange={(event) => setDraftBudget(event.target.value)}
                    placeholder="1200000"
                    required
                  />
                </label>

                <div className="wallet-sheet-field">
                  <span>Trip length (1–90 days)</span>
                  <div className="wallet-preset-row" role="group" aria-label="Quick day presets">
                    {DAY_PRESETS.map((d) => (
                      <button
                        key={d}
                        type="button"
                        className={
                          Number(draftDays) === d ? 'wallet-preset-btn is-active' : 'wallet-preset-btn'
                        }
                        onClick={() => setDraftDays(String(d))}
                      >
                        {d} {d === 1 ? 'Day' : 'Days'}
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    min="1"
                    max="90"
                    inputMode="numeric"
                    value={draftDays}
                    onChange={(event) => setDraftDays(event.target.value)}
                    required
                  />
                </div>

                <div className="wallet-sheet-preview">
                  <span>Updated daily allowance</span>
                  <strong className="tabular-nums">{draftPreviewDaily.toLocaleString('en-US')} UZS / day</strong>
                </div>

                <div className="wallet-sheet-actions">
                  <button
                    type="button"
                    className="wallet-sheet-cancel"
                    onClick={() => setActiveSheet('none')}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="wallet-sheet-submit">
                    Apply Split
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
