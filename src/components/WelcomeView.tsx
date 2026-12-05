import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Globe2,
  Landmark,
  Minus,
  Mountain,
  Palette,
  Plus,
  Sparkles,
  UserRound,
} from 'lucide-react';
import type { TravelPace } from '../types';
import { Brand } from './Brand';

export type OnboardingResult = {
  language: string;
  name: string;
  pace: TravelPace;
  days: string;
  budget: string;
  personalization: boolean;
};

type OnboardingLocale = {
  eyebrow: string;
  heroTitleStart: string;
  heroTitleEm: string;
  heroBody: string;
  getStarted: string;
  skip: string;
  moreLanguages: string;
  caption: string;
  bottomLeft: string;
  bottomRight: string;
  back: string;
  next: string;
  stepOf: (step: number) => string;
  step1Eyebrow: string;
  step1Title: string;
  step1Sub: string;
  nameLabel: string;
  namePlaceholder: string;
  paceLabel: string;
  step2Eyebrow: string;
  step2Title: string;
  step2Sub: string;
  daysLabel: string;
  dayUnit: (n: number) => string;
  budgetLabel: string;
  perDayLabel: string;
  step3Eyebrow: string;
  step3Title: string;
  step3Sub: string;
  personalizeTitle: string;
  personalizeSub: string;
  finishCta: string;
  paces: Record<TravelPace, { title: string; desc: string }>;
  budgets: { value: string; label: string; tag: string }[];
};

