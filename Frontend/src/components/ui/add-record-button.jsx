import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"

export function AddRecordButton({ label, onClick }) {
  return (
    <Button
      type="button"
      size="icon-lg"
      aria-label={label}
      title={label}
      className="size-10 rounded-xl border border-[#B7A8FF]/15 bg-gradient-to-r from-[#8F7BE8] to-[#9B87F5] text-[#F3F1F8] shadow-sm transition-all hover:from-[#9B87F5] hover:to-[#B7A8FF] hover:shadow-md focus-visible:ring-[#9B87F5]/50"
      onClick={onClick}
    >
      <Plus className="size-4" aria-hidden="true" />
    </Button>
  )
}
