import assert from 'node:assert/strict'
import test from 'node:test'
import { diagnose, examples, maxLogLength } from '../core.js'

const cases = [
  ...Object.entries(examples),
  ['unresolved-bundle', "cannot resolve profile bundle 'example'"],
  ['integrity', 'ERR_PNPM_TARBALL_INTEGRITY'],
  ['version-stage', 'ERR_PNPM_NO_MATCHING_VERSION\nlatest: 0.0.0-stage'],
  ['release-age', 'ERR_PNPM_NO_MATURE_MATCHING_VERSION'],
  ['missing-version', 'npm error code ETARGET\nNo matching version found for x@7.1.0'],
  ['registry-network', 'getaddrinfo EAI_AGAIN registry.example.invalid'],
]

for (const [expected, log] of cases) {
  test(`classifies ${expected}`, () => assert.equal(diagnose(log).primary.id, expected))
}

test('reports all matching rules in deterministic order and omits pasted data', () => {
  const result = diagnose('https://private.example\n\x1b[31mERR_PNPM_FETCH_404\x1b[0m\nENOTFOUND')
  assert.equal(result.primary.id, 'registry-404')
  assert.deepEqual(result.related.map(match => match.id), ['registry-network'])
  assert.doesNotMatch(JSON.stringify(result), /private\.example/)
})

test('does not guess a cause from a generic failure or a bare stage version', () => {
  for (const log of ['Install failed', 'latest: 0.0.0-stage', 'x'.repeat(maxLogLength) + ' ETIMEDOUT']) {
    assert.equal(diagnose(log).primary.id, 'unclassified')
  }
  assert.equal(diagnose('  \x1b[0m '), null)
})