const ONBOARDING_COPY: Record<'en' | 'uz' | 'ru', OnboardingLocale> = {
  en: {
    eyebrow: 'NAMANGAN · FERGANA VALLEY',
    heroTitleStart: 'Take the long way.',
    heroTitleEm: 'Find more.',
    heroBody: 'A calm, thoughtfully sourced companion for Namangan — let’s tailor it to your trip in 30 seconds.',
    getStarted: 'Get Started',
    skip: 'Skip intro',
    moreLanguages: 'More',
    caption: 'Private on this device · No account needed',
    bottomLeft: 'Curated for unhurried days',
    bottomRight: 'Namangan · Uzbekistan',
    back: 'Back',
    next: 'Continue',
    stepOf: (step) => `Step ${step} of 3`,
    step1Eyebrow: 'PERSONALIZE',
    step1Title: 'Tell us your travel style',
    step1Sub: 'ARO adapts your AI guide and wallet greeting right from your first tap.',
    nameLabel: 'Your name',
    namePlaceholder: 'e.g. Jasur, Amina, or Guest',
    paceLabel: 'What kind of days do you enjoy?',
    step2Eyebrow: 'TRIP RHYTHM',
    step2Title: 'Plan your stay & budget',
    step2Sub: 'Pick an approximate length and UZS budget — you can adjust anytime in Wallet.',
    daysLabel: 'Trip length',
    dayUnit: (n) => (n === 1 ? '1 day' : `${n} days`),
    budgetLabel: 'Comfortable UZS guide',
    perDayLabel: 'Estimated daily pace',
    step3Eyebrow: 'READY TO EXPLORE',
    step3Title: 'Your valley guide is set',
    step3Sub: 'Everything stays stored privately in your browser.',
    personalizeTitle: 'Smart AI suggestions',
    personalizeSub: 'Let Yo‘lboshchi AI tailor routes & phrases to your saved spots',
    finishCta: 'Enter ARO',
    paces: {
      calm: { title: 'Slow & Cultural', desc: 'Parks, mausoleums & quiet mornings' },
      crafts: { title: 'Crafts & Bazaars', desc: 'Chust knives, doppi & choyxona' },
      mountains: { title: 'Mountain Air', desc: 'Chodak village & valley horizons' },
      balanced: { title: 'Balanced Mix', desc: 'A little heritage, craft & nature' },
    },
    budgets: [
      { value: '600000', label: 'Light', tag: '600,000 UZS' },
      { value: '1200000', label: 'Balanced', tag: '1,200,000 UZS' },
      { value: '2500000', label: 'Open', tag: '2,500,000 UZS' },
    ],
  },
  uz: {
    eyebrow: 'NAMANGAN · FARG‘ONA VODIYSIGA',
    heroTitleStart: 'Shoshilmasdan yuring.',
    heroTitleEm: 'Ko‘prog‘ini toping.',
    heroBody: 'Namangan va vodiy bo‘ylab sokin sayohat hamrohi — ilovani safaringizga 30 soniyada moslab olamiz.',
    getStarted: 'Boshlash',
    skip: 'O‘tkazib yuborish',
    moreLanguages: 'Boshqa',
    caption: 'Ma’lumotlar faqat qurilmangizda saqlanadi',
    bottomLeft: 'Sokin va mazmunli kunlar uchun',
    bottomRight: 'Namangan · O‘zbekiston',
    back: 'Orqaga',
    next: 'Davom etish',
    stepOf: (step) => `${step} / 3 qadam`,
    step1Eyebrow: 'MOSLASHTIRISH',
    step1Title: 'Sayohat uslubingiz qanday?',
    step1Sub: 'Tanlovingizga qarab Yo‘lboshchi AI va hamyon ko‘rinishi moslanadi.',
    nameLabel: 'Ismingiz',
    namePlaceholder: 'Masalan: Jasur, Madina...',
    paceLabel: 'Qanday maskanlarni ko‘proq yoqtirasiz?',
    step2Eyebrow: 'SAFAR REJASI',
    step2Title: 'Muddat va byudjetni tanlang',
    step2Sub: 'Taxminiy kunlar soni va UZS byudjetini belgilang — keyin Hamyonda o‘zgartirish mumkin.',
    daysLabel: 'Safar davomiyligi',
    dayUnit: (n) => `${n} kun`,
    budgetLabel: 'Qulay byudjet (UZS)',
    perDayLabel: 'Kunlik o‘rtacha me’yor',
    step3Eyebrow: 'HAMMASI TAYYOR',
    step3Title: 'Vodiydagi yo‘lboshchingiz tayyor',
    step3Sub: 'Barcha sozlamalar maxfiy tarzda brauzeringizda saqlanadi.',
    personalizeTitle: 'Aqlli AI tavsiyalar',
    personalizeSub: 'Yo‘lboshchi AI saqlangan joylaringizga mos yo‘nalish va iboralar bersin',
    finishCta: 'Ilovaga kirish',
    paces: {
      calm: { title: 'Sokin va madaniy', desc: 'Bog‘lar, maqbaralar va tarixiy maskanlar' },
      crafts: { title: 'Hunarmandlik va bozor', desc: 'Chust pichoqlari, do‘ppi va choyxonalar' },
      mountains: { title: 'Tog‘ va tabiat', desc: 'Chodak qishlog‘i va vodiy manzaralari' },
      balanced: { title: 'Hammasi aralash', desc: 'Meros, tabiat va shahar sayri uyg‘unligi' },
    },
    budgets: [
      { value: '600000', label: 'Yengil', tag: '600,000 UZS' },
      { value: '1200000', label: 'Me’yoriy', tag: '1,200,000 UZS' },
      { value: '2500000', label: 'Erkin', tag: '2,500,000 UZS' },
    ],
  },
  ru: {
    eyebrow: 'НАМАНГАН · ФЕРГАНСКАЯ ДОЛИНА',
    heroTitleStart: 'Не спешите в пути.',
    heroTitleEm: 'Увидите больше.',
    heroBody: 'Спокойный путеводитель по Намангану и долине — настройте его под свою поездку за 30 секунд.',
    getStarted: 'Начать',
    skip: 'Пропустить',
    moreLanguages: 'Ещё',
    caption: 'Данные хранятся только на этом устройстве',
    bottomLeft: 'Для неспешных прогулок и открытий',
    bottomRight: 'Наманган · Узбекистан',
    back: 'Назад',
    next: 'Продолжить',
    stepOf: (step) => `Шаг ${step} из 3`,
    step1Eyebrow: 'ПЕРСОНАЛИЗАЦИЯ',
    step1Title: 'Ваш стиль путешествия',
    step1Sub: 'ARO подстроит приветствие и советы ИИ-гида под ваши предпочтения.',
    nameLabel: 'Как вас зовут?',
    namePlaceholder: 'Например: Амир, Алина...',
    paceLabel: 'Какие места вам ближе?',
    step2Eyebrow: 'ПЛАН ПОЕЗДКИ',
    step2Title: 'Длительность и бюджет',
    step2Sub: 'Укажите примерный срок и бюджет в UZS — позже их легко изменить в Кошельке.',
    daysLabel: 'Дней в долине',
    dayUnit: (n) => `${n} дн.`,
    budgetLabel: 'Ориентир бюджета (UZS)',
    perDayLabel: 'В среднем на день',
    step3Eyebrow: 'ВСЁ ГОТОВО',
    step3Title: 'Ваш гид по Намангану готов',
    step3Sub: 'Настройки сохраняются локально и приватно.',
    personalizeTitle: 'Умные советы ИИ',
    personalizeSub: 'Подбирать маршруты и фразы под ваш вкус и сохранённые места',
    finishCta: 'Открыть ARO',
    paces: {
      calm: { title: 'Спокойный и культурный', desc: 'Парки, памятники и наследие' },
      crafts: { title: 'Ремёсла и базары', desc: 'Чуст, тюбетейки и чайханы' },
      mountains: { title: 'Горы и природа', desc: 'Горный Чодак и свежий воздух' },
      balanced: { title: 'Сбалансированный', desc: 'Немного города, гор и культуры' },
    },
    budgets: [
      { value: '600000', label: 'Лёгкий', tag: '600,000 UZS' },
      { value: '1200000', label: 'Баланс', tag: '1,200,000 UZS' },
      { value: '2500000', label: 'Свободный', tag: '2,500,000 UZS' },
    ],
  },
};

