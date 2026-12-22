import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { buildCompanyCsv } from '../src/lib/csvExport';
import { parseCompanyCsv } from '../src/lib/csvParser';
import { formatIncorporationDate, formatPaidUpCapital } from '../src/lib/formatters';
import { getHighlightSegments } from '../src/lib/highlight';
import { createCompanySearchEngine, sortSearchResults } from '../src/lib/search';

const bundledCsvPath = path.resolve('src/data/companies.csv');
const bundledCsv = fs.readFileSync(bundledCsvPath, 'utf8');

const dataset = parseCompanyCsv(bundledCsv);
const engine = createCompanySearchEngine(dataset.records);

console.log('--- DATASET VALIDATION ---');

// 1 & 2 & 3. Full CSV loaded, exact 600 records, no dropped records
assert.equal(dataset.records.length, 600, 'Expected 600 company records');
assert.equal(dataset.metadata.totalCount, 600, 'Metadata totalCount should be 600');
console.log('PASS [1-3]: Loaded all 600 records without deduplication or loss.');

// 4. Company numbers preserved exactly as strings
const firstRecord = dataset.records[0];
assert.equal(firstRecord.company_number, 'U63241UP2023PTC100000');
assert.equal(typeof firstRecord.company_number, 'string');
const uniqueNumbers = new Set(dataset.records.map((r) => r.company_number));
assert.equal(uniqueNumbers.size, 600, 'All 600 company numbers must be preserved');
console.log('PASS [4]: All 600 company_number values preserved exactly as strings.');

// 5. Duplicate company names preserved
const manthanLogistics = dataset.records.filter(
  (r) => r.name === 'Manthan Logistics Private Limited'
);
assert.equal(
  manthanLogistics.length,
  5,
  'Expected all 5 duplicate Manthan Logistics Private Limited records to be preserved'
);
assert.equal(dataset.metadata.duplicateNameCounts['Manthan Logistics Private Limited'], 5);
console.log('PASS [5]: Duplicate company names preserved (e.g., 5x Manthan Logistics Private Limited).');

// 6. Previous names present & searchable
assert.equal(dataset.metadata.recordsWithOldName, 90, 'Expected 90 records with old_name');
console.log('PASS [6]: 90 previous company names preserved.');

// 7 & 8. State and status filter values derived dynamically from CSV
assert.deepEqual(dataset.metadata.states, [
  'Delhi',
  'Gujarat',
  'Karnataka',
  'Kerala',
  'Maharashtra',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'West Bengal',
]);
assert.deepEqual(dataset.metadata.statuses, [
  'Active',
  'Amalgamated',
  'Strike Off',
  'Under Liquidation',
]);
console.log('PASS [7-8]: Derived 10 states and 4 statuses accurately from CSV.');

// 9. Paid-up capital formatting (Indian number system)
assert.equal(formatPaidUpCapital(1250000), '₹12,50,000');
assert.equal(formatPaidUpCapital(14200000), '₹1,42,00,000');
assert.equal(formatPaidUpCapital(200000), '₹2,00,000');
assert.equal(formatPaidUpCapital(null), 'Not available');
console.log('PASS [9]: Paid-up capital Indian currency formatting verified.');

// 10. Incorporation date formatting (DD MMM YYYY, timezone-safe)
assert.equal(formatIncorporationDate('2023-07-22'), '22 Jul 2023');
assert.equal(formatIncorporationDate('1988-03-18'), '18 Mar 1988');
assert.equal(formatIncorporationDate('1991-01-04'), '04 Jan 1991');
assert.equal(formatIncorporationDate(''), 'Not available');
console.log('PASS [10]: Incorporation date formatting verified without timezone shift.');

console.log('\n--- SEARCH FUNCTIONALITY TESTS ---');

// Test 1: Exact current name
{
  const res = engine.search('Chandika Textiles Private Limited');
  assert.ok(res.length >= 3, 'Should find all Chandika Textiles Private Limited records');
  assert.equal(res[0].company.name, 'Chandika Textiles Private Limited');
  assert.equal(res[0].matchReason, 'exact_match');
  console.log(`PASS [Search 1]: Exact current name ("Chandika Textiles Private Limited") -> ${res.length} matches, top=${res[0].company.company_number}`);
}

// Test 2: Partial current name & suffix variation
{
  const resPartial = engine.search('Quillon Agro');
  assert.ok(resPartial.length >= 2, 'Should find Quillon Agro companies');
  const resSuffix = engine.search('Quillon Agro India Pvt Ltd');
  assert.equal(resSuffix[0].company.name, 'Quillon Agro India Private Limited');
  assert.equal(resSuffix[0].matchReason, 'exact_match');
  console.log(`PASS [Search 2]: Partial current name & Pvt Ltd suffix normalization -> ${resPartial.length} partial, top suffix match=${resSuffix[0].company.name}`);
}

