import { describe, expect, it } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { validateSewDrV3MonadProfile } from '../src/validate/sew-dr-v3-monad-profile';

const file = path.resolve(__dirname, '../config/sew-dr-v3-monad/profile.v1.json');
const profile = JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, any>;

describe('Sew DR v3 Monad candidate profile', () => {
  it('pins the fresh governance and full DR v3 graph while remaining blocked', () => {
    expect(validateSewDrV3MonadProfile(profile)).toEqual({ valid: true, errors: [] });
    expect(profile.artifactBundle.bundleRoot).toBe('87256949ede8ce2f469e1ba67156360f598d1843c871858961faf8d8abac9a92');
    expect(profile.sourceEvidence.hostedCi).toBe('success');
    expect(profile.sourceEvidence.independentCleanRebuild).toBe('success');
    expect(profile.sourceEvidence.independentBuildJobId).toBe(161330273083);
    expect(profile.sourceEvidence.independentBuildBundleRoot).toBe(profile.artifactBundle.bundleRoot);
    expect(profile.scope.artifacts).toContain('ResolverStakingModule');
    expect(profile.scope.artifacts).toContain('ResolverSlashingModule');
    expect(profile.scope.artifacts).toContain('InsurancePoolVault');
    expect(profile.governance.mode).toBe('fresh-deployment');
    expect(profile.governance.recommendedParameters.status).toBe('proposed-not-approved');
    expect(profile.governance.recommendedParameters.votingPeriodBlocks).toBe(2016000);
    expect(profile.governance.governor.votingPeriodBlocks).toBeNull();
    expect(profile.economicControls.reversalSlashBps).toBe(0);
    expect(profile.readiness.broadcastAllowed).toBe(false);
  });

  it('rejects execution enablement and reversal-slashing changes', () => {
    const enabled = structuredClone(profile);
    enabled.readiness.broadcastAllowed = true;
    expect(validateSewDrV3MonadProfile(enabled).valid).toBe(false);

    const reversalEnabled = structuredClone(profile);
    reversalEnabled.economicControls.reversalSlashBps = 100;
    expect(validateSewDrV3MonadProfile(reversalEnabled).valid).toBe(false);

    const slashBondApproved = structuredClone(profile);
    slashBondApproved.localRehearsalEvidence.slashingAndInsurance.slashAppealBondRawUnits.selectedForLaunch = true;
    expect(validateSewDrV3MonadProfile(slashBondApproved).valid).toBe(false);

    const mismatchedSigner = structuredClone(profile);
    mismatchedSigner.deploymentSigner.address = '0x0000000000000000000000000000000000000001';
    expect(validateSewDrV3MonadProfile(mismatchedSigner).valid).toBe(false);
  });

  it('rejects artifact and source pin drift', () => {
    const changed = structuredClone(profile);
    changed.artifactBundle.bundleRoot = '0'.repeat(64);
    expect(validateSewDrV3MonadProfile(changed).valid).toBe(false);
  });

  it('rejects an independent rebuild that does not reproduce the pinned bundle', () => {
    const changed = structuredClone(profile);
    changed.sourceEvidence.independentBuildBundleRoot = '0'.repeat(64);
    expect(validateSewDrV3MonadProfile(changed).valid).toBe(false);
  });

  it('keeps the CI artifact fixture source-bound and verifies every artifact file hash', () => {
    const fixtureRoot = path.resolve(__dirname, '..', profile.artifactBundle.engineFixturePath);
    const manifest = JSON.parse(fs.readFileSync(path.join(fixtureRoot, 'manifest.json'), 'utf8'));
    const provenance = JSON.parse(fs.readFileSync(path.join(fixtureRoot, 'build-info/provenance.json'), 'utf8'));
    const artifacts = Object.values(manifest.artifacts) as Array<{ artifactFile: string; fileSha256: string }>;

    expect(manifest.packageName).toBe(profile.artifactBundle.packageName);
    expect(manifest.bundleVersion).toBe(profile.artifactBundle.version);
    expect(manifest.bundleRoot).toBe(profile.artifactBundle.bundleRoot);
    expect(artifacts).toHaveLength(profile.artifactBundle.artifactCount);
    expect(provenance.source.repository).toBe(profile.sourceEvidence.repository);
    expect(provenance.source.commit).toBe(profile.sourceEvidence.revision);
    expect(provenance.source.dirty).toBe(false);
    expect(provenance.build.profile).toBe(profile.artifactBundle.buildProfile);
    expect(provenance.build.compiler.version).toBe('0.8.37+commit.f401782d');
    expect(provenance.build.settings.evmVersion).toBe('osaka');
    expect(provenance.build.settings.viaIR).toBe(true);

    for (const artifact of artifacts) {
      const bytes = fs.readFileSync(path.join(fixtureRoot, artifact.artifactFile));
      expect(crypto.createHash('sha256').update(bytes).digest('hex')).toBe(artifact.fileSha256);
    }
  });

  it('records but does not select the two-provider Circle USDC candidate', () => {
    const observationPath = path.resolve(__dirname, '..', profile.externalDependencies.stableToken.candidateObservationPath);
    const observation = JSON.parse(fs.readFileSync(observationPath, 'utf8'));
    expect(profile.externalDependencies.stableToken.address).toBeNull();
    expect(observation.candidate.address).toBe('0x534b2f3A21130d7a60830c2Df862319e593943A3');
    expect(observation.candidate.decimals).toBe(6);
    expect(observation.candidate.runtimeCodeHash).toBe('0x96215e6049ed615cdc22fea7701e85458a8e51a2df3e7d45e8f9fa1d521b5a78');
    expect(observation.providers).toHaveLength(2);
    expect(observation.providers[0].chainId).toBe(10143);
    expect(observation.providers[0].blockNumber).toBe(observation.providers[1].blockNumber);
    expect(observation.providers[0].runtimeCodeHash).toBe(observation.providers[1].runtimeCodeHash);
  });

  it('records the user-approved deployer identity without authorizing signing or broadcast', () => {
    const observationPath = path.resolve(__dirname, '..', profile.deploymentSigner.observationPath);
    const observation = JSON.parse(fs.readFileSync(observationPath, 'utf8'));
    expect(profile.deploymentSigner.status).toBe('user-approved-testnet-deployer');
    expect(profile.deploymentSigner.address).toBe(observation.candidateAddress);
    expect(profile.deploymentSigner.keyEnvironmentVariable).toBe('MONAD_DEPLOY_KEY');
    expect(observation.localSignerCheck.derivedAddress).toBe(observation.candidateAddress);
    expect(observation.localSignerCheck.matchesCandidate).toBe(true);
    expect(observation.localSignerCheck.privateKeyRecorded).toBe(false);
    expect(observation.localSignerCheck.signingAttempted).toBe(false);
    expect(observation.network.chainId).toBe(10143);
    expect(observation.providers).toHaveLength(2);
    const publicReads = observation.providers.map(({ chainId, blockNumber, blockHash, balanceWei, confirmedNonce, pendingNonce, runtimeCode }: Record<string, unknown>) => ({
      chainId, blockNumber, blockHash, balanceWei, confirmedNonce, pendingNonce, runtimeCode,
    }));
    expect(publicReads).toEqual([
      { chainId: 10143, blockNumber: '92069254', blockHash: '0xf0697456a7eaa9bd01c540f7b711aa46f5807fc61bf78de75ed40360b305c0ed', balanceWei: '10000000000000000000', confirmedNonce: 0, pendingNonce: 0, runtimeCode: '0x' },
      { chainId: 10143, blockNumber: '92069254', blockHash: '0xf0697456a7eaa9bd01c540f7b711aa46f5807fc61bf78de75ed40360b305c0ed', balanceWei: '10000000000000000000', confirmedNonce: 0, pendingNonce: 0, runtimeCode: '0x' },
    ]);
    expect(profile.transactionPolicy.signing).toBe('not-authorized-by-this-profile');
    expect(profile.transactionPolicy.broadcast).toBe('not-authorized-by-this-profile');
  });

  it('pins local rehearsal evidence and leaves six-decimal appeal economics unapproved', () => {
    const rehearsal = profile.localRehearsalEvidence;
    expect(rehearsal.status).toBe('partial-local-only');
    expect(rehearsal.sourceRevision).toBe(profile.sourceEvidence.revision);
    expect(rehearsal.bundleRoot).toBe(profile.artifactBundle.bundleRoot);
    expect(rehearsal.stakingLifecycle.checksPassed).toBe(19);
    expect(rehearsal.appealBondLifecycle.checksPassed).toBe(66);
    expect(rehearsal.governanceFastTest.checksPassed).toBe(11);
    expect(rehearsal.slashingAndInsurance.rejectedSlashAppealAndInsurancePayout.checksPassed).toBe(13);
    expect(rehearsal.slashingAndInsurance.upheldSlashAppeal.checksPassed).toBe(16);
    expect(rehearsal.slashingAndInsurance.slashAppealBondRawUnits.selectedForLaunch).toBe(false);
    expect(rehearsal.slashingAndInsurance.slashAppealBondRawUnits.constructorDefaultObserved).toBe('100000000000000000000');
    expect(rehearsal.appealBondLifecycle.testOnlyEscalationCostConfig.selectedForLaunch).toBe(false);
    expect(profile.requiredQualification).toContain(
      "approve and bind the internal appeal cost curve and slash-appeal bond in the selected token's raw units; verify both against the token's observed decimals",
    );

    const evidence = [
      rehearsal.stakingLifecycle,
      rehearsal.appealBondLifecycle,
      rehearsal.governanceFastTest,
      rehearsal.slashingAndInsurance.rejectedSlashAppealAndInsurancePayout,
      rehearsal.slashingAndInsurance.upheldSlashAppeal,
    ];
    for (const item of evidence) {
      const evidencePath = path.resolve(__dirname, '..', item.evidencePath);
      expect(crypto.createHash('sha256').update(fs.readFileSync(evidencePath)).digest('hex')).toBe(item.evidenceSha256);
      const packet = JSON.parse(fs.readFileSync(evidencePath, 'utf8'));
      expect(packet.status ?? packet.result).toBe('passed-local-only');
    }
  });
});
