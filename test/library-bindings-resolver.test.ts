import { describe, expect, it } from 'vitest';
import type { ResolvedArtifact } from '../src/artifacts/types';
import type { ResolvedDeploymentPlan } from '../src/canonical';
import type { RawLogicalContract } from '../src/config/raw-types';
import { validateLibraryBindings } from '../src/resolver';

const ref = 'contracts/lib/Math.sol:Math';

function input(options: { binding?: string; dependency?: boolean; order?: [number, number]; targetFqn?: string } = {}) {
  const artifactSource = 'test';
  const contracts = {
    'sew/vault': {
      scope: 'sew', artifactSource, artifact: 'Vault',
      libraryBindings: options.binding === undefined ? { [ref]: 'sew/math' } : options.binding ? { [ref]: options.binding } : {},
      relationships: options.dependency === false ? {} : { dependsOn: ['sew/math'] },
    },
    'sew/math': { scope: 'sew', artifactSource, artifact: 'Math' },
  } as unknown as Record<string, RawLogicalContract>;
  const linkReferences = { 'contracts/lib/Math.sol': { Math: [{ start: 2, length: 20 }] } };
  const artifacts = {
    'test/Vault': { linkReferences, deployedLinkReferences: linkReferences } as unknown as ResolvedArtifact,
    'test/Math': { fullyQualifiedName: options.targetFqn ?? ref } as ResolvedArtifact,
  };
  const [vaultOrder, mathOrder] = options.order ?? [1, 0];
  const deployment = { steps: [
    { logicalId: 'sew/math', order: mathOrder, dependsOn: [] },
    { logicalId: 'sew/vault', order: vaultOrder, dependsOn: ['sew/math'] },
  ] } as ResolvedDeploymentPlan;
  return { contracts, artifacts, deployment };
}

function expectLibraryError(options: Parameters<typeof input>[0], code: string): void {
  const value = input(options);
  expect(() => validateLibraryBindings(value.contracts, value.artifacts, value.deployment, new Set())).toThrowError(
    expect.objectContaining({ code }),
  );
}

describe('library link plan validation', () => {
  it('accepts a matching FQN, declared dependency, and earlier deployment order', () => {
    const value = input();
    expect(() => validateLibraryBindings(value.contracts, value.artifacts, value.deployment, new Set())).not.toThrow();
  });

  it('requires an exact mapping for all linked libraries', () => {
    expectLibraryError({ binding: '' }, 'LIBRARY_BINDING_SET_MISMATCH');
  });

  it('rejects unknown targets and target artifact identity substitution', () => {
    expectLibraryError({ binding: 'sew/missing' }, 'UNKNOWN_LIBRARY_CONTRACT');
    expectLibraryError({ targetFqn: 'contracts/lib/Other.sol:Other' }, 'LIBRARY_ARTIFACT_IDENTITY_MISMATCH');
  });

  it('requires explicit dependency ordering and rejects self-links', () => {
    expectLibraryError({ dependency: false }, 'LIBRARY_DEPENDENCY_UNDECLARED');
    expectLibraryError({ order: [0, 1] }, 'LIBRARY_BINDING_ORDER');
    const self = input({ targetFqn: ref });
    self.contracts['sew/vault']!.libraryBindings = { [ref]: 'sew/vault' };
    self.artifacts['test/Vault'] = { linkReferences: { 'contracts/lib/Math.sol': { Math: [] } }, fullyQualifiedName: ref } as unknown as ResolvedArtifact;
    expect(() => validateLibraryBindings(self.contracts, self.artifacts, self.deployment, new Set())).toThrowError(
      expect.objectContaining({ code: 'LIBRARY_BINDING_CYCLE' }),
    );
  });
});
