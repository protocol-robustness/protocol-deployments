import * as fs from 'fs';
import * as path from 'path';
import { validateAuthorityPolicy } from '../validate/authority-policy';

const root = path.resolve(__dirname, '../..');
const file = path.join(root, 'config/pro-rata-v2-entitlement/base-sepolia-authority-policy.v1.json');
const result = validateAuthorityPolicy(JSON.parse(fs.readFileSync(file, 'utf8')));
console.log(`Base Sepolia authority policy: ${result.valid ? 'VALID / BLOCKED' : 'INVALID'}`);
for (const error of result.errors) console.error(`- ${error}`);
if (!result.valid) process.exitCode = 1;
