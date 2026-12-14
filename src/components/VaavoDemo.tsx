import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { locales, useI18n, type Locale } from '../i18n/context';
import { usePaperSwipe } from '../signature/usePaperSwipe';
import { money } from '../i18n/format';
import { copy } from '../signature/copy';
import { portalCopy } from '../signature/portalCopy';
import '../signature/portalDemo.css';

interface ScreenStrings {
  platform: string;
  email: string;
  password: string;
  login: string;
  greeting: string;
  bankTx: string;
  vatStatus: string;
  messages: string;
  receipts: string;
  new3: string;
  missing2: string;
  addReceipt: string;
  sendSample: string;
  seePayment: string;
  missing1: string;
  total: string;
  exercise: string;
  restart: string;
  sentToAccountant: string;
  booked: string;
  receiptBadge: string;
  pending: string;
  chatQ: string;
  chatA: string;
  accountant: string;
  settings: string;
  language: string;
}

const SCREEN: Record<Locale, ScreenStrings> = {
  fi: {
    sendSample: 'Lähetä esimerkkikuitti',
    seePayment: 'Vertaa maksuun',
    missing1: '1 puuttuu',
    total: 'Yhteensä',
    exercise: 'Kokeile kuitin lähettämistä',
    restart: 'Kokeile uudelleen',
    platform: 'Taloushallintoalusta',
    email: 'Sähköposti',
    password: 'Salasana',
    login: 'Kirjaudu',
    greeting: 'Hei Maria!',
    bankTx: 'Pankkitapahtumat',
    vatStatus: 'ALV-tilanne',
    messages: 'Viestit',
    receipts: 'Tositteet',
    new3: '3 uutta',
    missing2: '2 puuttuu',
    addReceipt: 'Lisää kuitti',
    sentToAccountant: 'Kuitti lähetetty kirjanpitäjälle',
    booked: 'Kirjattu',
    receiptBadge: 'Kuitti',
    pending: 'Odottaa',
    chatQ: 'Onko ALV-ilmoitus lähetetty?',
    chatA: 'Kyllä, lähetetty 12.3. Seuraava eräpäivä 12.5.',
    accountant: 'Kirjanpitäjä',
    settings: 'Asetukset',
    language: 'Kieli',
  },
  ru: {
    sendSample: 'Передать пример чека',
    seePayment: 'Сверить с оплатой',
    missing1: '1 не хватает',
    total: 'Итого',
    exercise: 'Как передать чек бухгалтеру',
    restart: 'Повторить пример',
    platform: 'Платформа для бухгалтерии',
    email: 'Эл. почта',
    password: 'Пароль',
    login: 'Войти',
    greeting: 'Привет, Мария!',
    bankTx: 'Банковские операции',
    vatStatus: 'Статус НДС',
    messages: 'Сообщения',
    receipts: 'Документы',
    new3: '3 новых',
    missing2: '2 не хватает',
    addReceipt: 'Добавить чек',
    sentToAccountant: 'Чек отправлен бухгалтеру',
    booked: 'Учтено',
    receiptBadge: 'Чек',
    pending: 'Ожидает',
    chatQ: 'Декларация по НДС отправлена?',
    chatA: 'Да, отправлена 12.3. Следующий срок 12.5.',
    accountant: 'Бухгалтер',
    settings: 'Настройки',
    language: 'Язык',
  },
  en: {
    sendSample: 'Send sample receipt',
    seePayment: 'Compare with payment',
    missing1: '1 missing',
    total: 'Total',
    exercise: 'Try sending a receipt',
    restart: 'Try again',
    platform: 'Accounting platform',
    email: 'Email',
    password: 'Password',
    login: 'Log in',
    greeting: 'Hi Maria!',
    bankTx: 'Bank transactions',
    vatStatus: 'VAT status',
    messages: 'Messages',
    receipts: 'Receipts',
    new3: '3 new',
    missing2: '2 missing',
    addReceipt: 'Add receipt',
    sentToAccountant: 'Receipt sent to your accountant',
    booked: 'Booked',
    receiptBadge: 'Receipt',
    pending: 'Pending',
    chatQ: 'Has the VAT return been sent?',
    chatA: 'Yes, sent 12 Mar. Next due date 12 May.',
    accountant: 'Accountant',
    settings: 'Settings',
    language: 'Language',
  },
  et: {
    sendSample: 'Saada näidiskviitung',
    seePayment: 'Võrdle maksega',
    missing1: '1 puudu',
    total: 'Kokku',
    exercise: 'Proovi kviitungi saatmist',
    restart: 'Proovi uuesti',
    platform: 'Raamatupidamisplatvorm',
    email: 'E-post',
    password: 'Parool',
    login: 'Logi sisse',
    greeting: 'Tere, Maria!',
    bankTx: 'Pangatehingud',
    vatStatus: 'Käibemaksu seis',
    messages: 'Sõnumid',
    receipts: 'Kviitungid',
    new3: '3 uut',
    missing2: '2 puudu',
    addReceipt: 'Lisa kviitung',
    snapOrChoose: 'Pildista või vali kviitung',
    sentToAccountant: 'Kviitung saadetud raamatupidajale',
    booked: 'Kirjendatud',
    receiptBadge: 'Kviitung',
    pending: 'Ootel',
    chatQ: 'Kas käibemaksudeklaratsioon on saadetud?',
    chatA: 'Jah, saadetud 12.3. Järgmine tähtaeg 12.5.',
    accountant: 'Raamatupidaja',
    settings: 'Seaded',
    language: 'Keel',
  },
  uk: {
    sendSample: 'Передати зразок чека',
    seePayment: 'Звірити з оплатою',
    missing1: 'Бракує 1',
    total: 'Разом',
    exercise: 'Як передати чек бухгалтеру',
    restart: 'Повторити приклад',
    platform: 'Платформа для бухгалтерії',
    email: 'Ел. пошта',
    password: 'Пароль',
    login: 'Увійти',
    greeting: 'Привіт, Маріє!',
    bankTx: 'Банківські операції',
    vatStatus: 'Статус ПДВ',
    messages: 'Повідомлення',
    receipts: 'Документи',
    new3: '3 нових',
    missing2: 'Бракує 2',
    addReceipt: 'Додати чек',
    sentToAccountant: 'Чек відправлено бухгалтеру',
    booked: 'Враховано',
    receiptBadge: 'Чек',
    pending: 'Очікує',
    chatQ: 'Декларацію з ПДВ відправлено?',
    chatA: 'Так, відправлено 12.3. Наступний термін 12.5.',
    accountant: 'Бухгалтер',
    settings: 'Налаштування',
    language: 'Мова',
  },
};

