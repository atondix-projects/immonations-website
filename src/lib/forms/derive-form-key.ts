import { sha256 } from '@noble/hashes/sha2.js'
import type { DeriveKeyFunction } from 'altcha-lib'

// Hash in the browser without a WebCrypto round trip for each candidate.
export const deriveFormKey: DeriveKeyFunction = async (parameters, salt, password) => {
  if (parameters.algorithm !== 'SHA-256') throw new Error('Unsupported form challenge')

  let digest = sha256.create().update(salt).update(password).digest()
  for (let round = 1; round < parameters.cost; round++) {
    digest = sha256(digest)
  }

  return { parameters: {}, derivedKey: digest.slice(0, parameters.keyLength ?? 32) }
}
