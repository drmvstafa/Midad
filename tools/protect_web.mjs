import fs from 'node:fs';
import path from 'node:path';

const REGEX_PREV_WORDS = new Set([
  'return', 'throw', 'case', 'typeof', 'void', 'delete', 'in',
  'instanceof', 'new', 'await', 'yield', 'else', 'do', 'of',
]);
const REGEX_PREV_PUNCT = new Set([
  '(', '[', '{', '}', ',', ';', ':', '=', '!', '?', '+', '-', '*', '%',
  '&', '|', '^', '~', '<', '>', '\n',
  '&&', '||', '??', '=>', '...', '<<', '>>', '>>>', '==', '!=', '===', '!==', '<=', '>=',
]);

function isIdentStart(ch) {
  return (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_' || ch === '$' || ch.charCodeAt(0) > 127;
}
function isIdentPart(ch) {
  return isIdentStart(ch) || (ch >= '0' && ch <= '9');
}

function encodeStringLiteralBody(inner) {
  let out = '';
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (ch === '\\') {
      if (i + 1 < inner.length) {
        const nx = inner[i + 1];
        out += '\\' + nx;
        i++;
        if (nx === 'x' && i + 2 < inner.length) { out += inner.slice(i + 1, i + 3); i += 2; }
        else if (nx === 'u') {
          if (inner[i + 1] === '{') {
            const end = inner.indexOf('}', i + 2);
            if (end > i) { out += inner.slice(i + 1, end + 1); i = end; }
          } else if (i + 4 < inner.length) {
            out += inner.slice(i + 1, i + 5);
            i += 4;
          }
        }
      } else {
        out += '\\';
      }
      continue;
    }
    const code = ch.charCodeAt(0);
    if (code >= 0x20 && code <= 0x7e && ch !== "'" && ch !== '"') {
      out += '\\x' + code.toString(16).padStart(2, '0');
    } else {
      out += ch;
    }
  }
  return out;
}

