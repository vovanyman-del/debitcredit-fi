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
  failed: 'The form did not load. Refresh the page or write to [vladimir@debitcredit.fi](mailto:vladimir@debitcredit.fi) and we will help with the invoice.',
  leave: { title: 'You have not downloaded the invoice yet', text: 'If you leave the page or change the language, what you typed will be lost.', stay: 'Stay', go: 'Leave' },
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
          'who is paying: the name, and sometimes the address, see below',
          'what you did or sold, and how much of it',
          'when it was done, if that was not the invoice date',
          'the price before VAT, the VAT rate and the VAT amount, if you are VAT-registered',
          'a note that no VAT is charged, if you sell without VAT.',
        ],
        'The form has a separate field for the date of the work. No exact day? Choose the month.',
        'Every line has a quantity (1 by default), a unit and a price without VAT per unit. One service as a whole: leave 1 and type the full amount.',
        'When the total is no more than €400 including VAT, [a shorter version is enough](invoice): the date, the seller and their Business ID, what was sold and the VAT included in the price. Your customer’s address is not required on it (AVL 209 f §). It is not required for a private person either, or if you are not registered for VAT. For a company and a total over €400 the address is required (AVL 209 e §), and the form asks for it.',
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
        'You can work without registering for VAT only if your turnover is [no more than €20,000 in both this and the previous calendar year](small). Going over during the year? VAT is due [from the sale that takes you over the limit](register), so register in good time. Below the limit you can also register voluntarily.',
        '**You are not VAT-registered.** Then you [must not add VAT to the invoice](invoice). Choose “No” in the form and the invoice will say that you are not registered.',
        '**You are VAT-registered.** VAT is added to your price. [The general rate is 25.5%](rates) and covers cleaning, renovation, hairdressing and most other services. Food, taxis and hotels are 13.5%, newspapers and magazines 10%.',
        'Example: the work costs €400, VAT at 25.5% is €102, and the customer pays €502. They pay you the full amount and you pass the tax on to the tax office. Construction work for a company can be different, see below.',
        'Not sure whether you are registered? Look up your Business ID at [ytj.fi](ytj).',
        'What counts is whether you were registered on the day of the work: [that is when the tax falls due](law). The YTJ register shows only today’s status. If you registered recently, check the date.',
      ],
    },
    {
      id: 'rakennusala',
      title: 'Construction work for a company',
      body: [
        'Construction work or renovation of premises for a construction company? If your customer regularly sells construction work itself and is registered for VAT, no VAT is added: [by law your customer pays it](building) (AVL 8 c §). [Repairing machines or tools](buildingGuide) (other than the building’s own systems, such as a lift) does not count: VAT as usual. There are other cases too, so ask your customer: “Sovelletaanko tähän työhön rakennusalan käännettyä verovelvollisuutta (AVL 8 c §)?”',
        'Such an invoice (reverse charge, käännetty verovelvollisuus) differs from a normal one:',
        [
          'it shows only the price before VAT, with no tax added',
          'it includes the customer’s Business ID',
          'it says “reverse charge” (käännetty verovelvollisuus) and refers to section 8 c of the VAT Act.',
        ],
        'The rule does not apply when the customer is a private person or when you sell only materials.',
        'The form asks whether this is construction work or renovation of premises for a construction company. Not sure? Send your customer the sentence above: [it is the seller’s job to find out](building). If your customer [is not registered for VAT](buildingGuide), VAT is calculated as usual.',
        'If you are not VAT-registered yourself, [the reverse charge does not apply either](buildingGuide). You make a normal invoice without VAT.',
        'For examples and how to report it in MyTax, read our guide to [the reverse charge in construction](/opas/rakennusalan-kaannetty-arvonlisavero).',
      ],
    },
    {
      id: 'tiedot',
      title: 'What happens to your data',
      body: [
        'To make the invoice, the form sends what you type to our server. We do not store it there, and we do not store the finished invoice. We check the Business ID in the Finnish business register (YTJ).',
        'AI translates only the words in the lines. The program puts the numbers and amounts on the invoice; the AI sees neither the digits nor your other details. If the translation does not answer, the form asks you to type the line yourself in Finnish or English, or to keep it as it is.',
        'Tired of typing your own details? After the download, press “Remember on this phone” (or “…computer”). That record stays in your browser; we do not keep it on our server. We do not remember whether you are registered for VAT: we check the register or ask every time. Read more in the [privacy policy](/tietosuoja).',
      ],
    },
  ],
  faqTitle: 'Common questions',
  faq: [
    { q: 'Is it really free?', a: 'Yes. You need no account and no payment card. The bottom of the invoice has a small line: “Made with Vaavo · vaavo.fi · debitcredit.fi”.' },
    { q: 'Does the invoice have to be in Finnish?', a: 'No, [the law accepts any language](law). A Finnish customer and their accountant will find Finnish or English easiest to handle, so the invoice comes out in one of those.' },
    { q: 'Can I invoice a private person?', a: 'Yes. You do not need the buyer’s Business ID or address, only a name. The VAT Act [requires an invoice when the buyer is a business or an organisation](law), but you may give one to a private customer too.' },
    { q: 'What is the payment term?', a: '14 days; you can also choose 30, and for a company 7 days or “right away”. The form fills in the due date. Between businesses, a term of [more than 30 days must be expressly agreed](terms).' },
    { q: 'I made a mistake in the invoice. What now?', a: 'Make a new invoice with the next number and write in the line which invoice it replaces: [a corrected invoice must refer to the earlier one](invoice). To reduce or refund the amount you need a credit note, and we have [a separate guide](/opas/laskun-korjaaminen-hyvityslasku) for that.' },
    { q: 'Is this an e-invoice (verkkolasku)?', a: 'No, it is a PDF. A business [has the right to ask for an e-invoice](einvoice) if you both have a turnover above €10,000 in the accounting period. You then need software that sends e-invoices.' },
  ],
  checked: 'Rules checked against vero.fi and finlex.fi on 28 December 2026.',
};
