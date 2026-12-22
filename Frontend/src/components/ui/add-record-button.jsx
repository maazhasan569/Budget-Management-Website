import { Plus } from "lucide-react"
import { createPortal } from "react-dom"

import { Button } from "@/components/ui/button"

export function AddRecordButton({ label, onClick }) {
  return createPortal(
    <Button
      type="button"
      size="icon-lg"
      aria-label={label}
      className="fixed right-4 z-40 size-12 rounded-[14px] border-0 bg-[#8B75E8] text-white shadow-lg transition-all duration-[180ms] ease-in-out hover:-translate-y-px hover:bg-[#8B75E8] hover:brightness-110 hover:shadow-[0_5px_18px_#8B75E833] active:translate-y-0 active:scale-[0.98] active:bg-[#7659D5] focus-visible:border-[#B7A8FF] focus-visible:ring-2 focus-visible:ring-[#B7A8FF] sm:right-6"
      style={{
        bottom: "calc(env(safe-area-inset-bottom, 0px) + 1rem)",
      }}
      onClick={onClick}
    >
      <Plus className="size-5" aria-hidden="true" />
    </Button>,
    document.body,
  )
}