const purchase = { merchant: 'K-Market', cents: 2345 };

function Receipt({ language }: { language: Locale }) {
  const s = SCREEN[language];
  return (
    <div className="pd-paper" lang={language}>
      <strong>{purchase.merchant}</strong>
      <small>{s.receiptBadge} · 03 / 2025</small>
      <div>{s.total} <b>{money(purchase.cents, language)}</b></div>
      <small>S-Pankki ···4521</small>
      <i aria-hidden="true" />
      <small>{copy[language].demo}</small>
    </div>
  );
}

type DeviceProps = {
  sent: boolean;
  setSent: (sent: boolean) => void;
  index: number;
  language: Locale;
  translate: (locale: Locale) => void;
  select: (index: number) => void;
};

function Device({ index, language, translate, select, sent, setSent }: DeviceProps) {
  const s = SCREEN[language];
  const rows = [
    [s.bankTx, s.new3, 3],
    [s.vatStatus, money(124500, language), 4],
    [s.messages, '1', 4],
    [s.receipts, sent ? s.missing1 : s.missing2, 2],
  ] as const;
  const transactions = [
    ['Telia Finland', money(-2990, language), s.booked],
    [purchase.merchant, money(-purchase.cents, language), sent ? '✓ ' + s.receiptBadge : s.addReceipt],
    ['Asiakas Oy', '+' + money(250000, language), s.pending],
    ['Wolt', money(-1290, language), s.booked],
  ];
  const back = (
    <button type="button" className="pd-back" aria-label={portalCopy[language].home} onClick={() => select(1)}>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor">
        <path d="M13 3 6 10l7 7" />
      </svg>
    </button>
  );

  if (index === 0)
    return (
      <div className="pd-login">
        <strong>Vaavo</strong>
        <p>{s.platform}</p>
        <div className="pd-field">
          {s.email}
          <span>maria@example.fi</span>
        </div>
        <div className="pd-field">
          {s.password}
          <span>••••••••</span>
        </div>
        <button type="button" className="pd-action" onClick={() => select(1)}>
          {s.login}
        </button>
      </div>
    );
  if (index === 1)
    return (
      <>
        <div className="pd-head">
          <strong>{s.greeting}</strong>
          <small>Creative Design Oy</small>
        </div>
        <button type="button" className="pd-action pd-entry" onClick={() => select(sent ? 3 : 2)}>
          {sent ? s.seePayment : '＋ ' + s.addReceipt}
        </button>
        <div className="pd-rows">
          {rows.map(([name, value, to]) => (
            <button type="button" key={name} onClick={() => select(to)}>
              <span>{name}</span>
              <b>{value}</b>
            </button>
          ))}
        </div>
      </>
    );
  if (index === 2)
    return (
      <>
        <div className="pd-head">
          {back}
          {s.addReceipt}
        </div>
        <div className="pd-upload" data-sent={sent}>
          <Receipt language={language} />
          <span role="status">{sent ? '✓ ' + s.sentToAccountant : 'kuitti_2025_03.jpg'}</span>
        </div>
        <button
          type="button"
          className="pd-action"
          aria-live="polite"
          onClick={() => (sent ? select(3) : setSent(true))}
        >
          {sent ? s.seePayment : s.sendSample}
        </button>
      </>
    );
  if (index === 3)
    return (
      <>
        <div className="pd-head">
          {back}
          {s.bankTx}
        </div>
        <div className="pd-account">
          <small>S-Pankki ···4521</small>
          <strong>{money(1245000, language)}</strong>
        </div>
        <div className="pd-rows">
          {transactions.map(([name, amount, status]) => {
            const row = (
              <>
                <span>{name}<small>{amount}</small></span>
                <b>{status}</b>
              </>
            );
            return name === purchase.merchant ? (
              <button key={name} type="button" className="pd-payment" data-sent={sent} onClick={() => select(2)}>
                {row}
              </button>
            ) : <div key={name}>{row}</div>;
          })}
        </div>
        {sent && (
          <button type="button" className="pd-restart" onClick={() => { setSent(false); select(1); }}>
            {s.restart} ↺
          </button>
        )}
      </>
    );
  if (index === 4)
    return (
      <>
        <div className="pd-head">
          {back}
          {s.messages}
        </div>
        <div className="pd-chat">
          <strong>Debit Credit</strong>
          <p>
            {s.chatQ}
            <small>14:32</small>
          </p>
          <span aria-hidden="true">•••</span>
          <p>
            {s.chatA}
            <small>14:33 · {s.accountant}</small>
          </p>
        </div>
      </>
    );
  return (
    <>
      <div className="pd-head">
        {back}
        {s.settings}
      </div>
      <div className="pd-locales">
        <strong>{s.language}</strong>
        <small>{portalCopy[language].languageHint}</small>
        <div className="pd-rows">
          {locales.map(({ code, label }) => (
            <button
              type="button"
              key={code}
              lang={code}
              aria-pressed={language === code}
              onClick={() => translate(code)}
            >
              <span>{label}</span>
              <b>{portalCopy[code].home}</b>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

function Halo() {
  return (
    <svg
      aria-hidden="true"
      className="pd-halo"
      viewBox="0 0 620 680"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
    >
      {Array.from({ length: 28 }, (_, i) => (
        <ellipse
          key={i}
          cx="310"
          cy="337"
          rx={390 - i * 4}
          ry={230 - i * 3}
          transform={'rotate(' + (-42 + i * 2.4) + ' 310 337)'}
          stroke="currentColor"
          strokeWidth=".7"
          opacity={0.19 + i / 98}
        />
      ))}
    </svg>
  );
}

export default function VaavoDemo() {
  const { t, locale } = useI18n();
  const scene = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(1);
  const [sent, setSent] = useState(false);
  const [language, translate] = useState(locale);
  const [auto, setAuto] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const c = copy[locale];
  const steps = Object.values(t.vaavo.demo);
  const previous = (active + steps.length - 1) % steps.length;
  const next = (active + 1) % steps.length;

  // The progress animation is also the clock. It stops while the tour is out of view.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= 0.35), {
      threshold: 0.35,
    });
    observer.observe(scene.current!);
    return () => observer.disconnect();
  }, []);

  function select(index: number) {
    setAuto(false);
    setActive(index);
  }
  const swipe = usePaperSwipe(direction => select(direction === 1 ? next : previous));
  function selectInPhone(index: number) {
    select(index);
    const phone = scene.current?.querySelector('.pd-phone');
    if (phone && index === 2 && phone.getBoundingClientRect().bottom > window.innerHeight) {
      phone.scrollIntoView({ block: 'center' });
    }
  }
  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'touch' || (!event.movementX && !event.movementY)) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    event.currentTarget.style.setProperty('--tilt-x', (0.5 - y) * 10 + 'deg');
    event.currentTarget.style.setProperty('--tilt-y', (x - 0.5) * 18 + 'deg');
    event.currentTarget.style.setProperty('--glint', x * 100 + '%');
  }

  return (
    <section className="pd-tour" id="tour" aria-labelledby="portal-tour">
      <div className="wrap pd-layout" data-auto={auto} data-running={auto && visible && !hovering}>
        <div className="pd-intro">
          <p className="kicker">{portalCopy[locale].tour}</p>
          <h2 className="portal-heading" id="portal-tour">
            {SCREEN[locale].exercise}
          </h2>
        </div>
        <div className="pd-list">
          {steps.map((step, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={active === i}
              aria-controls="pd-screen"
              aria-label={step.title}
              onClick={() => select(i)}
            >
              <small aria-hidden="true">{String(i + 1).padStart(2, '0')}</small>
              <span>
                <b>{step.title}</b>
                <span>{step.desc}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="pd-caption" aria-hidden="true">
          {steps.map((step, i) => <div key={i} data-active={active === i}>
            <b>{step.title}</b>
            <p>{step.desc}</p>
          </div>)}
        </div>
        <div className="pd-scene" ref={scene} data-stage={active} data-sent={sent} onPointerMove={tilt}>
          <Halo />
          <div className="pd-slip" aria-hidden="true"><Receipt language={language} /></div>
          <div
            className="pd-phone"
            {...swipe}
            onPointerEnter={(e) => setHovering(e.pointerType === 'mouse')}
            onPointerLeave={() => setHovering(false)}
            onFocusCapture={() => setAuto(false)}
            onPointerDownCapture={() => setAuto(false)}
          >
            <div className="pd-glass">
              <div className="pd-status">
                <span>9:41</span>
                <i />
                <small>{copy[language].demo}</small>
              </div>
              <div key={active} id="pd-screen" lang={language}>
                <Device sent={sent} setSent={setSent} index={active} language={language} translate={translate} select={selectInPhone} />
              </div>
            </div>
          </div>
          <div className="pd-controls">
            <button type="button" aria-label={steps[previous].title} onClick={() => select(previous)}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true">
                <path d="M18 10H2m7-7-7 7 7 7" />
              </svg>
            </button>
            <div className="pd-progress" aria-hidden="true">
              {steps.map((_, i) => (
                <span key={i} data-active={active === i}>
                  {active === i && (
                    <i
                      onAnimationEnd={() => {
                        if (auto) setActive(next);
                      }}
                    />
                  )}
                </span>
              ))}
            </div>
            <button type="button" aria-label={steps[next].title} onClick={() => select(next)}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true">
                <path d="M2 10h16m-7-7 7 7-7 7" />
              </svg>
            </button>
            <button
              type="button"
              className="pd-play"
              aria-label={auto ? c.pause : c.play}
              onClick={() => setAuto((v) => !v)}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
                <path d={auto ? 'M3 2h2.5v10H3zm5.5 0H11v10H8.5z' : 'M3 1 13 7 3 13Z'} />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
