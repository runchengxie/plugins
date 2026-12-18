import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const pin = JSON.parse(readFileSync(new URL('./sources.json', import.meta.url), 'utf8'));
const root = new URL('../../pstack/', import.meta.url);
export const names = Object.keys(pin.skills);

function source(path, expected) {
  const content = readFileSync(new URL(path, root), 'utf8').replaceAll('\r\n', '\n');
  if (createHash('sha256').update(content).digest('hex') !== expected)
    throw new Error('Review upstream changes before refreshing sources.json: ' + path);
  return content;
}

const limits = [
  'Follow applicable project instructions and existing permissions. Use isolated fixtures.',
  'Never infer permission to publish, deploy, send data, archive repositories or remove worktrees.',
  'Clean up only resources created for this task. Preserve evidence and unrelated files.',
].join(' ');

export function adapt(name, input) {
  const header = input.match(/^---\nname: ([\w-]+)\ndescription: (.+)\ndisable-model-invocation: true\n---\n/);
  if (!header || header[1] !== name) throw new Error('Unexpected skill metadata: ' + name);
  const rewrite = text => text
    .replaceAll('.cursor/skills/', '.agents/skills/')
    .replace(/\/((?:create|maintain)-verification-skill)\b/g, '$$pstack-$1')
    .replace('parallel source readers per feature', 'a source review per feature');
  const description = rewrite(JSON.parse(header[2]));
  let body = rewrite(input.slice(header[0].length));
  if (name === 'maintain-verification-skill') {
    body = body.replace(/^2\. \*\*Source wave\.\*\* .+$/m,
      '2. **Source review.** Read each feature and its implementation yourself. Record the observable behavior, source locations, suspected drift and a reproducible live check.');
    body = body.replace('The coordinator owns all driving;', 'Drive the app yourself;')
      .replace('one PR ships proven doc, harness, or map corrections.', 'proven corrections are ready for the authorized delivery process.')
      .replace(/^6\. \*\*Ship or stop\.\*\* .+$/m,
        '6. **Report.** Review each correction and follow the authorized delivery process. Report any missing coverage.');
  }
  if (name === 'blast-radius') {
    body = body.replace(/^Companion to .+$/m, '')
      .replace(/^6\. For a big .+$/m, '6. For broad changes, verify each affected consumer independently.')
      .replace(/Write it through .unslop., cite/, 'Cite');
  }
  if (/\.cursor\/|subagent|Children never|unslop|\barena\b|\/(?:create|maintain)-verification-skill/.test(body))
    throw new Error('Unresolved runtime dependency in ' + name);
  return ['---', 'name: pstack-' + name, 'description: ' + JSON.stringify(description),
    '---', '', limits, '', body.trim(), ''].join('\n');
}

export function build(destination) {
  const output = new Map();
  const license = source('LICENSE', pin.license);
  for (const [name, files] of Object.entries(pin.skills)) {
    if (!/^[a-z0-9-]+$/.test(name) || !files['SKILL.md'])
      throw new Error('Invalid skill manifest entry: ' + name);
    const dir = 'pstack-' + name + '/';
    for (const [file, hash] of Object.entries(files)) {
      if (!/^(SKILL\.md|references\/feature-map-example\/[\w-]+\.md)$/.test(file))
        throw new Error('Unexpected source: ' + file);
      const content = source('skills/' + name + '/' + file, hash);
      output.set(dir + file, file === 'SKILL.md' ? adapt(name, content) : content);
    }
    output.set(dir + 'agents/openai.yaml', 'policy:\n  allow_implicit_invocation: false\n');
    output.set(dir + 'LICENSE', license);
  }
  // Reserve a new directory. Existing installations and local edits are never overwritten.
  mkdirSync(destination);
  for (const [file, content] of output) {
    const path = join(destination, file);
    mkdirSync(resolve(path, '..'), { recursive: true });
    writeFileSync(path, content, { flag: 'wx' });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.length !== 3) throw new Error('Usage: node build.mjs NEW_DIRECTORY');
  build(resolve(process.argv[2]));
}
