import { beforeEach, describe, expect, it } from 'vitest'
import packageJson from '../../package.json'
import {
  APP_VERSION,
  compareVersions,
  ensureVersionInitialized,
  lastSeenVersion,
  markVersionSeen,
  notesSince,
  releaseNotes,
  shouldShowWhatsNew
} from './release'

const versionKey = 'quiet-signal-last-seen-version'

beforeEach(() => {
  localStorage.clear()
})

describe('notesSince', () => {
  it('liefert ohne gesehene Version keine Hinweise', () => {
    // Arrange / Act
    const notes = notesSince(null)

    // Assert
    expect(notes).toEqual([])
  })

  it('enthält 0.2.0 für eine ältere gesehene Version', () => {
    // Arrange / Act
    const notes = notesSince('0.1.0')

    // Assert
    expect(notes.map((note) => note.version)).toContain('0.2.0')
  })

  it('enthält 0.3.0 für die gesehene Version 0.2.0', () => {
    // Arrange / Act
    const notes = notesSince('0.2.0')

    // Assert
    expect(notes.map((note) => note.version)).toContain('0.3.0')
  })

  it('enthält 0.5.1, 0.5.0 und 0.4.0 für die gesehene Version 0.3.0', () => {
    // Arrange / Act
    const notes = notesSince('0.3.0')

    // Assert
    expect(notes.map((note) => note.version)).toEqual(['0.5.1', '0.5.0', '0.4.0'])
  })

  it('enthält nichts für die aktuelle Version', () => {
    // Arrange / Act
    const notes = notesSince(APP_VERSION)

    // Assert
    expect(notes).toEqual([])
  })

  it('vergleicht Versionen numerisch statt als Text', () => {
    // Arrange
    const seen = '0.10.0'

    // Act
    const notes = notesSince(seen)

    // Assert
    expect(notes.map((note) => note.version)).not.toContain('0.2.0')
  })

  it('liefert nur Hinweise, die in releaseNotes definiert sind', () => {
    // Arrange / Act
    const notes = notesSince('0.0.1')

    // Assert
    expect(notes).toEqual(releaseNotes)
  })
})

describe('releaseNotes', () => {
  it('hat für jede Version höchstens sechs kurze Punkte', () => {
    // Arrange / Act
    const sizes = releaseNotes.map((note) => note.items.length)

    // Assert
    expect(Math.max(...sizes)).toBeLessThanOrEqual(6)
  })

  it('enthält Hinweise für die aktuelle App-Version', () => {
    // Arrange / Act
    const newest = releaseNotes[0].version

    // Assert
    expect(compareVersions(newest, APP_VERSION)).toBeGreaterThanOrEqual(0)
  })
})

describe('APP_VERSION', () => {
  it('entspricht der Version in package.json', () => {
    // Arrange / Act / Assert
    expect(APP_VERSION).toBe(packageJson.version)
  })
})

describe('ensureVersionInitialized / lastSeenVersion', () => {
  it('speichert beim ersten Start die aktuelle Version', () => {
    // Arrange / Act
    ensureVersionInitialized()

    // Assert
    expect(lastSeenVersion()).toBe(APP_VERSION)
  })

  it('überschreibt eine vorhandene Version nicht', () => {
    // Arrange
    localStorage.setItem(versionKey, '0.1.0')

    // Act
    ensureVersionInitialized()

    // Assert
    expect(lastSeenVersion()).toBe('0.1.0')
  })
})

describe('shouldShowWhatsNew', () => {
  it('ist false ohne gespeicherte Version', () => {
    // Arrange / Act / Assert
    expect(shouldShowWhatsNew()).toBe(false)
  })

  it('ist true bei älterer gespeicherter Version', () => {
    // Arrange
    localStorage.setItem(versionKey, '0.1.0')

    // Act / Assert
    expect(shouldShowWhatsNew()).toBe(true)
  })

  it('ist false bei aktueller Version und nach markVersionSeen', () => {
    // Arrange
    localStorage.setItem(versionKey, '0.1.0')

    // Act
    markVersionSeen()

    // Assert
    expect(lastSeenVersion()).toBe(APP_VERSION)
    expect(shouldShowWhatsNew()).toBe(false)
  })

  it('ist false bei neuerer gespeicherter Version', () => {
    // Arrange
    localStorage.setItem(versionKey, '99.0.0')

    // Act / Assert
    expect(shouldShowWhatsNew()).toBe(false)
  })
})