// Test 3: Previous company name
{
  const resOld = engine.search('Everline Foods Pvt Ltd');
  assert.ok(resOld.length >= 1, 'Should find company previously known as Everline Foods Pvt Ltd');
  assert.equal(resOld[0].company.company_number, 'U91543WB1991PTC100411');
  assert.equal(resOld[0].company.name, 'Quillon Agro India Private Limited');
  assert.equal(resOld[0].matchReason, 'previous_name');
  console.log(`PASS [Search 3]: Previous name ("Everline Foods Pvt Ltd") -> ${resOld[0].company.name} (${resOld[0].company.company_number})`);
}

// Test 4: Exact company number (case-insensitive)
{
  const resNum = engine.search('u26441rj1988plc100137');
  assert.equal(resNum.length, 1);
  assert.equal(resNum[0].company.company_number, 'U26441RJ1988PLC100137');
  assert.equal(resNum[0].company.name, 'Bluepeak Infra India Limited');
  assert.equal(resNum[0].matchReason, 'company_number');
  console.log(`PASS [Search 4]: Exact company number -> ${resNum[0].company.name}`);
}

// Test 5: Misspelled company name (typo tolerance)
{
  const resTypo = engine.search('Chndika Textils');
  assert.ok(resTypo.length > 0, 'Should tolerate minor spelling errors');
  assert.ok(
    resTypo.some((r) => r.company.name.includes('Chandika Textiles')),
    'Should match Chandika Textiles companies'
  );
  assert.equal(resTypo[0].matchReason, 'similar_spelling');
  console.log(`PASS [Search 5]: Misspelled query ("Chndika Textils") -> ${resTypo.length} matches, top="${resTypo[0].company.name}"`);
}

// Test 6: Duplicate company names preserved and distinguishable
{
  const resDup = engine.search('Manthan Logistics Private Limited');
  const exactMatches = resDup.filter((r) => r.company.name === 'Manthan Logistics Private Limited');
  assert.equal(exactMatches.length, 5, 'All 5 duplicate records must appear in results');
  const states = new Set(exactMatches.map((r) => r.company.state));
  assert.ok(states.size >= 4, 'Duplicate records distinguishable by state & CIN');
  console.log(`PASS [Search 6]: Duplicate company names -> all 5 distinct CIN records returned`);
}

// Test 7: Unrelated search term returns zero results (no irrelevant filler)
{
  const resUnrelated = engine.search('zzzzqqqq9999xxxx');
  assert.equal(resUnrelated.length, 0, 'Unrelated query must return 0 results');
  const resForeign = engine.search('Microsoft Corporation Redmond');
  assert.equal(resForeign.length, 0, 'Unrelated company query must return 0 results');
  console.log('PASS [Search 7]: Unrelated search terms return 0 results.');
}

// Test 8: Empty query returns all 600 (respecting filters)
{
  const resEmpty = engine.search('   ');
  assert.equal(resEmpty.length, 600, 'Empty/whitespace query should return full 600 records');
  console.log('PASS [Search 8]: Empty query returns all 600 records.');
}

// Test 9: Very long query does not crash or throw
{
  const longQuery = 'Chandika '.repeat(40);
  const resLong = engine.search(longQuery);
  assert.ok(Array.isArray(resLong), 'Very long query must return an array safely');
  console.log(`PASS [Search 9]: Very long query (${longQuery.length} chars) handled safely -> ${resLong.length} results.`);
}

// Test 10: Combined state and status filters (both with and without search query)
{
  const resFilteredOnly = engine.search('', { state: 'Karnataka', status: 'Active' });
  assert.ok(resFilteredOnly.length > 0);
  assert.ok(
    resFilteredOnly.every((r) => r.company.state === 'Karnataka' && r.company.status === 'Active'),
    'All filtered results must match Karnataka and Active'
  );

  const resCombined = engine.search('Manthan Logistics', {
    state: 'Telangana',
    status: 'Active',
  });
  assert.ok(resCombined.length >= 2);
  assert.ok(
    resCombined.every((r) => r.company.state === 'Telangana' && r.company.status === 'Active')
  );
  console.log(
    `PASS [Search 10]: Combined filters (Karnataka + Active = ${resFilteredOnly.length}; Manthan Logistics + Telangana + Active = ${resCombined.length}).`
  );
}