function transformJs(src) {
  const n = src.length;
  let i = 0;
  let out = '';
  let prevSigType = 'punct';
  let prevSigVal = ';';
  const tplBraceStack = [];

  const canStartRegex = () => {
    if (prevSigType === 'word') return REGEX_PREV_WORDS.has(prevSigVal);
    if (prevSigType === 'punct') return REGEX_PREV_PUNCT.has(prevSigVal) || prevSigVal.endsWith('=');
    return false;
  };

  while (i < n) {
    const ch = src[i];
    const nx = i + 1 < n ? src[i + 1] : '';

    // Template closing expression brace re-entering template literal
    if (ch === '}' && tplBraceStack.length && tplBraceStack[tplBraceStack.length - 1] === 0) {
      tplBraceStack.pop();
      out += '}';
      i++;
      while (i < n) {
        const tc = src[i];
        if (tc === '\\' && i + 1 < n) {
          out += tc + src[i + 1];
          i += 2;
        } else if (tc === '$' && i + 1 < n && src[i + 1] === '{') {
          out += '${';
          tplBraceStack.push(0);
          i += 2;
          prevSigType = 'punct';
          prevSigVal = '{';
          break;
        } else if (tc === '`') {
          out += '`';
          i++;
          prevSigType = 'str';
          prevSigVal = '`';
          break;
        } else {
          out += tc;
          i++;
        }
      }
      continue;
    }

    // Comments
    if (ch === '/' && nx === '/') {
      i += 2;
      while (i < n && src[i] !== '\n' && src[i] !== '\r') i++;
      continue;
    }
    if (ch === '/' && nx === '*') {
      i += 2;
      while (i < n && !(src[i] === '*' && i + 1 < n && src[i + 1] === '/')) i++;
      i += 2;
      if (out.length && isIdentPart(out[out.length - 1])) out += ' ';
      continue;
    }

    // String literal '...' or "..."
    if (ch === "'" || ch === '"') {
      const q = ch;
      let j = i + 1;
      let body = '';
      while (j < n) {
        const sc = src[j];
        if (sc === '\\' && j + 1 < n) {
          body += sc + src[j + 1];
          j += 2;
        } else if (sc === q) {
          break;
        } else {
          body += sc;
          j++;
        }
      }
      const enc = (body === 'use strict') ? body : encodeStringLiteralBody(body);
      out += q + enc + q;
      i = j + 1;
      prevSigType = 'str';
      prevSigVal = q;
      continue;
    }

    // Template literal `...`
    if (ch === '`') {
      out += '`';
      i++;
      while (i < n) {
        const tc = src[i];
        if (tc === '\\' && i + 1 < n) {
          out += tc + src[i + 1];
          i += 2;
        } else if (tc === '$' && i + 1 < n && src[i + 1] === '{') {
          out += '${';
          tplBraceStack.push(0);
          i += 2;
          prevSigType = 'punct';
          prevSigVal = '{';
          break;
        } else if (tc === '`') {
          out += '`';
          i++;
          prevSigType = 'str';
          prevSigVal = '`';
          break;
        } else {
          out += tc;
          i++;
        }
      }
      continue;
    }

    // Regex literal /.../flags
    if (ch === '/' && nx !== '/' && nx !== '*' && canStartRegex()) {
      let j = i + 1;
      let inClass = false;
      let rBody = '';
      while (j < n) {
        const rc = src[j];
        if (rc === '\\' && j + 1 < n) {
          rBody += rc + src[j + 1];
          j += 2;
        } else if (rc === '[') {
          inClass = true;
          rBody += rc;
          j++;
        } else if (rc === ']') {
          inClass = false;
          rBody += rc;
          j++;
        } else if (rc === '/' && !inClass) {
          j++;
          break;
        } else {
          rBody += rc;
          j++;
        }
      }
      let flags = '';
      while (j < n && /[gimsuvy]/.test(src[j])) { flags += src[j]; j++; }
      out += '/' + rBody + '/' + flags;
      i = j;
      prevSigType = 'str';
      prevSigVal = '/';
      continue;
    }

    // Whitespace / Newlines (preserve single newlines so ASI remains 100% safe)
    if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n') {
      let hasNl = (ch === '\n' || ch === '\r');
      let j = i + 1;
      while (j < n && (src[j] === ' ' || src[j] === '\t' || src[j] === '\r' || src[j] === '\n')) {
        if (src[j] === '\n' || src[j] === '\r') hasNl = true;
        j++;
      }
      if (hasNl) {
        if (!out.endsWith('\n')) out += '\n';
      } else if (out.length && j < n) {
        const prevC = out[out.length - 1];
        const nextC = src[j];
        if ((isIdentPart(prevC) && isIdentPart(nextC))
          || ((prevC === '+' || prevC === '-') && prevC === nextC)
          || (prevC === '/' && nextC === '/')) {
          out += ' ';
        }
      }
      i = j;
      continue;
    }

    // Identifier / Keyword / Number
    if (isIdentStart(ch) || (ch >= '0' && ch <= '9')) {
      let j = i + 1;
      while (j < n && (isIdentPart(src[j]) || (src[i] >= '0' && src[i] <= '9' && (src[j] === '.' || src[j] === 'e' || src[j] === 'E' || src[j] === 'x' || src[j] === 'X')))) {
        j++;
      }
      const tok = src.slice(i, j);
      out += tok;
      i = j;
      prevSigType = 'word';
      prevSigVal = tok;
      continue;
    }

    // Track brace depth inside ${...}
    if (tplBraceStack.length) {
      if (ch === '{') tplBraceStack[tplBraceStack.length - 1]++;
      else if (ch === '}') tplBraceStack[tplBraceStack.length - 1]--;
    }

    // Multi-char operators
    const two = src.slice(i, i + 2);
    const three = src.slice(i, i + 3);
    if (three === '===' || three === '!==' || three === '>>>' || three === '**=' || three === '<<=' || three === '>>=' || three === '&&=' || three === '||=' || three === '??=' || three === '...') {
      out += three;
      i += 3;
      prevSigType = 'punct';
      prevSigVal = three;
    } else if (two === '++' || two === '--' || two === '=>' || two === '==' || two === '!=' || two === '<=' || two === '>=' || two === '&&' || two === '||' || two === '??' || two === '+=' || two === '-=' || two === '*=' || two === '/=' || two === '%=' || two === '**' || two === '<<' || two === '>>') {
      out += two;
      i += 2;
      prevSigType = (two === '++' || two === '--') ? 'word' : 'punct';
      prevSigVal = two;
    } else {
      out += ch;
      i++;
      prevSigType = (ch === ')' || ch === ']') ? 'word' : 'punct';
      prevSigVal = ch;
    }
  }
  return out;
}

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s*([{};,>~])\s*/g, '$1')
    .replace(/;}/g, '}')
    .replace(/[ \t\r\n]+/g, ' ')
    .trim();
}

function minifyHtml(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .trim();
}

const [, , srcDir, dstDir] = process.argv;
if (!srcDir || !dstDir) {
  console.error('Usage: node protect_web.mjs <srcWwwDir> <dstWwwDir>');
  process.exit(1);
}
fs.mkdirSync(dstDir, { recursive: true });
for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
  const sPath = path.join(srcDir, entry.name);
  const dPath = path.join(dstDir, entry.name);
  if (!entry.isFile()) continue;
  if (entry.name.endsWith('.js')) {
    const raw = fs.readFileSync(sPath, 'utf8');
    const obf = transformJs(raw);
    fs.writeFileSync(dPath, obf, 'utf8');
  } else if (entry.name.endsWith('.css')) {
    const raw = fs.readFileSync(sPath, 'utf8');
    fs.writeFileSync(dPath, minifyCss(raw), 'utf8');
  } else if (entry.name.endsWith('.html')) {
    const raw = fs.readFileSync(sPath, 'utf8');
    fs.writeFileSync(dPath, minifyHtml(raw), 'utf8');
  } else {
    fs.copyFileSync(sPath, dPath);
  }
}
