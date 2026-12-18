import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { db, encryptAllQuotes, listQuotes, upsertQuotes } from '../db/database'
import { translations } from '../i18n/translations'
import {
  clearPinLock,
  disableEncryptionRecord,
  enableEncryption,
  isEncryptionUnlocked,
  lockAppNow,
  lockEncryption,
  setPinLock
} from '../services/security'
import { ImportExportPage } from '../pages/ImportExportPage'
import { useQuoteStore } from '../store/useQuoteStore'
import { makeQuote, resetFactories } from '../test/factories'
import { renderWithProviders } from '../test/render'
import { SecurityProvider } from './SecurityProvider'

const en = translations.en
const PIN = '4711'
const PASSWORD = 'ein-langes-passwort'
const CONTENT = 'Geschützter Inhalt'

function renderProvider() {
  return renderWithProviders(
    <SecurityProvider>
      <p>{CONTENT}</p>
    </SecurityProvider>
  )
}

// The PIN field has no label, only the masked placeholder.
function pinField() {
  return screen.getByPlaceholderText('••••')
}

function passwordField() {
  return screen.getByPlaceholderText(en.encryptionPassword)
}

function submit(field: HTMLElement, value: string) {
  fireEvent.change(field, { target: { value } })
  fireEvent.click(screen.getByRole('button', { name: en.unlock }))
}

beforeEach(async () => {
  resetFactories()
  await db.delete()
  await db.open()
})

afterEach(() => {
  lockEncryption()
  disableEncryptionRecord()
})

