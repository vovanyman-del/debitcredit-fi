import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { locales } from '../../i18n/context';
import { money } from '../../i18n/format';
import { findingText, worldCheck } from '../../i18n/world/check';
import { checkFindings, checkSample, type CheckFindingId } from '../../world/data/checkSample';
import { CheckReport } from './CheckReport';
import { CheckRing } from './CheckRing';

const escaped = (value: string) => value.replaceAll('&', '&amp;').replaceAll("'", '&#x27;');

for (const { code } of locales) {
  test(`the fictional report renders six sections, two findings and coverage (${code})`, () => {
    const copy = worldCheck[code];
    const html = renderToStaticMarkup(<CheckReport locale={code} />);
    const tableBodies = [...html.matchAll(/<tbody>(.*?)<\/tbody>/gs)].map(([, body]) => body);
    assert.deepEqual(tableBodies.map((body) => (body.match(/<tr\b/g) ?? []).length), [6, 6, 2]);
    assert.match(html, new RegExp(`<article[^>]*lang="${code}"`));
    assert.ok(html.includes(escaped(copy.example)));
    assert.ok(html.includes(escaped(copy.disclaimer)));
    assert.ok(html.includes(escaped(`${copy.coverage.replace('{n}', '4')} ${copy.documentsScope}`)));

    for (const { id, status, count } of checkSample) {
      const row = `<th scope="row">${escaped(copy.sections[id])}</th><td>${escaped(copy.status[status])}</td><td>${status === 'unchecked' ? '—' : count}</td>`;
      assert.ok(tableBodies[0].includes(row), id);
      assert.ok(tableBodies[1].includes(escaped(copy.sections[id])), id);
    }

    for (const [id, title] of Object.entries(copy.findingTitles)) {
      const finding = checkFindings[id as CheckFindingId];
      const cents = 'invoice' in finding ? finding.invoice.total : finding.cents;
      assert.ok(tableBodies[2].includes(`<th scope="row">${escaped(title)}</th><td>${money(cents, code)}</td>`), id);
      assert.ok(html.includes(`<h4>${escaped(title)}</h4>`), id);
      assert.ok(html.includes(escaped(findingText(id as CheckFindingId, code))), id);
    }
  });
}

test('the ring can be rendered on its own with six segments and a table with all statuses', () => {
  const html = renderToStaticMarkup(<CheckRing locale="en" />);
  assert.equal((html.match(/stroke-dasharray=/g) ?? []).length, 6);
  assert.doesNotMatch(html, /check-ring-total/);
  assert.match(html, /<table[^>]*><caption>Check your bookkeeping<\/caption>/);
  for (const status of Object.values(worldCheck.en.status)) {
    assert.ok(html.includes(`<td>${status}</td>`), status);
  }
});

test('the uploaded report uses its own coverage, statuses and evidence', () => {
  const html = renderToStaticMarkup(<CheckReport locale="ru" review={{
    checked: ['sales', 'closing'],
    findings: [{ section: 'closing', kind: 'comparison', file: 'ledger.csv', reference: 'tase.csv', label: 'OMA PÄÄOMA', actual: 12345, expected: 23456 }],
  }} />);
  assert.match(html, /Проверено 2 из 6 разделов\. Первичные документы и данные налоговой не проверялись\./);
  assert.match(html, /Продажи<\/th><td>замечаний не найдено<\/td><td>0/);
  assert.match(html, /НДС<\/th><td>не проверено: нет данных<\/td><td>—/);
  assert.match(html, /Закрытие месяцев<\/th><td>стоит показать бухгалтеру<\/td><td>1/);
  assert.ok(html.includes('По строке «OMA PÄÄOMA» в книге получилось 123,45\u00a0€. В файле tase.csv указано 234,56\u00a0€.'));
  assert.doesNotMatch(html, new RegExp(worldCheck.ru.example));
});