// Bonus Test 11: Ranking priority (Current name ranks above previous name)
{
  const resRank = engine.search('Vasundhra Healthcare');
  assert.ok(resRank.length >= 2);
  assert.ok(
    resRank[0].company.name.toLowerCase().includes('vasundhra healthcare'),
    'Current-name match must rank above previous-name-only match'
  );
  console.log(`PASS [Search 11]: Current name ranked first (${resRank[0].company.name}).`);
}

// Bonus Test 12: Punctuation normalization (parentheses omitted)
{
  const resParen = engine.search('Girnar Infra India Limited');
  assert.equal(resParen[0].company.name, 'Girnar Infra (India) Limited');
  console.log(`PASS [Search 12]: Punctuation normalization matched "${resParen[0].company.name}".`);
}

// Bonus Test 13: Smart sorting (capital desc/asc, incorporated desc/asc, name asc)
{
  const all = engine.search('');
  const byCapDesc = sortSearchResults(all, 'capital_desc');
  assert.equal(byCapDesc[0].company.paid_up_capital_inr, 49900000);
  const byCapAsc = sortSearchResults(all, 'capital_asc');
  assert.equal(byCapAsc[0].company.paid_up_capital_inr, 200000);
  const byDateDesc = sortSearchResults(all, 'incorporated_desc');
  assert.equal(byDateDesc[0].company.incorporated, '2024-12-17');
  const byDateAsc = sortSearchResults(all, 'incorporated_asc');
  assert.equal(byDateAsc[0].company.incorporated, '1985-01-05');
  const byNameAsc = sortSearchResults(all, 'name_asc');
  assert.ok(byNameAsc[0].company.name.localeCompare(byNameAsc[all.length - 1].company.name) <= 0);
  console.log('PASS [Sort 13]: Capital, incorporation date, and A-Z sorting verified.');
}

// Bonus Test 14: Matched text highlighting & CSV export integrity
{
  const segs = getHighlightSegments('Chandika Textiles Private Limited', 'Chndika Textils');
  assert.ok(segs.some((s) => s.highlighted && s.text.includes('Chandika')));
  assert.ok(segs.some((s) => s.highlighted && s.text.includes('Textiles')));

  const cinSegs = getHighlightSegments('U26441RJ1988PLC100137', '100137');
  assert.ok(cinSegs.some((s) => s.highlighted && s.text === '100137'));

  const exportedCsv = buildCompanyCsv(dataset.records.slice(0, 5));
  const exportedLines = exportedCsv.trim().split('\n');
  assert.equal(exportedLines.length, 6);
  assert.ok(exportedLines[1].startsWith('U63241UP2023PTC100000,'));
  console.log('PASS [Highlight & Export 14]: Highlight segmentation and RFC-4180 CSV export verified.');
}

// Bonus Test 15: Exhaustive 600-record searchability & spacing/suffix typo resilience
{
  for (const r of dataset.records) {
    const cinRes = engine.search(r.company_number);
    assert.ok(cinRes.length >= 1 && cinRes[0].company.company_number === r.company_number);

    const nameRes = engine.search(r.name);
    assert.ok(
      nameRes.some((x) => x.company.id === r.id && x.matchReason === 'exact_match'),
      `Expected exact_match for ${r.name}`
    );

    if (r.old_name) {
      const oldRes = engine.search(r.old_name);
      assert.ok(
        oldRes.some((x) => x.company.id === r.id),
        `Expected match for old_name ${r.old_name}`
      );
    }
  }

  const noSpaceTypo = engine.search('ChndikaTextils');
  assert.ok(noSpaceTypo.length > 0 && noSpaceTypo[0].company.name.includes('Chandika Textiles'));

  const extraSpaceTypo = engine.search('Man thn Logistics');
  assert.ok(extraSpaceTypo.length > 0 && extraSpaceTypo[0].company.name.includes('Manthan Logistics'));

  const suffixTypoOld = engine.search('Everline Foods Pvt Ldt');
  assert.ok(
    suffixTypoOld.some((r) => r.company.company_number === 'U91543WB1991PTC100411'),
    'Should match old_name even with Pvt Ldt typo'
  );

  const suffixTypoCurrent = engine.search('Chndika Textils Pvt Ldt');
  assert.ok(
    suffixTypoCurrent.some((r) => r.company.name.includes('Chandika Textiles')),
    'Should match misspelled current name even with Pvt Ldt typo'
  );

  console.log('PASS [Exhaustive 15]: All 600 CINs, 600 names, 90 old_names, spacing & suffix typos verified.');
}

console.log('\nALL DATASET AND SEARCH VALIDATION TESTS PASSED.');