const QUICK_LANGUAGES = [
  { id: 'uz', native: 'O‘zbekcha' },
  { id: 'en', native: 'English' },
  { id: 'ru', native: 'Русский' },
] as const;

const PACE_ICONS: Record<TravelPace, { Icon: typeof Landmark; tone: string }> = {
  calm: { Icon: Landmark, tone: 'blue' },
  crafts: { Icon: Palette, tone: 'amber' },
  mountains: { Icon: Mountain, tone: 'green' },
  balanced: { Icon: Compass, tone: 'indigo' },
};

const QUICK_DAY_CHIPS = [1, 2, 3, 5, 7];

export function WelcomeView({
  language,
  initialName,
  initialPace,
  initialDays,
  initialBudget,
  initialPersonalization,
  onLanguageChange,
  onMoreLanguages,
  onComplete,
  onSkip,
}: {
  language: string;
  initialName: string;
  initialPace: TravelPace;
  initialDays: string;
  initialBudget: string;
  initialPersonalization: boolean;
  onLanguageChange: (lang: string) => void;
  onMoreLanguages: () => void;
  onComplete: (result: OnboardingResult) => void;
  onSkip: () => void;
}) {
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const [exiting, setExiting] = useState(false);

  const [draftName, setDraftName] = useState(
    initialName === 'Namangan Traveler' ? '' : initialName,
  );
  const [draftPace, setDraftPace] = useState<TravelPace>(initialPace);
  const [draftDays, setDraftDays] = useState(() => {
    const parsed = Number(initialDays);
    return Number.isFinite(parsed) && parsed >= 1 ? Math.min(30, Math.round(parsed)) : 3;
  });
  const [draftBudget, setDraftBudget] = useState(initialBudget || '1200000');
  const [draftPersonalization, setDraftPersonalization] = useState(initialPersonalization);

  const copyLang = (language in ONBOARDING_COPY ? language : 'en') as keyof typeof ONBOARDING_COPY;
  const copy = ONBOARDING_COPY[copyLang];

  const numericBudget = Math.max(100000, Number(draftBudget) || 1200000);
  const perDayUZS = Math.round(numericBudget / Math.max(1, draftDays));
  const resolvedName = draftName.trim() || 'Namangan Traveler';

  function goStep(next: 0 | 1 | 2 | 3) {
    setDirection(next >= step ? 'forward' : 'backward');
    setStep(next);
  }

  function finishSetup() {
    setExiting(true);
    window.setTimeout(() => {
      onComplete({
        language,
        name: resolvedName,
        pace: draftPace,
        days: String(draftDays),
        budget: String(numericBudget),
        personalization: draftPersonalization,
      });
    }, 220);
  }

  return (
    <main className={exiting ? 'welcome-screen is-exiting' : 'welcome-screen'}>
      <div className={step > 0 ? 'welcome-backdrop is-focused' : 'welcome-backdrop'} />

      <div className="welcome-top">
        <span className="glass-orb-pill">
          <Brand />
        </span>

        {step === 0 ? (
          <button
            type="button"
            className="language-trigger glass-orb"
            onClick={onSkip}
            aria-label={copy.skip}
          >
            <span>{copy.skip}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            className="language-trigger glass-orb"
            onClick={onSkip}
          >
            <span>{copy.skip}</span>
          </button>
        )}
      </div>

      {step === 0 ? (
        <section
          key="step-0"
          className={`welcome-copy onboard-panel onboard-panel--${direction}`}
          aria-label="Welcome to ARO"
        >
          <span className="eyebrow">{copy.eyebrow}</span>
          <h1>
            {copy.heroTitleStart}
            <br />
            <em>{copy.heroTitleEm}</em>
          </h1>
          <p>{copy.heroBody}</p>

          <div className="onboard-lang-strip" role="group" aria-label="Choose language">
            {QUICK_LANGUAGES.map((item) => {
              const active = language === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={active ? 'onboard-lang-pill is-active' : 'onboard-lang-pill'}
                  onClick={() => onLanguageChange(item.id)}
                  aria-pressed={active}
                >
                  {item.native}
                </button>
              );
            })}
            <button
              type="button"
              className="onboard-lang-pill onboard-lang-pill--more"
              onClick={onMoreLanguages}
              aria-label="More languages"
            >
              <Globe2 size={14} aria-hidden="true" />
              <span>{copy.moreLanguages}</span>
            </button>
          </div>

          <div className="onboard-hero-actions">
            <button type="button" className="primary-button welcome-cta" onClick={() => goStep(1)}>
              <span>{copy.getStarted}</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>

          <span className="welcome-caption">{copy.caption}</span>
        </section>
      ) : (
        <section
          key={`step-${step}`}
          className={`onboard-sheet onboard-panel onboard-panel--${direction}`}
          aria-label={`Onboarding step ${step}`}
        >
          <div className="onboard-sheet-top">
            <button
              type="button"
              className="onboard-back-btn"
              onClick={() => goStep((step - 1) as 0 | 1 | 2)}
              aria-label={copy.back}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>{copy.back}</span>
            </button>

            <div className="onboard-progress" aria-label={copy.stepOf(step)}>
              <span className="onboard-progress-label tabular-nums">{copy.stepOf(step)}</span>
              <div className="onboard-progress-dots" aria-hidden="true">
                {[1, 2, 3].map((dot) => (
                  <span
                    key={dot}
                    className={
                      dot === step
                        ? 'onboard-dot is-active'
                        : dot < step
                          ? 'onboard-dot is-done'
                          : 'onboard-dot'
                    }
                  />
                ))}
              </div>
            </div>
          </div>

          {step === 1 && (
            <div className="onboard-step-body">
              <div className="onboard-heading">
                <span className="eyebrow">{copy.step1Eyebrow}</span>
                <h2>{copy.step1Title}</h2>
                <p>{copy.step1Sub}</p>
              </div>

              <label className="onboard-field">
                <span>{copy.nameLabel}</span>
                <div className="onboard-input-wrap">
                  <UserRound size={17} aria-hidden="true" />
                  <input
                    type="text"
                    value={draftName}
                    onChange={(event) => setDraftName(event.target.value)}
                    placeholder={copy.namePlaceholder}
                    maxLength={32}
                  />
                </div>
              </label>

              <div className="onboard-field">
                <span>{copy.paceLabel}</span>
                <div className="onboard-pace-grid" role="radiogroup" aria-label={copy.paceLabel}>
                  {(Object.keys(PACE_ICONS) as TravelPace[]).map((paceKey) => {
                    const active = draftPace === paceKey;
                    const { Icon, tone } = PACE_ICONS[paceKey];
                    const item = copy.paces[paceKey];
                    return (
                      <button
                        key={paceKey}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        className={active ? 'onboard-pace-card is-selected' : 'onboard-pace-card'}
                        onClick={() => setDraftPace(paceKey)}
                      >
                        <div className="onboard-pace-top">
                          <span className={`apple-settings-icon apple-settings-icon--${tone}`} aria-hidden="true">
                            <Icon size={16} />
                          </span>
                          <span className={active ? 'onboard-check is-checked' : 'onboard-check'} aria-hidden="true">
                            {active && <Check size={12} strokeWidth={2.8} />}
                          </span>
                        </div>
                        <strong>{item.title}</strong>
                        <small>{item.desc}</small>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="onboard-step-body">
              <div className="onboard-heading">
                <span className="eyebrow">{copy.step2Eyebrow}</span>
                <h2>{copy.step2Title}</h2>
                <p>{copy.step2Sub}</p>
              </div>

              <div className="onboard-field">
                <div className="onboard-label-row">
                  <span>{copy.daysLabel}</span>
                  <div className="onboard-stepper">
                    <button
                      type="button"
                      onClick={() => setDraftDays((d) => Math.max(1, d - 1))}
                      disabled={draftDays <= 1}
                      aria-label="Decrease days"
                    >
                      <Minus size={14} />
                    </button>
                    <strong className="tabular-nums">{copy.dayUnit(draftDays)}</strong>
                    <button
                      type="button"
                      onClick={() => setDraftDays((d) => Math.min(30, d + 1))}
                      aria-label="Increase days"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
                <div className="onboard-chip-row">
                  {QUICK_DAY_CHIPS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      className={draftDays === d ? 'onboard-day-chip is-selected' : 'onboard-day-chip'}
                      onClick={() => setDraftDays(d)}
                    >
                      {copy.dayUnit(d)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="onboard-field">
                <span>{copy.budgetLabel}</span>
                <div className="onboard-budget-list" role="radiogroup" aria-label={copy.budgetLabel}>
                  {copy.budgets.map((item) => {
                    const active = draftBudget === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        className={active ? 'onboard-budget-row is-selected' : 'onboard-budget-row'}
                        onClick={() => setDraftBudget(item.value)}
                      >
                        <div>
                          <strong>{item.label}</strong>
                          <small className="tabular-nums">{item.tag}</small>
                        </div>
                        <span className={active ? 'onboard-check is-checked' : 'onboard-check'} aria-hidden="true">
                          {active && <Check size={12} strokeWidth={2.8} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="onboard-daily-banner tabular-nums">
                <span>{copy.perDayLabel}</span>
                <strong>{perDayUZS.toLocaleString('en-US')} UZS / day</strong>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="onboard-step-body">
              <div className="onboard-heading">
                <span className="eyebrow">{copy.step3Eyebrow}</span>
                <h2>{copy.step3Title}</h2>
                <p>{copy.step3Sub}</p>
              </div>

              <div className="onboard-summary-card">
                <div className="onboard-summary-head">
                  <span className="onboard-summary-badge" aria-hidden="true">
                    <Sparkles size={17} />
                  </span>
                  <div>
                    <small>ARO TRAVEL PASS</small>
                    <strong>{resolvedName}</strong>
                  </div>
                </div>
                <div className="onboard-summary-stats tabular-nums">
                  <div>
                    <small>{copy.paceLabel.split('?')[0]}</small>
                    <b>{copy.paces[draftPace].title}</b>
                  </div>
                  <div>
                    <small>{copy.daysLabel}</small>
                    <b>{copy.dayUnit(draftDays)}</b>
                  </div>
                  <div>
                    <small>{copy.perDayLabel}</small>
                    <b>{perDayUZS.toLocaleString('en-US')} UZS</b>
                  </div>
                </div>
              </div>

              <div className="ios-grouped-card onboard-toggle-card">
                <div className="ios-list-row apple-settings-row">
                  <span className="apple-settings-icon apple-settings-icon--blue" aria-hidden="true">
                    <Sparkles size={16} />
                  </span>
                  <span className="apple-settings-copy">
                    <b>{copy.personalizeTitle}</b>
                    <small>{copy.personalizeSub}</small>
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={draftPersonalization}
                    aria-label={copy.personalizeTitle}
                    className={draftPersonalization ? 'ios-switch is-on' : 'ios-switch'}
                    onClick={() => setDraftPersonalization((v) => !v)}
                  >
                    <span className="ios-switch-thumb" />
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="onboard-sheet-footer">
            {step < 3 ? (
              <button
                type="button"
                className="primary-button onboard-next-btn"
                onClick={() => goStep((step + 1) as 2 | 3)}
              >
                <span>{copy.next}</span>
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                className="primary-button onboard-next-btn"
                onClick={finishSetup}
              >
                <span>{copy.finishCta}</span>
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            )}
          </div>
        </section>
      )}

      {step === 0 && (
        <div className="welcome-bottom">
          <span>{copy.bottomLeft}</span>
          <span>{copy.bottomRight}</span>
        </div>
      )}
    </main>
  );
}
