const STATUS_COLOR_CLASSES = {
  "in progress": "status-badge-progress",
  completed: "status-badge-completed",
  complete: "status-badge-completed",
  achieved: "status-badge-completed",
  overdue: "status-badge-overdue",
  "past due": "status-badge-overdue",
  "needs funds": "status-badge-overdue",
  "no funds": "status-badge-overdue",
  "insufficient funds": "status-badge-overdue",
  "not achieved": "status-badge-overdue",
  "un achieved": "status-badge-overdue",
  pending: "status-badge-pending",
  flagged: "status-badge-pending",
  paused: "status-badge-hold",
  "on hold": "status-badge-hold",
  cancelled: "status-badge-hold",
  canceled: "status-badge-hold",
  archived: "status-badge-hold",
  abondened: "status-badge-hold",
  deleted: "status-badge-deleted",
  delete: "status-badge-deleted",
}

export function getStatusColorClass(status) {
  const normalized = String(status ?? "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .toLowerCase()

  return STATUS_COLOR_CLASSES[normalized] ?? ""
}
