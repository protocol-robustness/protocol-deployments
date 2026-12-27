import * as fs from 'fs';
import * as path from 'path';
import { validateSewDrV3MonadProfile } from '../validate/sew-dr-v3-monad-profile';

const root = process.cwd();
const file = path.resolve(root, 'config/sew-dr-v3-monad/profile.v1.json');
const profile = JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, any>;
const result = validateSewDrV3MonadProfile(profile);
if (!result.valid) {
  console.error('Sew DR v3 Monad profile validation failed:');
  for (const error of result.errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log(`Sew DR v3 Monad profile valid but blocked; source=${profile.sourceEvidence.revision}; bundle=${profile.artifactBundle.bundleRoot}`);
