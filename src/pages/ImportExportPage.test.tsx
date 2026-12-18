import { fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { db, listBooks, listQuotes, upsertBooks, upsertQuotes } from '../db/database'
import { translations } from '../i18n/translations'
import { exportCsv } from '../services/importExport'
import { useBookStore } from '../store/useBookStore'
import { useQuoteStore } from '../store/useQuoteStore'
import { makeBook, makeQuote, readFixture, resetFactories } from '../test/factories'
import { renderWithProviders } from '../test/render'
import { ImportExportPage } from './ImportExportPage'

const en = translations.en
const originalImportQuotes = useQuoteStore.getState().importQuotes

// The three file inputs carry no label; they are told apart by the file types they accept.
function fileInput(container: HTMLElement, accept: string) {
  const input = container.querySelector(`input[type="file"][accept="${accept}"]`)
  if (!input) throw new Error(`No file input accepting ${accept}`)
  return input as HTMLInputElement
}

const BACKUP = '.json,.csv,application/json,text/csv'
const KINDLE = '.txt,text/plain'
const READWISE = '.csv,text/csv'

function choose(input: HTMLInputElement, name: string, content: string) {
  fireEvent.change(input, { target: { files: [new File([content], name)] } })
}

beforeEach(async () => {
  resetFactories()
  await db.delete()
  await db.open()
  useQuoteStore.setState({ quotes: [] })
  useBookStore.setState({ books: [] })
})

afterEach(() => {
  useQuoteStore.setState({ importQuotes: originalImportQuotes })
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('ImportExportPage', () => {
  describe('Backup-Import (JSON / CSV)', () => {
    it('importiert ein JSON-Backup mit Büchern und Einträgen und meldet die Anzahl', async () => {
      // Arrange
      const { container } = renderWithProviders(<ImportExportPage />)

      // Act
      choose(fileInput(container, BACKUP), 'quiet-signal.json', readFixture('backup-current.json'))

      // Assert
      expect(await screen.findByText('Imported 3 entries.')).toBeInTheDocument()
      expect(await listQuotes()).toHaveLength(3)
      expect(await listBooks()).toHaveLength(1)
    })

    it('erkennt JSON auch an einer großgeschriebenen Dateiendung', async () => {
      // Arrange
      const { container } = renderWithProviders(<ImportExportPage />)

      // Act
      choose(fileInput(container, BACKUP), 'BACKUP.JSON', readFixture('backup-current.json'))

      // Assert
      expect(await screen.findByText('Imported 3 entries.')).toBeInTheDocument()
    })

    it('importiert eine CSV-Datei, die der eigene Export geschrieben hat', async () => {
      // Arrange
      const csv = exportCsv([makeQuote({ text: 'Erster Satz', author: 'Ada' }), makeQuote({ text: 'Zweiter Satz' })])
      const { container } = renderWithProviders(<ImportExportPage />)

      // Act
      choose(fileInput(container, BACKUP), 'quiet-signal.csv', csv)

      // Assert
      expect(await screen.findByText('Imported 2 entries.')).toBeInTheDocument()
      expect((await listQuotes()).map((quote) => quote.text).sort()).toEqual(['Erster Satz', 'Zweiter Satz'])
    })

    it('nutzt bei genau einem Eintrag die Einzahl', async () => {
      // Arrange
      const csv = exportCsv([makeQuote({ text: 'Nur einer' })])
      const { container } = renderWithProviders(<ImportExportPage />)

      // Act
      choose(fileInput(container, BACKUP), 'eins.csv', csv)

      // Assert
      expect(await screen.findByText('Imported 1 entry.')).toBeInTheDocument()
    })

    it('meldet einen Fehler bei kaputtem JSON und lässt die Sammlung unberührt', async () => {
      // Arrange
      vi.spyOn(console, 'error').mockImplementation(() => {})
      await upsertQuotes([makeQuote({ text: 'Bleibt da' })])
      const { container } = renderWithProviders(<ImportExportPage />)

      // Act
      choose(fileInput(container, BACKUP), 'kaputt.json', '{ das ist kein json')

      // Assert
      expect(await screen.findByText(en.importFailed)).toBeInTheDocument()
      expect((await listQuotes()).map((quote) => quote.text)).toEqual(['Bleibt da'])
    })

    it('meldet einen Fehler, wenn das Speichern scheitert', async () => {
      // Arrange
      vi.spyOn(console, 'error').mockImplementation(() => {})
      useQuoteStore.setState({ importQuotes: vi.fn().mockRejectedValue(new Error('disk full')) })
      const { container } = renderWithProviders(<ImportExportPage />)

      // Act
      choose(fileInput(container, BACKUP), 'quiet-signal.json', readFixture('backup-current.json'))

      // Assert
      expect(await screen.findByText(en.importFailed)).toBeInTheDocument()
    })

    it('entschärft ein präpariertes Backup beim Import', async () => {
      // Arrange
      const { container } = renderWithProviders(<ImportExportPage />)

      // Act
      choose(fileInput(container, BACKUP), 'boese.json', readFixture('backup-malicious.json'))

      // Assert
      await screen.findByText(/^Imported \d+ entr/)
      const quotes = await listQuotes()
      expect(quotes.length).toBeGreaterThan(0)
      for (const quote of quotes) {
        expect(quote.id).not.toContain('/')
        expect(quote.imageDataUrl ?? '').not.toMatch(/^data:(text\/html|image\/svg)/)
        expect(quote.audioDataUrl ?? '').not.toMatch(/^javascript:/)
      }
    })

    it('tut nichts, wenn die Dateiauswahl abgebrochen wird', async () => {
      // Arrange
      const { container } = renderWithProviders(<ImportExportPage />)

      // Act
      fireEvent.change(fileInput(container, BACKUP), { target: { files: [] } })

      // Assert
      await waitFor(() => expect(screen.getByText('0 entries are available for export.')).toBeInTheDocument())
      expect(screen.queryByText(en.importFailed)).not.toBeInTheDocument()
      expect(screen.queryByText(/^Imported/)).not.toBeInTheDocument()
    })
  })

  describe('Kindle-Import', () => {
    it('importiert My Clippings.txt und meldet Einträge, Bücher und übersprungene Duplikate', async () => {
      // Arrange
      const { container } = renderWithProviders(<ImportExportPage />)

      // Act
      choose(fileInput(container, KINDLE), 'My Clippings.txt', readFixture('kindle-en.txt'))

      // Assert
      expect(await screen.findByText('Imported 3 entries from 2 books. Skipped 2 duplicates.')).toBeInTheDocument()
      expect(await listBooks()).toHaveLength(2)
      expect(await listQuotes()).toHaveLength(3)
    })

    it('meldet beim zweiten Import derselben Datei, dass nichts Neues dabei ist, und legt nichts doppelt an', async () => {
      // Arrange
      const { container } = renderWithProviders(<ImportExportPage />)
      choose(fileInput(container, KINDLE), 'My Clippings.txt', readFixture('kindle-en.txt'))
      await screen.findByText(/^Imported/)
      const before = (await listQuotes()).length

      // Act
      choose(fileInput(container, KINDLE), 'My Clippings.txt', readFixture('kindle-en.txt'))

      // Assert
      expect(await screen.findByText(en.kindleNothing)).toBeInTheDocument()
      expect(await listQuotes()).toHaveLength(before)
      expect(await listBooks()).toHaveLength(2)
    })

    it('meldet bei einer Datei ohne Markierungen, dass nichts gefunden wurde', async () => {
      // Arrange
      const { container } = renderWithProviders(<ImportExportPage />)

      // Act
      choose(fileInput(container, KINDLE), 'leer.txt', 'Das ist keine Clippings-Datei.')

      // Assert
      expect(await screen.findByText(en.kindleNothing)).toBeInTheDocument()
      expect(await listQuotes()).toEqual([])
    })

    it('meldet einen Fehler, wenn das Speichern scheitert', async () => {
      // Arrange
      vi.spyOn(console, 'error').mockImplementation(() => {})
      useQuoteStore.setState({ importQuotes: vi.fn().mockRejectedValue(new Error('disk full')) })
      const { container } = renderWithProviders(<ImportExportPage />)

      // Act
      choose(fileInput(container, KINDLE), 'My Clippings.txt', readFixture('kindle-en.txt'))

      // Assert
      expect(await screen.findByText(en.kindleFailed)).toBeInTheDocument()
    })
  })

  describe('Readwise-Import', () => {
    it('importiert einen Readwise-CSV-Export und meldet Einträge und Bücher', async () => {
      // Arrange
      const { container } = renderWithProviders(<ImportExportPage />)

      // Act
      choose(fileInput(container, READWISE), 'readwise.csv', readFixture('readwise-standard.csv'))

      // Assert
      expect(
        await screen.findByText('Imported 3 entries from 2 books. Skipped 2 rows or duplicates.')
      ).toBeInTheDocument()
      expect(await listBooks()).toHaveLength(2)
      expect(await listQuotes()).toHaveLength(3)
    })

    it('erkennt Markierungen wieder, die schon über Kindle importiert wurden, und legt keine Bücher doppelt an', async () => {
      // Arrange
      const { container } = renderWithProviders(<ImportExportPage />)
      choose(fileInput(container, KINDLE), 'My Clippings.txt', readFixture('kindle-en.txt'))
      await screen.findByText('Imported 3 entries from 2 books. Skipped 2 duplicates.')
      const booksBefore = (await listBooks()).map((book) => book.title)

      // Act
      choose(fileInput(container, READWISE), 'readwise.csv', readFixture('readwise-standard.csv'))

      // Assert
      expect(
        await screen.findByText('Imported 2 entries from 2 books. Skipped 3 rows or duplicates.')
      ).toBeInTheDocument()
      expect(await listQuotes()).toHaveLength(5)
      const booksAfter = (await listBooks()).map((book) => book.title)
      expect(booksAfter.sort()).toEqual(booksBefore.sort())
    })

    it('meldet beim zweiten Import derselben Datei, dass nichts Neues dabei ist', async () => {
      // Arrange
      const { container } = renderWithProviders(<ImportExportPage />)
      choose(fileInput(container, READWISE), 'readwise.csv', readFixture('readwise-standard.csv'))
      await screen.findByText(/^Imported/)
      const before = (await listQuotes()).length

      // Act
      choose(fileInput(container, READWISE), 'readwise.csv', readFixture('readwise-standard.csv'))

      // Assert
      expect(await screen.findByText(en.readwiseNothing)).toBeInTheDocument()
      expect(await listQuotes()).toHaveLength(before)
    })

    it('meldet einen Fehler, wenn das Speichern scheitert', async () => {
      // Arrange
      vi.spyOn(console, 'error').mockImplementation(() => {})
      useQuoteStore.setState({ importQuotes: vi.fn().mockRejectedValue(new Error('disk full')) })
      const { container } = renderWithProviders(<ImportExportPage />)

      // Act
      choose(fileInput(container, READWISE), 'readwise.csv', readFixture('readwise-standard.csv'))

      // Assert
      expect(await screen.findByText(en.readwiseFailed)).toBeInTheDocument()
    })
  })

  describe('Export', () => {
    interface Download {
      filename: string
      blob: Blob
    }

    // jsdom has no object URLs and would try to navigate on link.click(); capture what would be downloaded.
    function captureDownloads() {
      const blobs: Blob[] = []
      const downloads: Download[] = []
      vi.stubGlobal('URL', {
        ...URL,
        createObjectURL: (blob: Blob) => {
          blobs.push(blob)
          return `blob:test-${blobs.length - 1}`
        },
        revokeObjectURL: () => {}
      })
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
        const index = Number(this.href.split('test-')[1])
        downloads.push({ filename: this.download, blob: blobs[index] })
      })
      return downloads
    }

    async function renderWithLibrary() {
      await upsertBooks([makeBook({ id: 'buch-1', title: 'Stille Wasser' })])
      await upsertQuotes([
        makeQuote({ text: 'Erster Satz', author: 'Ada', bookId: 'buch-1' }),
        makeQuote({ text: 'Zweiter Satz' })
      ])
      renderWithProviders(<ImportExportPage />)
      await screen.findByText('2 entries are available for export.')
    }

    it('zeigt, wie viele Einträge exportiert werden können', async () => {
      // Arrange / Act
      await renderWithLibrary()

      // Assert
      expect(screen.getByText('2 entries are available for export.')).toBeInTheDocument()
    })

    it('lädt ein JSON-Backup herunter, das Einträge und Bücher enthält', async () => {
      // Arrange
      const downloads = captureDownloads()
      await renderWithLibrary()

      // Act
      fireEvent.click(screen.getByRole('button', { name: 'JSON' }))

      // Assert
      expect(downloads).toHaveLength(1)
      expect(downloads[0].filename).toBe('quiet-signal.json')
      expect(downloads[0].blob.type).toBe('application/json')
      const backup = JSON.parse(await downloads[0].blob.text())
      expect(backup.app).toBe('Quiet Signal')
      expect(backup.version).toBe(1)
      expect(backup.quotes.map((quote: { text: string }) => quote.text).sort()).toEqual(['Erster Satz', 'Zweiter Satz'])
      expect(backup.books.map((book: { title: string }) => book.title)).toEqual(['Stille Wasser'])
    })

    it('lädt eine CSV-Datei mit allen Einträgen herunter', async () => {
      // Arrange
      const downloads = captureDownloads()
      await renderWithLibrary()

      // Act
      fireEvent.click(screen.getByRole('button', { name: 'CSV' }))

      // Assert
      expect(downloads[0].filename).toBe('quiet-signal.csv')
      expect(downloads[0].blob.type).toBe('text/csv')
      const csv = await downloads[0].blob.text()
      expect(csv).toContain('Erster Satz')
      expect(csv).toContain('Zweiter Satz')
    })

    it('lädt eine Markdown-Datei mit allen Einträgen herunter', async () => {
      // Arrange
      const downloads = captureDownloads()
      await renderWithLibrary()

      // Act
      fireEvent.click(screen.getByRole('button', { name: 'Markdown' }))

      // Assert
      expect(downloads[0].filename).toBe('quiet-signal.md')
      expect(downloads[0].blob.type).toBe('text/markdown')
      const markdown = await downloads[0].blob.text()
      expect(markdown).toContain('Erster Satz')
      expect(markdown).toContain('Zweiter Satz')
    })

    it('führt das eigene JSON-Backup verlustfrei wieder ein', async () => {
      // Arrange
      const downloads = captureDownloads()
      await renderWithLibrary()
      fireEvent.click(screen.getByRole('button', { name: 'JSON' }))
      const backup = await downloads[0].blob.text()
      const before = await listQuotes()
      await db.delete()
      await db.open()
      const { container } = renderWithProviders(<ImportExportPage />)

      // Act
      choose(fileInput(container, BACKUP), 'quiet-signal.json', backup)

      // Assert
      await waitFor(() => expect(screen.getAllByText('Imported 2 entries.').length).toBeGreaterThan(0))
      const after = await listQuotes()
      const byId = (a: { id: string }, b: { id: string }) => a.id.localeCompare(b.id)
      expect(after.sort(byId)).toEqual(before.sort(byId))
      expect((await listBooks()).map((book) => book.title)).toEqual(['Stille Wasser'])
    })
  })
})
