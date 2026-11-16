import * as fs from 'fs';
import * as path from 'path';
import { validateSewCoreEvidence, validateSewCoreProfile } from '../validate/sew-core-profile';

const root = path.resolve(__dirname, '../..');
const file = path.join(root, 'config/sew-core/standalone-profile.v1.json');
const profile = JSON.parse(fs.readFileSync(file, 'utf8'));
const result = validateSewCoreProfile(profile);
const evidenceFiles = {
  usdcObservation: 'base-sepolia-usdc-read-20261031.json',
  codeSizeProbe: 'base-sepolia-code-size-probe-20261031.json',
  localRehearsal: 'local-rehearsal-20261027.json',
  forkRehearsal: 'local-fork-usdc-rehearsal-20261027.json',
  engineRehearsal: 'engine-rehearsal-20261116.json',
  engineForkRehearsal: 'engine-fork-rehearsal-20261031.json',
  governanceWiring: 'base-sepolia-governance-wiring-20261031.json',
  governanceLivenessFork: 'governance-liveness-fork-20261101.json',
};
const evidence = Object.fromEntries(Object.entries(evidenceFiles).map(([key, name]) => [
  key,
  JSON.parse(fs.readFileSync(path.join(root, 'config/sew-core/observations', name), 'utf8')),
])) as Parameters<typeof validateSewCoreEvidence>[1];
const evidenceErrors = validateSewCoreEvidence(profile, evidence);
const errors = [...result.errors, ...evidenceErrors];
console.log(`PRO-84 standalone Sew core profile: ${errors.length === 0 ? 'VALID / BLOCKED' : 'INVALID'}`);
for (const error of errors) console.error(`- ${error}`);
if (errors.length > 0) process.exitCode = 1;
