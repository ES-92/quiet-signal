import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { db, encryptAllQuotes, unlockVault, upsertBooks, upsertQuotes } from '../db/database'
import {
  clearPinLock,
  disableEncryptionRecord,
  enableEncryption,
  lockAppNow,
  lockEncryption,
  setPinLock
} from '../services/security'
import { makeBook, makeQuote, resetFactories } from '../test/factories'
import { useBookStore } from './useBookStore'
import { useQuoteStore } from './useQuoteStore'

// PBKDF2 is slow; raise the timeout for this file only.
vi.setConfig({ testTimeout: 30000 })

const PASSWORD = 'ein-langes-passwort'

function storedTexts() {
  return useQuoteStore.getState().quotes.map((quote) => quote.text)
}

function storedTitles() {
  return useBookStore.getState().books.map((book) => book.title)
}

async function loadStores() {
  await useQuoteStore.getState().loadQuotes()
  await useBookStore.getState().loadBooks()
}

async function seed() {
  await upsertBooks([makeBook({ id: 'buch-1', title: 'Stille Wasser' })])
  await upsertQuotes([makeQuote({ text: 'Geheimer Eintrag', bookId: 'buch-1' })])
}

beforeEach(async () => {
  resetFactories()
  await db.delete()
  await db.open()
  useQuoteStore.setState({ quotes: [], loading: true })
  useBookStore.setState({ books: [], loading: true })
})

afterEach(() => {
  vi.restoreAllMocks()
  lockEncryption()
  disableEncryptionRecord()
  clearPinLock()
})

describe('Stores beim Sperren des Tresors', () => {
  it('leert Einträge und Bücher, wenn der Tresor gesperrt wird', async () => {
    // Arrange
    await enableEncryption(PASSWORD)
    await seed()
    await loadStores()
    expect(storedTexts()).toEqual(['Geheimer Eintrag'])
    expect(storedTitles()).toEqual(['Stille Wasser'])

    // Act
    lockEncryption()

    // Assert
    expect(storedTexts()).toEqual([])
    expect(storedTitles()).toEqual([])
  })

  it('leert die Stores auch bei „Jetzt sperren“', async () => {
    // Arrange
    await enableEncryption(PASSWORD)
    await seed()
    await loadStores()

    // Act
    lockAppNow()

    // Assert
    expect(storedTexts()).toEqual([])
    expect(storedTitles()).toEqual([])
  })

  it('zeigt nach dem Sperren wieder den Ladezustand, bis neu geladen wurde', async () => {
    // Arrange
    await enableEncryption(PASSWORD)
    await seed()
    await loadStores()

    // Act
    lockEncryption()

    // Assert
    expect(useQuoteStore.getState().loading).toBe(true)
    expect(useBookStore.getState().loading).toBe(true)
  })

  // The key is handed to WebCrypto before the lock; the decrypted rows arrive after it.
  it('lässt einen Ladevorgang, der beim Sperren schon entschlüsselt, nichts zurückschreiben', async () => {
    // Arrange
    await enableEncryption(PASSWORD)
    await seed()
    const decrypt = crypto.subtle.decrypt.bind(crypto.subtle)
    let locked = false
    vi.spyOn(crypto.subtle, 'decrypt').mockImplementation((...args: Parameters<SubtleCrypto['decrypt']>) => {
      const result = decrypt(...args)
      if (!locked) {
        locked = true
        lockEncryption()
      }
      return result
    })

    // Act
    await Promise.all([useQuoteStore.getState().loadQuotes(), useBookStore.getState().loadBooks()])

    // Assert
    expect(storedTexts()).toEqual([])
    expect(storedTitles()).toEqual([])
  })

  it('hat die Einträge nach dem Entsperren und Neuladen wieder', async () => {
    // Arrange
    await seed()
    await enableEncryption(PASSWORD)
    await encryptAllQuotes()
    await loadStores()
    lockEncryption()

    // Act
    await unlockVault(PASSWORD)
    await loadStores()

    // Assert
    expect(storedTexts()).toEqual(['Geheimer Eintrag'])
    expect(storedTitles()).toEqual(['Stille Wasser'])
    expect(useQuoteStore.getState().loading).toBe(false)
  })

  it('lässt die Stores in Ruhe, wenn sich ohne Tresor nur die PIN ändert', async () => {
    // Arrange
    await seed()
    await loadStores()

    // Act
    await setPinLock('4711')
    lockAppNow()

    // Assert
    expect(storedTexts()).toEqual(['Geheimer Eintrag'])
    expect(storedTitles()).toEqual(['Stille Wasser'])
  })

  it('lässt die Stores in Ruhe, wenn der Tresor aktiviert wird', async () => {
    // Arrange
    await seed()
    await loadStores()

    // Act
    await enableEncryption(PASSWORD)

    // Assert
    expect(storedTexts()).toEqual(['Geheimer Eintrag'])
    expect(storedTitles()).toEqual(['Stille Wasser'])
  })
})
