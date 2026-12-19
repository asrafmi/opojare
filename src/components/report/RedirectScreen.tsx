'use client'

import { useEffect, useRef } from 'react'

/** Layar peralihan ke halaman bayar. Dialog modal supaya halaman di belakangnya ngga bisa disentuh. */
export function RedirectScreen() {
  const ref = useRef<HTMLDialogElement>(null)

  // Cleanup juga jalan saat Next menyembunyikan halaman (Activity), jadi dialog ngga tertinggal terbuka.
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      onCancel={(e) => e.preventDefault()}
      aria-labelledby="redirect-title"
      className="m-0 size-full max-h-none max-w-none flex-col items-center justify-center bg-paper p-6 text-center open:flex"
    >
      <div className="h-1 w-full max-w-80 overflow-hidden rounded-full bg-rule-soft" aria-hidden="true">
        <div className="h-1 w-1/2 animate-loading rounded-full bg-pen motion-reduce:w-full motion-reduce:animate-none" />
      </div>
      <p id="redirect-title" className="mt-6 text-lg font-semibold">
        Kamuu lagi dibawa ke halaman bayarrr.
      </p>
      <p className="mt-1 text-pencil-soft">Sekali bayar ajaa, bukan langganannn.</p>
    </dialog>
  )
}
