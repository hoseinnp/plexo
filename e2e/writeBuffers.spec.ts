import { expect, test } from '@playwright/test'
import {
  LARGE_WRITE_BUFFER_BYTES,
  LARGE_WRITE_BUFFER_CAP_BYTES,
  WRITE_BUFFER_BYTES,
  WriteBufferBudget
} from '../src/main/download/downloadFile'

test.describe('write buffer budget', () => {
  test('each writer gets a whole block until the cap is used up', () => {
    const budget = new WriteBufferBudget(LARGE_WRITE_BUFFER_CAP_BYTES)
    const grants: number[] = []
    for (let n = 0; n < 32; n++) {
      grants.push(budget.reserve(LARGE_WRITE_BUFFER_BYTES, WRITE_BUFFER_BYTES))
    }
    expect(grants.every((bytes) => bytes === LARGE_WRITE_BUFFER_BYTES)).toBe(true)
    expect(budget.reserve(LARGE_WRITE_BUFFER_BYTES, WRITE_BUFFER_BYTES)).toBe(WRITE_BUFFER_BYTES)
  })

  test('a closed writer gives its bytes back', () => {
    const budget = new WriteBufferBudget(LARGE_WRITE_BUFFER_BYTES)
    expect(budget.reserve(LARGE_WRITE_BUFFER_BYTES, WRITE_BUFFER_BYTES)).toBe(
      LARGE_WRITE_BUFFER_BYTES
    )
    budget.release(LARGE_WRITE_BUFFER_BYTES)
    expect(budget.reserve(LARGE_WRITE_BUFFER_BYTES, WRITE_BUFFER_BYTES)).toBe(
      LARGE_WRITE_BUFFER_BYTES
    )
  })

  test('what is left of the cap is given, down to the small buffer', () => {
    const budget = new WriteBufferBudget(LARGE_WRITE_BUFFER_BYTES + WRITE_BUFFER_BYTES)
    expect(budget.reserve(LARGE_WRITE_BUFFER_BYTES, WRITE_BUFFER_BYTES)).toBe(
      LARGE_WRITE_BUFFER_BYTES
    )
    expect(budget.reserve(LARGE_WRITE_BUFFER_BYTES, WRITE_BUFFER_BYTES)).toBe(WRITE_BUFFER_BYTES)
  })
})
