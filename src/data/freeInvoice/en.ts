import type { FreeInvoiceCopy } from './types';

export const en: FreeInvoiceCopy = {
  how: {
    title: 'How it works',
    steps: [
      'Enter who the invoice is for, what it is for and the price before VAT.',
      'Add yourself: Business ID (Y-tunnus), name, address and bank account number.',
      'Check the finished invoice and download the PDF.',
    ],
    note: 'You send the invoice to your customer yourself, by email or message.',
  },
  loading: 'Loading the form…',
  failed: 'The form did not load. Refresh the page or write to us and we will help with the invoice.',
  noscript: 'Please turn on JavaScript to fill in the invoice. The rest of the page works without it.',
  cta: 'See how it works',
  sections: [
    {
      id: 'tiedot-laskussa',
      title: 'What an invoice must include',
      body: [
        'The required details are listed in [section 209 e of the Finnish VAT Act](law). In plain words, the invoice must show:',
        [
          'the invoice date and number',
          'who is invoicing: name, address and Business ID (Y-tunnus)',
          'who is paying: name and address',
          'what you did or sold, and how much of it',
          'when it was done, if that was not the invoice date',
          'the price before VAT, the VAT rate and the VAT amount, if you are VAT-registered',
          'a note that no VAT is charged, if you sell without VAT.',
        ],
        'The easiest place for the date of the work is the line itself: “Painting walls, 14–16 Dec 2026”.',
        'When the total is no more than €400 including VAT, [a shorter version is enough](invoice): the date, the seller and their Business ID, what was sold and the VAT included in the price.',
      ],
    },
    {
      id: 'toiminimi',
      title: 'Invoicing as a sole trader (toiminimi)',
      body: [
        'The invoice rules are the same for a toiminimi and a limited company (Oy). Use the name you are registered under and always add your Business ID: [it belongs on a trader’s business documents](invoice).',
        'The form often cannot find a sole trader’s name and address from the Business ID. That is normal. Just type them in.',
        'Your first invoice can be number 1, and the next ones follow in order. [The same number must not appear twice in one accounting period](invoice).',
        'Save the PDF, because it does not stay on this site. A VAT-registered seller keeps copies of invoices for [at least six years](invoice), counted from the start of the following year.',
      ],
    },
    {
      id: 'alv',
      title: 'When to add VAT and when not to',
      body: [
        'You must register for VAT when your turnover [goes over €20,000 in a calendar year](register). Below that you can invoice without VAT or register voluntarily.',
        '**You are not VAT-registered.** Then you [must not add VAT to the invoice](invoice). Choose “No” in the form and the invoice will say that you are not registered.',
        '**You are VAT-registered.** VAT is added to your price. [The general rate is 25.5%](rates) and covers cleaning, renovation, hairdressing and most other services. Food, taxis and hotels are 13.5%, newspapers and magazines 10%.',
        'Example: the work costs €400, VAT at 25.5% is €102, and the customer pays €502.',
        'Not sure whether you are registered? Look up your Business ID at [ytj.fi](ytj).',
      ],
    },
    {
      id: 'rakennusala',
      title: 'Working for a construction company',
      body: [
        'Are you VAT-registered and doing construction work for a company that regularly sells construction services itself? Then [the customer pays the VAT, not you](building). This is the reverse charge, käännetty verovelvollisuus in Finnish.',
        'Such an invoice differs from a normal one:',
        [
          'it shows only the price before VAT, with no tax added',
          'it includes the customer’s Business ID',
          'it says “reverse charge” (käännetty verovelvollisuus) and refers to section 8 c of the VAT Act.',
        ],
        'The rule does not apply when the customer is a private person or when you sell only materials. [It is the seller’s job to find out](building) whether the customer qualifies. If in doubt, ask the customer before you invoice.',
        'If you are not VAT-registered yourself, [the reverse charge does not apply either](buildingGuide). You make a normal invoice without VAT.',
        'For examples and how to report it in MyTax, read our guide to [the reverse charge in construction](/opas/rakennusalan-kaannetty-arvonlisavero).',
      ],
    },
    {
      id: 'tiedot',
      title: 'What happens to your data',
      body: [
        'We do not keep the invoice or anything you type. AI translates the text of the lines, and company details are checked in the Finnish business register (YTJ).',
        'Tired of typing your own details? After the download, press “Remember on this phone” (or “…computer”). They stay in your browser, not with us. Read more in the [privacy policy](/tietosuoja).',
      ],
    },
  ],
  faqTitle: 'Common questions',
  faq: [
    { q: 'Is it really free?', a: 'Yes. You need no account and no payment card. The bottom of the invoice has a small line: “Made with Vaavo · vaavo.fi · debitcredit.fi”.' },
    { q: 'Does the invoice have to be in Finnish?', a: 'No, [the law accepts any language](law). A Finnish customer and their accountant will find Finnish or English easiest to handle, so the invoice comes out in one of those.' },
    { q: 'Can I invoice a private person?', a: 'Yes. You do not need a Business ID for the buyer, only a name and address. The VAT Act [requires an invoice when the buyer is a business or an organisation](law), but you may give one to a private customer too.' },
    { q: 'What is the payment term?', a: '14 days, and the form fills in the due date. Between businesses, a term of [more than 30 days must be expressly agreed](terms).' },
    { q: 'I made a mistake in the invoice. What now?', a: 'Make a new invoice with the next number and write in the line which invoice it replaces: [a corrected invoice must refer to the earlier one](invoice). To reduce or refund the amount you need a credit note, and we have [a separate guide](/opas/laskun-korjaaminen-hyvityslasku) for that.' },
    { q: 'Is this an e-invoice (verkkolasku)?', a: 'No, it is a PDF. A business [has the right to ask for an e-invoice](einvoice) if you both have a turnover above €10,000 in the accounting period. You then need software that sends e-invoices.' },
  ],
  checked: 'Rules checked against vero.fi and finlex.fi on 28 December 2026.',
};
