import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'

const METADATA_KEY = 'medireech.customer.prescription.meta'
const MAX_BYTES = 4 * 1024 * 1024

const PrescriptionDraftContext = createContext(null)

function readMeta() {
  try {
    const raw = sessionStorage.getItem(METADATA_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeMeta(meta) {
  if (!meta) {
    sessionStorage.removeItem(METADATA_KEY)
    return
  }
  sessionStorage.setItem(METADATA_KEY, JSON.stringify(meta))
}

export function PrescriptionDraftProvider({ children }) {
  const fileRef = useRef(null)
  const [meta, setMeta] = useState(() => readMeta())

  const setFile = useCallback((file) => {
    if (!file) {
      fileRef.current = null
      setMeta(null)
      writeMeta(null)
      return { ok: true }
    }

    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
    if (!allowed.includes(file.type)) {
      return { ok: false, message: 'Upload a JPG, PNG, WebP, or PDF prescription.' }
    }
    if (file.size > MAX_BYTES) {
      return { ok: false, message: 'Prescription file must be 4 MB or smaller on the website.' }
    }

    fileRef.current = file
    const nextMeta = {
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
      uploadedAt: new Date().toISOString(),
    }
    setMeta(nextMeta)
    writeMeta(nextMeta)
    return { ok: true }
  }, [])

  const clear = useCallback(() => {
    fileRef.current = null
    setMeta(null)
    writeMeta(null)
  }, [])

  const value = useMemo(
    () => ({
      meta,
      hasDraft: Boolean(meta),
      getFile: () => fileRef.current,
      setFile,
      clear,
    }),
    [meta, setFile, clear],
  )

  return <PrescriptionDraftContext.Provider value={value}>{children}</PrescriptionDraftContext.Provider>
}

export function usePrescriptionDraft() {
  const context = useContext(PrescriptionDraftContext)
  if (!context) {
    throw new Error('usePrescriptionDraft must be used within PrescriptionDraftProvider')
  }
  return context
}