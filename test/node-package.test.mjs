import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import Module, { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

// Stub n8n-workflow peerDependency for standalone unit tests
const origLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === 'n8n-workflow') return { NodeConnectionTypes: { Main: 'main' } };
  return origLoad.apply(this, arguments);
};

test('package.json satisfies n8n community node verification requirements', () => {
  const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(pkg.name.startsWith('n8n-nodes-'));
  assert.ok(pkg.keywords.includes('n8n-community-node-package'));
  assert.equal(pkg.n8n.n8nNodesApiVersion, 1);
  assert.equal(pkg.dependencies, undefined, 'zero external runtime dependencies for n8n Cloud verification');
  for (const rel of [...pkg.n8n.credentials, ...pkg.n8n.nodes]) {
    assert.ok(existsSync(path.join(root, rel)), `missing built file: ${rel}`);
  }
  assert.ok(existsSync(path.join(root, 'dist/nodes/CompanyStack/companystack.svg')));
  assert.ok(existsSync(path.join(root, 'dist/nodes/CompanyStack/companystack.dark.svg')));
  assert.ok(existsSync(path.join(root, 'dist/nodes/CompanyStack/CompanyStack.node.json')));
  assert.ok(existsSync(path.join(root, 'dist/nodes/CompanyStack/CompanyStackTrigger.node.json')));
});

test('CompanyStackApi credential exports icon, Bearer auth, and live test endpoint', () => {
  const { CompanyStackApi } = require(path.join(root, 'dist/credentials/CompanyStackApi.credentials.js'));
  const cred = new CompanyStackApi();
  assert.equal(cred.name, 'companyStackApi');
  assert.ok(cred.icon && cred.icon.light && cred.icon.dark);
  assert.equal(cred.authenticate.properties.headers.Authorization, '=Bearer {{$credentials.apiKey}}');
  assert.equal(cred.test.request.url, '/company/00445790');
});

test('CompanyStack node exports 7 resources, 25 declarative operations, and usableAsTool', () => {
  const { CompanyStack } = require(path.join(root, 'dist/nodes/CompanyStack/CompanyStack.node.js'));
  const node = new CompanyStack();
  const d = node.description;
  assert.equal(d.name, 'companyStack');
  assert.equal(d.usableAsTool, true);
  assert.deepEqual(d.icon, { light: 'file:companystack.svg', dark: 'file:companystack.dark.svg' });
  const opProps = d.properties.filter((p) => p.name === 'operation');
  const totalOps = opProps.reduce((sum, p) => sum + p.options.length, 0);
  assert.equal(opProps.length, 7);
  assert.equal(totalOps, 25);
  for (const p of opProps) {
    for (const opt of p.options) {
      assert.ok(opt.routing?.request?.url, `missing routing URL on ${opt.value}`);
    }
  }
});

test('CompanyStackTrigger node exports polling trigger backed by /changes', () => {
  const { CompanyStackTrigger } = require(path.join(root, 'dist/nodes/CompanyStack/CompanyStackTrigger.node.js'));
  const trigger = new CompanyStackTrigger();
  assert.equal(trigger.description.name, 'companyStackTrigger');
  assert.deepEqual(trigger.description.group, ['trigger']);
  assert.equal(typeof trigger.poll, 'function');
});
