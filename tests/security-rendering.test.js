const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const appPath = path.join(__dirname, '..', 'js', 'app.js');
const source = fs.readFileSync(appPath, 'utf8');

function loadFunction(name, globals = {}) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = source.match(new RegExp(`^  function ${escaped}\\([^\\n]*?(?:\\n|$)([\\s\\S]*?)^  }`, 'm'));
  assert.ok(match, `Expected ${name} to exist in app.js`);
  const declaration = match[0];
  return vm.runInNewContext(`${declaration}\n${name}`, globals);
}

test('application code contains no raw HTML insertion sinks', () => {
  assert.doesNotMatch(source, /\b(?:innerHTML|outerHTML)\b|\binsertAdjacentHTML\s*\(|\bdocument\.write\s*\(/);
});

test('untrusted ABC title characters are encoded before notation parsing', () => {
  const abcText = loadFunction('abcText');
  const payload = '<img src=x onerror=alert(1)> & <svg onload=alert(2)>';
  assert.equal(
    abcText(payload),
    '&lt;img src=x onerror=alert(1)&gt; &amp; &lt;svg onload=alert(2)&gt;'
  );
});

test('fallback messages render as text, not parsed HTML', () => {
  const abcText = '<img src=x onerror=alert(1)><script>alert(2)</script>';
  const fakeDocument = {
    createElement(tagName) {
      return { tagName, className: '', textContent: '' };
    }
  };
  const showTextMessage = loadFunction('showTextMessage', { document: fakeDocument });
  const target = { children: [], replaceChildren(...children) { this.children = children; } };

  showTextMessage(target, abcText, 'empty-state');

  assert.equal(target.children.length, 1);
  assert.equal(target.children[0].tagName, 'p');
  assert.equal(target.children[0].className, 'empty-state');
  assert.equal(target.children[0].textContent, abcText);
  assert.equal(target.children[0].innerHTML, undefined);
});

test('malformed imported notes are rejected while valid notes remain usable', () => {
  const normalizeNotes = loadFunction('normalizeNotes', {
    newId: () => 'generated-note-id'
  });
  const result = normalizeNotes([
    { id: 'ok', letter: 'C', octave: 4, step: 0, duration: 4, accidental: '' },
    { id: 'bad', letter: '<svg/onload=alert(1)>', octave: 4, step: 0, duration: 4, accidental: '' },
    { id: 'bad-duration', letter: 'D', octave: 4, step: 1, duration: 999, accidental: '' }
  ]);

  assert.deepEqual(JSON.parse(JSON.stringify(result)), [
    { id: 'ok', letter: 'C', octave: 4, step: 0, duration: 4, accidental: '' }
  ]);
});

test('service worker cache version is bumped so clients fetch the patched app', () => {
  const worker = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
  assert.match(worker, /const CACHE=['\"]melody-notebook-v2['\"]/);
});
