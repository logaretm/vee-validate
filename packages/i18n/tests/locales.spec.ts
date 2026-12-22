import fs from 'fs';
import path from 'path';
import en from '../src/locale/en.json';

const LOCALE_DIR = path.join(__dirname, '../src/locale');
const messagesEn: Record<string, string> = en.messages;

function getPlaceholders(message: string): string[] {
  return message.match(/(\d:)?\{[^}]*\}/g) || [];
}

const locales = fs.readdirSync(LOCALE_DIR).filter(file => file.endsWith('.json'));

test.each(locales)('%s only uses placeholders that can be resolved', file => {
  const messages: Record<string, string> = JSON.parse(fs.readFileSync(path.join(LOCALE_DIR, file), 'utf8')).messages;

  // The English messages define the params of each rule. `target` is left out: some locales mention the other field.
  const unknown = Object.keys(messages)
    .filter(rule => rule in messagesEn)
    .flatMap(rule =>
      getPlaceholders(messages[rule])
        .filter(placeholder => !placeholder.endsWith('{target}'))
        .filter(placeholder => !getPlaceholders(messagesEn[rule]).includes(placeholder))
        .map(placeholder => `${rule}: ${placeholder}`),
    );

  expect(unknown).toEqual([]);
});
