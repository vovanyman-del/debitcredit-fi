import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { locales, useI18n, type Locale } from '../i18n/context';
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
  snapOrChoose: string;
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
    snapOrChoose: 'Kuvaa tai valitse kuitti',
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
    snapOrChoose: 'Сфотографируйте или выберите чек',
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
    snapOrChoose: 'Snap or choose a receipt',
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
    snapOrChoose: 'Сфотографуйте або виберіть чек',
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

type DeviceProps = {
  index: number;
  language: Locale;
  translate: (locale: Locale) => void;
  select: (index: number) => void;
};

function Device({ index, language, translate, select }: DeviceProps) {
  const [sent, setSent] = useState(false);
  const s = SCREEN[language];
  const rows = [
    [s.bankTx, s.new3, 3],
    [s.vatStatus, '1 245,00 €', 4],
    [s.messages, '1', 4],
    [s.receipts, s.missing2, 2],
  ] as const;
  const transactions = [
    ['Telia Finland', '−29,90 €', s.booked],
    ['K-Market', '−23,45 €', s.receiptBadge],
    ['Asiakas Oy', '+2 500,00 €', s.pending],
    ['Wolt', '−12,90 €', s.booked],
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
        <div className="pd-rows">
          {rows.map(([name, value, to]) => (
            <button type="button" key={name} onClick={() => select(to)}>
              <span>{name}</span>
              <b>{value}</b>
            </button>
          ))}
        </div>
        <button type="button" className="pd-action" onClick={() => select(2)}>
          ＋ {s.addReceipt}
        </button>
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
          <div className="pd-paper">
            <strong>K-Market</strong>
            <i />
            <i />
            <i />
            <b>23,45 €</b>
            <div />
          </div>
          <span>kuitti_2025_03.jpg</span>
        </div>
        <button
          type="button"
          className="pd-action"
          aria-live="polite"
          onClick={() => (sent ? select(3) : setSent(true))}
        >
          {sent ? '✓ ' + s.sentToAccountant : s.snapOrChoose}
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
          <strong>12 450,00 €</strong>
        </div>
        <div className="pd-rows">
          {transactions.map(([name, amount, status]) => (
            <div key={name}>
              <span>
                {name}
                <small>{amount}</small>
              </span>
              <b>{status}</b>
            </div>
          ))}
        </div>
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
  const [active, setActive] = useState(0);
  const [language, translate] = useState(locale);
  const [auto, setAuto] = useState(true);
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
  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'touch') return;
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
            {t.vaavo.cta}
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
          <b>{steps[active].title}</b>
          <p>{steps[active].desc}</p>
        </div>
        <div className="pd-scene" ref={scene} onPointerMove={tilt}>
          <Halo />
          <div
            className="pd-phone"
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
                <Device index={active} language={language} translate={translate} select={select} />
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
