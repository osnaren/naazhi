import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createReporter,
  describeError,
  MAX_REPORT_BYTES,
  postTo,
  readReport,
  safePage,
  type ErrorReport,
} from '..';

const where = { path: '/ta/jathagam', release: 'abc1234' };

describe('what a report holds', () => {
  it('never holds what the reader typed', () => {
    const error = new RangeError('Cannot read 1994-02-11 for Meena Kumari');
    error.stack = `RangeError: Cannot read 1994-02-11 for Meena Kumari
    at save (https://naazhi.now/_next/static/chunks/0a1b2c.js:1:20344)`;
    const report = describeError(error, {
      path: '/en/names/meena-kumari?born=1994-02-11#chart',
      release: 'abc1234',
    });
    expect(report).toEqual({
      name: 'RangeError',
      page: '/en/names/*',
      release: 'abc1234',
      at: '0a1b2c.js:1:20344',
    });
    expect(JSON.stringify(report)).not.toMatch(/meena|kumari|1994/i);
  });

  it.each([
    ['/', '/'],
    ['/ta', '/ta'],
    ['/en/star-dates?month=thai', '/en/star-dates'],
    ['/ta/learn/tamil-months', '/ta/learn/*'],
    ['/ta/%E0%AE%AE%E0%AF%80%E0%AE%A9%E0%AE%BE', '/ta'],
    ['/someone@example.com', '/'],
    ['/en/1994-02-11', '/en'],
  ])('keeps only the page of %s', (path, page) => {
    expect(safePage(path)).toBe(page);
  });

  it('keeps the number of a React error, and not its arguments', () => {
    const error = new Error(
      'Minified React error #418; visit https://react.dev/errors/418?args[]=Meena',
    );
    error.stack = '';
    expect(describeError(error, where)).toEqual({
      name: 'Error',
      page: '/ta/jathagam',
      release: 'abc1234',
      react: 418,
    });
  });

  it('leaves out a place outside our own scripts', () => {
    const error = new Error('x');
    error.stack = 'Error: x\n at chrome-extension://abcdef/content.js:1:2';
    expect(describeError(error, where).at).toBeUndefined();
  });

  it.each([['Meena 1994'], [null], [undefined], [{ name: 'Meena' }]])(
    'says nothing about a thrown %s',
    (thrown) => {
      expect(describeError(thrown, where).name).toBe('unknown');
    },
  );

  it('does not trust a name that someone set', () => {
    const error = new Error('x');
    error.name = 'Meena born 1994';
    expect(describeError(error, where).name).toBe('unknown');
  });
});

describe('sending', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('sends each different error once, and stops at the limit', () => {
    const sent: ErrorReport[] = [];
    let path = '/ta';
    const report = createReporter({
      release: 'abc1234',
      path: () => path,
      send: (r) => sent.push(r),
      limit: 2,
    });
    report(new TypeError('a'));
    report(new TypeError('b'));
    expect(sent).toHaveLength(1);
    path = '/en';
    report(new TypeError('a'));
    path = '/en/dasa';
    report(new TypeError('a'));
    expect(sent.map((r) => r.page)).toEqual(['/ta', '/en']);
  });

  it('never throws, whatever goes wrong', async () => {
    const options = { release: 'abc1234', path: () => '/ta' };
    const throws = () => {
      throw new Error('offline');
    };
    expect(() => createReporter({ ...options, send: throws })(new Error())).not.toThrow();
    expect(() =>
      createReporter({ ...options, send: () => undefined, path: throws })(new Error()),
    ).not.toThrow();
    createReporter({ ...options, send: () => Promise.reject(new Error('offline')) })(new Error());
    await new Promise((done) => setTimeout(done, 0));
  });

  it('posts without cookies or the address of the page', async () => {
    const fetched = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('fetch', fetched);
    await postTo('/api/fault')(describeError(new Error('Meena'), where));
    const [address, init] = fetched.mock.calls[0]!;
    expect(address).toBe('/api/fault');
    expect(init).toMatchObject({ credentials: 'omit', referrerPolicy: 'no-referrer' });
    expect(init.body).not.toContain('Meena');
  });
});

describe('receiving', () => {
  const good = { name: 'TypeError', page: '/ta/learn/*', release: 'abc1234' };

  it('reads a true report', () => {
    for (const report of [good, { ...good, at: 'a.js:1:2', react: 418 }])
      expect(readReport(JSON.stringify(report))).toEqual(report);
    const made = describeError('anything', { path: '/', release: 'not a release' });
    expect(readReport(JSON.stringify(made))).toEqual(made);
  });

  it('drops anything extra', () => {
    expect(readReport(JSON.stringify({ ...good, born: '1994-02-11' }))).toEqual(good);
  });

  it.each([
    ['no JSON', '{'],
    ['a list', '[]'],
    ['nothing', 'null'],
    ['a name with words', JSON.stringify({ ...good, name: 'Meena 1994' })],
    ['a line break', JSON.stringify({ ...good, name: 'TypeError\nFake' })],
    ['a page with a query', JSON.stringify({ ...good, page: '/ta?name=meena' })],
    ['a place that is no script', JSON.stringify({ ...good, at: 'meena' })],
    ['a wrong React number', JSON.stringify({ ...good, react: '418' })],
    ['a missing field', JSON.stringify({ name: 'TypeError' })],
    ['too much', JSON.stringify({ ...good, more: 'x'.repeat(MAX_REPORT_BYTES) })],
  ])('refuses %s', (_, body) => {
    expect(readReport(body)).toBeNull();
  });
});
