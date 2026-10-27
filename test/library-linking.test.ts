import { describe, expect, it } from 'vitest';
import type { Address } from 'viem';
import { linkBytecode, runtimeMatches } from '../src/deployment/engine';

const linkId = 'contracts/lib/Math.sol:Math';
const placeholder = '__$1234567890123456789012345678901234$__';
const references = { 'contracts/lib/Math.sol': { Math: [{ start: 2, length: 20 }] } };
const address = `0x${'ab'.repeat(20)}` as Address;

describe('typed Solidity library linking', () => {
  it('patches the compiler-declared creation bytecode slot with the selected prior deployment', () => {
    const linked = linkBytecode(`0x6000${placeholder}6001`, references, { [linkId]: 'sew/math-library' }, { 'sew/math-library': address });
    expect(linked).toBe(`0x6000${'ab'.repeat(20)}6001`);
  });

  it('fails closed when link references are missing, extra, or unresolved', () => {
    expect(() => linkBytecode(`0x6000${placeholder}6001`, references, undefined, {}))
      .toThrowError(expect.objectContaining({ code: 'LIBRARY_BINDING_SET_MISMATCH' }));
    expect(() => linkBytecode(`0x6000${placeholder}6001`, references, { 'other.sol:Other': 'sew/math-library' }, { 'sew/math-library': address }))
      .toThrowError(expect.objectContaining({ code: 'LIBRARY_BINDING_SET_MISMATCH' }));
    expect(() => linkBytecode(`0x6000${placeholder}6001`, references, { [linkId]: 'sew/missing' }, {}))
      .toThrowError(expect.objectContaining({ code: 'UNRESOLVED_LIBRARY_ADDRESS' }));
    expect(() => linkBytecode(`0x6000${placeholder}6001`, references,
      { [linkId]: 'sew/math-library', 'other.sol:Other': 'sew/other' },
      { 'sew/math-library': address, 'sew/other': address }))
      .toThrowError(expect.objectContaining({ code: 'LIBRARY_BINDING_SET_MISMATCH' }));
  });

  it('compares the deployed linked runtime against the exact selected address', () => {
    const artifactRuntime = `0x6000${placeholder}6001`;
    const expected = linkBytecode(artifactRuntime, references, { [linkId]: 'sew/math-library' }, { 'sew/math-library': address });
    expect(runtimeMatches(expected, expected, [])).toBe(true);
    expect(runtimeMatches(expected, `0x6000${'cd'.repeat(20)}6001`, [])).toBe(false);
  });

  it('rejects malformed or overlapping compiler link locations', () => {
    expect(() => linkBytecode('0xzz', undefined, undefined, {}))
      .toThrowError(expect.objectContaining({ code: 'INVALID_CREATION_BYTECODE' }));
    expect(() => linkBytecode(`0x__$123$__${'0'.repeat(31)}`, { 'contracts/lib/Math.sol': { Math: [{ start: 0, length: 20 }] } },
      { [linkId]: 'sew/math-library' }, { 'sew/math-library': address }))
      .toThrowError(expect.objectContaining({ code: 'INVALID_LIBRARY_PLACEHOLDER' }));
    expect(() => linkBytecode(`0x${placeholder}`, { 'contracts/lib/Math.sol': { Math: [{ start: 0, length: 19 }] } },
      { [linkId]: 'sew/math-library' }, { 'sew/math-library': address }))
      .toThrowError(expect.objectContaining({ code: 'INVALID_LIBRARY_LINK_REFERENCE' }));
    expect(() => linkBytecode(`0x${placeholder}${placeholder}`, {
      'contracts/lib/Math.sol': { Math: [{ start: 0, length: 20 }, { start: 0, length: 20 }] },
    }, { [linkId]: 'sew/math-library' }, { 'sew/math-library': address }))
      .toThrowError(expect.objectContaining({ code: 'OVERLAPPING_LIBRARY_LINK_REFERENCES' }));
    expect(() => linkBytecode(`0x${'cd'.repeat(20)}`, { 'contracts/lib/Math.sol': { Math: [{ start: 0, length: 20 }] } },
      { [linkId]: 'sew/math-library' }, { 'sew/math-library': address }))
      .toThrowError(expect.objectContaining({ code: 'LIBRARY_LINK_TARGET_MISMATCH' }));
  });
});
