import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

rmSync(dist, { recursive: true, force: true });

// Use workspace or local tsc
const tscCandidates = [
  path.join(root, 'node_modules/.bin/tsc'),
  path.resolve(root, '../../node_modules/.bin/tsc'),
  path.resolve(root, '../../../../node_modules/.bin/tsc'),
];
const tsc = tscCandidates.find((p) => {
  try {
    execFileSync(p, ['--version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}) ?? 'tsc';

execFileSync(tsc, ['-p', path.join(root, 'tsconfig.json')], { stdio: 'inherit', cwd: root });

const nodeDist = path.join(dist, 'nodes/CompanyStack');
mkdirSync(nodeDist, { recursive: true });
copyFileSync(path.join(root, 'nodes/CompanyStack/companystack.svg'), path.join(nodeDist, 'companystack.svg'));
copyFileSync(path.join(root, 'nodes/CompanyStack/companystack.dark.svg'), path.join(nodeDist, 'companystack.dark.svg'));
copyFileSync(path.join(root, 'nodes/CompanyStack/CompanyStack.node.json'), path.join(nodeDist, 'CompanyStack.node.json'));
copyFileSync(path.join(root, 'nodes/CompanyStack/CompanyStackTrigger.node.json'), path.join(nodeDist, 'CompanyStackTrigger.node.json'));

console.log('Built n8n-nodes-companystack -> dist/');
