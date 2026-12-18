import { act, fireEvent, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { db, listQuotes } from '../db/database'
import { translations } from '../i18n/translations'
import { useQuoteStore } from '../store/useQuoteStore'
import { renderWithProviders } from '../test/render'
import { ShareTargetPage } from './ShareTargetPage'

const en = translations.en
const originalAddQuote = useQuoteStore.getState().addQuote

beforeEach(async () => {
  await db.delete()
  await db.open()
})

afterEach(() => {
  useQuoteStore.setState({ addQuote: originalAddQuote })
  vi.restoreAllMocks()
})

// Renders the page inside the two routes it can leave to, so a redirect is visible.
function renderWithTargets(route: string) {
  return renderWithProviders(
    <Routes>
      <Route path="/share-target" element={<ShareTargetPage />} />
      <Route path="/today" element={<p>Heute-Seite</p>} />
      <Route path="/inbox" element={<p>Klären-Seite</p>} />
    </Routes>,
    { route }
  )
}

describe('ShareTargetPage', () => {
  it('speichert geteilte Inhalte im Rauschen', async () => {
    // Act
    renderWithProviders(<ShareTargetPage />, { route: '/share-target?text=Hallo' })

    // Assert
    expect(await screen.findByText(en.shareImported)).toBeInTheDocument()
    expect((await listQuotes()).map((quote) => quote.text)).toEqual(['Hallo'])
  })

  it('zeigt bei einem Fehler einen Hinweis mit Wiederholen statt endlos zu laden', async () => {
    // Arrange
    const addQuote = vi.fn().mockRejectedValueOnce(new Error('kaputt')).mockImplementation(originalAddQuote)
    useQuoteStore.setState({ addQuote })

    // Act
    renderWithProviders(<ShareTargetPage />, { route: '/share-target?text=Hallo' })

    // Assert
    expect(await screen.findByRole('alert')).toHaveTextContent(en.shareFailed)
    expect(screen.getByRole('link', { name: en.today })).toHaveAttribute('href', '/today')

    // Act: erneut versuchen
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: en.shareRetry }))
    })

    // Assert
    expect(await screen.findByText(en.shareImported)).toBeInTheDocument()
    expect(addQuote).toHaveBeenCalledTimes(2)
    expect(await listQuotes()).toHaveLength(1)
  })

  it('räumt den Weiterleitungs-Timer beim Verlassen der Seite auf', async () => {
    // Arrange
    const { unmount } = renderWithProviders(<ShareTargetPage />, { route: '/share-target?text=Hallo' })
    expect(await screen.findByText(en.shareImported)).toBeInTheDocument()
    const clearTimeout = vi.spyOn(window, 'clearTimeout')

    // Act
    unmount()

    // Assert
    expect(clearTimeout).toHaveBeenCalled()
  })

  it('fügt Titel, Text und Link zu einem Eintrag zusammen und merkt sich den Link', async () => {
    // Arrange
    const route = `/share-target?title=${encodeURIComponent('Ein Titel')}&text=${encodeURIComponent('Ein Gedanke')}&url=${encodeURIComponent('https://example.org/a?b=1')}`

    // Act
    renderWithProviders(<ShareTargetPage />, { route })

    // Assert
    expect(await screen.findByText(en.shareImported)).toBeInTheDocument()
    const [quote] = await listQuotes()
    expect(quote.text).toBe('Ein Titel\n\nEin Gedanke\n\nhttps://example.org/a?b=1')
    expect(quote.note).toBe('https://example.org/a?b=1')
    expect(quote.source).toBe('Share')
    expect(quote.tags).toEqual(['share'])
    expect(quote.status).toBe('inbox')
    expect(quote.favorite).toBe(false)
  })

  it('setzt ohne Link weder Quelle noch Beschreibung', async () => {
    // Act
    renderWithProviders(<ShareTargetPage />, { route: '/share-target?text=Nur%20Text' })

    // Assert
    expect(await screen.findByText(en.shareImported)).toBeInTheDocument()
    const [quote] = await listQuotes()
    expect(quote.text).toBe('Nur Text')
    expect(quote.source).toBeUndefined()
    expect(quote.note).toBeUndefined()
  })

  it('leitet nach dem Speichern zur Klären-Seite weiter', async () => {
    // Act
    renderWithTargets('/share-target?text=Hallo')

    // Assert
    expect(await screen.findByText('Klären-Seite')).toBeInTheDocument()
    expect(await listQuotes()).toHaveLength(1)
  })

  it('leitet ohne Inhalt direkt nach Heute weiter und speichert nichts', async () => {
    // Act
    renderWithTargets('/share-target')

    // Assert
    expect(await screen.findByText('Heute-Seite')).toBeInTheDocument()
    expect(await listQuotes()).toEqual([])
  })

  it('behandelt einen Inhalt nur aus Leerzeichen wie keinen Inhalt', async () => {
    // Act
    renderWithTargets('/share-target?text=%20%20&title=%20')

    // Assert
    expect(await screen.findByText('Heute-Seite')).toBeInTheDocument()
    expect(await listQuotes()).toEqual([])
  })

  it('speichert einen geteilten Inhalt nur einmal, auch wenn die Seite neu gerendert wird', async () => {
    // Arrange
    const { rerender } = renderWithProviders(<ShareTargetPage />, { route: '/share-target?text=Hallo' })

    // Act
    rerender(<ShareTargetPage />)

    // Assert
    expect(await screen.findByText(en.shareImported)).toBeInTheDocument()
    expect(await listQuotes()).toHaveLength(1)
  })
})
