import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { adapt, build, names } from './build.mjs';

const read = path => readFileSync(path, 'utf8');

test('builds exactly six explicit-only Codex skills with portable paths', t => {
  const root = mkdtempSync(join(tmpdir(), 'pstack test-'));
  t.after(() => rmSync(root, { recursive: true }));
  const output = join(root, 'skills');
  build(output);
  assert.equal(names.length, 6);
  assert.deepEqual(readdirSync(output).sort(), names.map(name => 'pstack-' + name).sort());
  for (const folder of readdirSync(output)) {
    const dir = join(output, folder);
    const body = read(join(dir, 'SKILL.md'));
    assert.equal(body.split('\n')[1], 'name: ' + folder);
    assert.ok(JSON.parse(body.split('\n')[2].slice('description: '.length)).length);
    assert.doesNotMatch(body, /disable-model-invocation|\.cursor\/|subagent|unslop|\/create-verification-skill/);
    assert.match(body, /Preserve evidence/);
    assert.match(read(join(dir, 'LICENSE')), /Lauren Tan/);
    assert.match(read(join(dir, 'agents/openai.yaml')), /allow_implicit_invocation: false/);
  }
  const create = join(output, 'pstack-create-verification-skill');
  assert.match(read(join(create, 'SKILL.md')), /\.agents\/skills\/verify-<app>/);
  assert.match(read(join(create, 'SKILL.md')), /\$pstack-maintain-verification-skill/);
  assert.match(read(join(output, 'pstack-maintain-verification-skill/SKILL.md')), /\$pstack-create-verification-skill/);
  assert.equal(readdirSync(join(create, 'references/feature-map-example')).length, 3);

  const local = join(create, 'SKILL.md');
  writeFileSync(local, 'preserve user edits');
  assert.throws(() => build(output), { code: 'EEXIST' });
  assert.equal(read(local), 'preserve user edits');
});

test('rejects unrecognized upstream metadata', () => {
  assert.throws(() => adapt('unexpected', '---\nname: other\n---'), /metadata/);
});
