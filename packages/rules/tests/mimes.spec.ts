import validate from '../src/mimes';
import helpers from './helpers';

test('validates mime types', () => {
  const params = ['image/*', 'text/plain'];

  expect(
    validate(
      [
        helpers.file('file.txt', 'text/plain'),
        helpers.file('file.jpg', 'image/jpeg'),
        helpers.file('file.svg', 'image/svg'),
      ],
      params,
    ),
  ).toBe(true);

  expect(validate(helpers.file('file.pdf', 'application/pdf'), params)).toBe(false);
});

test('mimes with regex characters', () => {
  expect(validate(helpers.file('file.svg', 'image/svg'), ['image/svg+xml'])).toBe(true);
  expect(validate(helpers.file('file.svg', 'image/svg+xml'), ['image/svg+xml'])).toBe(true);
  expect(validate(helpers.file('file.svg', 'image/xml'), ['image/svg+xml'])).toBe(false);
});

test('mimes matches the full mime type, not a substring of it', () => {
  expect(
    validate(helpers.file('book.xlsm', 'application/vnd.ms-excel.sheet.macroEnabled.12'), ['application/vnd.ms-excel']),
  ).toBe(false);
  expect(validate(helpers.file('book.xls', 'application/vnd.ms-excel'), ['application/vnd.ms-excel'])).toBe(true);
  expect(validate(helpers.file('patch.json', 'application/json-patch+json'), ['application/json'])).toBe(false);
  expect(validate(helpers.file('data.jsonl', 'application/jsonl'), ['application/json'])).toBe(false);
  expect(validate(helpers.file('data.json', 'application/json'), ['application/json'])).toBe(true);
  expect(validate(helpers.file('audio.mp4', 'audio/mp4a-latm'), ['audio/mp4'])).toBe(false);
  // Dots in the allowed type are literal, not regex wildcards.
  expect(validate(helpers.file('book.xls', 'application/vndXms-excel'), ['application/vnd.ms-excel'])).toBe(false);
});
