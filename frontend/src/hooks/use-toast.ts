import { useState } from "react"

export function useToast() {
  const [toasts, setToasts] = useState<any[]>([])

  const toast = ({ title, description, variant }: any) => {
    setToasts((prev) => [...prev, { title, description, variant, id: Date.now() }])
  }

  return { toast, toasts }
}
