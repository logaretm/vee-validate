import { isEmpty } from './utils';

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildRegExp(mime: string) {
  const suffixIndex = mime.indexOf('+');
  const base = suffixIndex === -1 ? mime : mime.slice(0, suffixIndex);
  const suffix = suffixIndex === -1 ? '' : mime.slice(suffixIndex + 1);

  // `*` is the only wildcard, everything else in the mime type is literal.
  let strPattern = base.split('*').map(escapeRegExp).join('.+');

  if (suffix) {
    // A `+suffix` (e.g. the `+xml` in `image/svg+xml`) stays optional, so
    // files reported as plain `image/svg` still match.
    strPattern += `(\\+${escapeRegExp(suffix)})?`;
  }

  // Anchor the pattern so an allowed type does not match a longer type that
  // merely contains it, e.g. `application/json` vs `application/jsonl`.
  return new RegExp(`^${strPattern}$`, 'i');
}

const mimesValidator = (files: unknown, mimes: string[]) => {
  if (isEmpty(files)) {
    return true;
  }

  if (!mimes) {
    mimes = [];
  }

  const patterns = mimes.map(buildRegExp);
  if (Array.isArray(files)) {
    return files.every(file => patterns.some(p => p.test((file as File).type)));
  }

  return patterns.some(p => p.test((files as File).type));
};

export default mimesValidator;
