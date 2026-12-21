import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"

export function AddRecordButton({ label, onClick }) {
  return (
    <Button
      type="button"
      size="icon-lg"
      aria-label={label}
      className="size-10 rounded-[12px] border-0 bg-[#8B75E8] text-white transition-all duration-[180ms] ease-in-out hover:-translate-y-px hover:bg-[#8B75E8] hover:brightness-110 hover:shadow-[0_5px_18px_#8B75E833] active:translate-y-0 active:scale-[0.98] active:bg-[#7659D5] focus-visible:border-[#B7A8FF] focus-visible:ring-2 focus-visible:ring-[#B7A8FF]"
      onClick={onClick}
    >
      <Plus className="size-4" aria-hidden="true" />
    </Button>
  )
}