describe('SecurityProvider', () => {
  describe('ohne Schutz', () => {
    it('zeigt den Inhalt direkt, wenn weder PIN noch Tresor eingerichtet sind', () => {
      // Arrange / Act
      renderProvider()

      // Assert
      expect(screen.getByText(CONTENT)).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: en.unlock })).not.toBeInTheDocument()
    })

    it('sperrt bei „Jetzt sperren“ nicht, wenn keine PIN gesetzt ist', () => {
      // Arrange
      renderProvider()

      // Act
      act(() => lockAppNow())

      // Assert
      expect(screen.getByText(CONTENT)).toBeInTheDocument()
    })
  })

  describe('PIN-Sperre', () => {
    it('zeigt beim Start den Sperrbildschirm und rendert den Inhalt nicht', async () => {
      // Arrange
      await setPinLock(PIN)

      // Act
      renderProvider()

      // Assert
      expect(screen.getByText(en.appLocked)).toBeInTheDocument()
      expect(pinField()).toHaveAttribute('type', 'password')
      expect(screen.queryByText(CONTENT)).not.toBeInTheDocument()
    })

    it('bleibt bei falscher PIN gesperrt und meldet den Fehler', async () => {
      // Arrange
      await setPinLock(PIN)
      renderProvider()

      // Act
      submit(pinField(), '0000')

      // Assert
      expect(await screen.findByText(en.wrongPin)).toBeInTheDocument()
      expect(screen.queryByText(CONTENT)).not.toBeInTheDocument()
    })

    it('bleibt bei leerer PIN gesperrt', async () => {
      // Arrange
      await setPinLock(PIN)
      renderProvider()

      // Act
      fireEvent.click(screen.getByRole('button', { name: en.unlock }))

      // Assert
      expect(await screen.findByText(en.wrongPin)).toBeInTheDocument()
      expect(screen.queryByText(CONTENT)).not.toBeInTheDocument()
    })

    it('gibt den Inhalt mit der richtigen PIN frei', async () => {
      // Arrange
      await setPinLock(PIN)
      renderProvider()

      // Act
      submit(pinField(), PIN)

      // Assert
      expect(await screen.findByText(CONTENT)).toBeInTheDocument()
      expect(screen.queryByText(en.appLocked)).not.toBeInTheDocument()
    })

    it('räumt die Fehlermeldung weg, sobald die richtige PIN folgt', async () => {
      // Arrange
      await setPinLock(PIN)
      renderProvider()
      submit(pinField(), '0000')
      await screen.findByText(en.wrongPin)

      // Act
      submit(pinField(), PIN)

      // Assert
      expect(await screen.findByText(CONTENT)).toBeInTheDocument()
      expect(screen.queryByText(en.wrongPin)).not.toBeInTheDocument()
    })

    it('sperrt eine entsperrte App wieder mit „Jetzt sperren“ und zeigt ein leeres PIN-Feld', async () => {
      // Arrange
      await setPinLock(PIN)
      renderProvider()
      submit(pinField(), PIN)
      await screen.findByText(CONTENT)

      // Act
      act(() => lockAppNow())

      // Assert
      expect(screen.getByText(en.appLocked)).toBeInTheDocument()
      expect(screen.queryByText(CONTENT)).not.toBeInTheDocument()
      expect(pinField()).toHaveValue('')
    })

    it('sperrt nicht sofort, wenn die PIN bei offener App neu gesetzt wird', async () => {
      // Arrange
      renderProvider()

      // Act
      await act(async () => setPinLock(PIN))

      // Assert
      expect(screen.getByText(CONTENT)).toBeInTheDocument()
    })

    it('gibt den Inhalt frei, wenn die PIN-Sperre entfernt wird', async () => {
      // Arrange
      await setPinLock(PIN)
      renderProvider()

      // Act
      act(() => clearPinLock())

      // Assert
      expect(screen.getByText(CONTENT)).toBeInTheDocument()
    })
  })

  describe('Tresor', () => {
    async function lockedVaultWith(text: string) {
      await upsertQuotes([makeQuote({ text })])
      await enableEncryption(PASSWORD)
      await encryptAllQuotes()
      lockEncryption()
    }

    it('zeigt bei gesperrtem Tresor den Tresor-Bildschirm statt des Inhalts', async () => {
      // Arrange
      await lockedVaultWith('Geheimer Eintrag')

      // Act
      renderProvider()

      // Assert
      expect(screen.getByText(en.vaultLocked)).toBeInTheDocument()
      expect(passwordField()).toHaveAttribute('type', 'password')
      expect(screen.queryByText(CONTENT)).not.toBeInTheDocument()
    })

    it('bleibt bei falschem Passwort gesperrt und meldet den Fehler', async () => {
      // Arrange
      await lockedVaultWith('Geheimer Eintrag')
      renderProvider()

      // Act
      submit(passwordField(), 'falsches-passwort')

      // Assert
      expect(await screen.findByText(en.wrongPassword)).toBeInTheDocument()
      expect(screen.queryByText(CONTENT)).not.toBeInTheDocument()
      expect(isEncryptionUnlocked()).toBe(false)
    })

    it('entsperrt mit dem richtigen Passwort und macht die Einträge wieder lesbar', async () => {
      // Arrange
      await lockedVaultWith('Geheimer Eintrag')
      renderProvider()
      expect(await listQuotes()).toEqual([])

      // Act
      submit(passwordField(), PASSWORD)

      // Assert
      expect(await screen.findByText(CONTENT)).toBeInTheDocument()
      expect((await listQuotes()).map((quote) => quote.text)).toEqual(['Geheimer Eintrag'])
    })

    it('zeigt den Tresor-Bildschirm, sobald der Tresor bei offener App gesperrt wird', async () => {
      // Arrange
      await enableEncryption(PASSWORD)
      renderProvider()
      expect(screen.getByText(CONTENT)).toBeInTheDocument()

      // Act
      act(() => lockEncryption())

      // Assert
      expect(screen.getByText(en.vaultLocked)).toBeInTheDocument()
      expect(screen.queryByText(CONTENT)).not.toBeInTheDocument()
    })

    it('sperrt bei „Jetzt sperren“ auch ohne PIN den Tresor', async () => {
      // Arrange
      await enableEncryption(PASSWORD)
      renderProvider()

      // Act
      act(() => lockAppNow())

      // Assert
      expect(screen.getByText(en.vaultLocked)).toBeInTheDocument()
      expect(screen.queryByText(CONTENT)).not.toBeInTheDocument()
      expect(isEncryptionUnlocked()).toBe(false)
    })
  })

  describe('PIN und Tresor zusammen', () => {
    it('fragt erst die PIN und danach das Tresor-Passwort ab', async () => {
      // Arrange
      await upsertQuotes([makeQuote({ text: 'Geheimer Eintrag' })])
      await enableEncryption(PASSWORD)
      await encryptAllQuotes()
      lockEncryption()
      await setPinLock(PIN)
      renderProvider()
      expect(screen.getByText(en.appLocked)).toBeInTheDocument()
      expect(screen.queryByText(en.vaultLocked)).not.toBeInTheDocument()

      // Act
      submit(pinField(), PIN)

      // Assert
      expect(await screen.findByText(en.vaultLocked)).toBeInTheDocument()
      expect(screen.queryByText(CONTENT)).not.toBeInTheDocument()

      // Act
      submit(passwordField(), PASSWORD)

      // Assert
      await waitFor(() => expect(screen.getByText(CONTENT)).toBeInTheDocument())
    })

    it('verlangt nach „Jetzt sperren“ wieder PIN und Tresor-Passwort', async () => {
      // Arrange
      await upsertQuotes([makeQuote({ text: 'Geheimer Eintrag' })])
      await enableEncryption(PASSWORD)
      await encryptAllQuotes()
      await setPinLock(PIN)
      renderProvider()
      submit(pinField(), PIN)
      await screen.findByText(CONTENT)

      // Act
      act(() => lockAppNow())

      // Assert
      expect(screen.getByText(en.appLocked)).toBeInTheDocument()
      expect(isEncryptionUnlocked()).toBe(false)
      expect(await listQuotes()).toEqual([])

      // Act
      submit(pinField(), PIN)

      // Assert
      expect(await screen.findByText(en.vaultLocked)).toBeInTheDocument()
      expect(screen.queryByText(CONTENT)).not.toBeInTheDocument()

      // Act
      submit(passwordField(), PASSWORD)

      // Assert
      expect(await screen.findByText(CONTENT)).toBeInTheDocument()
      expect((await listQuotes()).map((quote) => quote.text)).toEqual(['Geheimer Eintrag'])
    })
  })

  describe('entschlüsselte Daten im Speicher', () => {
    it('räumt die geladenen Einträge beim Sperren weg und lädt sie nach dem Entsperren neu', async () => {
      // Arrange
      await upsertQuotes([makeQuote({ text: 'Geheimer Eintrag' })])
      await enableEncryption(PASSWORD)
      await encryptAllQuotes()
      renderWithProviders(
        <SecurityProvider>
          <ImportExportPage />
        </SecurityProvider>
      )
      await screen.findByText('1 entry is available for export.')

      // Act
      act(() => lockEncryption())

      // Assert
      expect(screen.getByText(en.vaultLocked)).toBeInTheDocument()
      expect(useQuoteStore.getState().quotes).toEqual([])

      // Act
      submit(passwordField(), PASSWORD)

      // Assert
      expect(await screen.findByText('1 entry is available for export.')).toBeInTheDocument()
      expect(useQuoteStore.getState().quotes.map((quote) => quote.text)).toEqual(['Geheimer Eintrag'])
    })
  })
})
