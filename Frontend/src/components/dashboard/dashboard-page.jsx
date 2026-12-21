import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  CalendarClock,
  CircleDollarSign,
  Flag,
  Goal,
  Loader2,
  Plus,
  ShieldCheck,
  Wallet,
} from "lucide-react"

import {
  addToNetBudget,
  addToNetIncome,
  getCachedDashboardData,
  getDashboardData,
} from "@/api/dashboard/dashboard"
import { getFriendlyErrorMessage } from "@/api/errors"
import { CategoryPieChart } from "@/components/charts/category-pie-chart"
import { SpendingTrendChart } from "@/components/charts/spending-trend-chart"
import { EmptyDataState } from "@/components/dashboard/empty-data-state"
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { formatCurrency, getSelectedCurrency } from "@/lib/currency"
import { getStatusColorClass } from "@/lib/status-colors"

function formatNumber(value) {
  return Number(value ?? 0).toLocaleString(undefined, {
    maximumFractionDigits: 0,
  })
}

function getGoalLoanPath(type, id) {
  const basePath = type === "goal" ? "/goals" : "/loans"
  return id ? `${basePath}/${encodeURIComponent(id)}` : basePath
}

function formatFlagStatus(status) {
  const normalized = String(status ?? "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .toLowerCase()

  if (normalized === "un achieved") return "Not achieved"
  if (normalized === "no funds") return "Insufficient funds"
  if (normalized === "overdue") return "Overdue"
  if (!normalized) return "Flagged"

  return normalized.replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function formatTrendLabel(label, granularity) {
  if (granularity === "day") {
    const date = new Date(`${label}T00:00:00`)
    return Number.isNaN(date.getTime())
      ? label
      : date.toLocaleDateString(undefined, { month: "short", day: "numeric" })
  }
  if (granularity === "month") {
    const date = new Date(`${label}-01T00:00:00`)
    return Number.isNaN(date.getTime())
      ? label
      : date.toLocaleDateString(undefined, { month: "short", year: "2-digit" })
  }
  if (granularity === "year") return label
  return label.replace("-W", " · W")
}

function spendingChange(data) {
  if (data.length < 2) return null
  const previous = Number(data[data.length - 2].amount)
  const latest = Number(data[data.length - 1].amount)
  if (!Number.isFinite(previous) || !Number.isFinite(latest) || previous === 0) return null
  return Math.round(((latest - previous) / previous) * 100)
}

function periodName(granularity) {
  return ({ day: "day", week: "week", month: "month", year: "year" })[granularity] ?? "period"
}

function SectionError({ message, onRetry }) {
  return (
    <div className="flex min-h-[170px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-destructive/30 bg-destructive/5 p-6 text-center">
      <AlertTriangle className="size-5 text-destructive" aria-hidden="true" />
      <p className="max-w-sm text-sm text-muted-foreground">{message}</p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}

function HealthScoreCard({ score, hasError }) {
  const roundedScore = Math.round(score)
  const scoreColor =
    roundedScore >= 80 ? "#22C55E"
      : roundedScore >= 60 ? "#84CC16"
        : roundedScore >= 40 ? "#F59E0B"
          : roundedScore >= 20 ? "#F97316"
            : "#EF4444"
  const ringRadius = 53
  const ringCircumference = 2 * Math.PI * ringRadius
  const ringProgress = Math.max(0, Math.min(100, roundedScore)) / 100

  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="flex items-center justify-between gap-3">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Financial health
        </CardTitle>
        <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <ShieldCheck className="size-5" aria-hidden="true" />
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 items-center justify-center">
        {hasError ? (
          <div className="text-3xl font-semibold text-muted-foreground">—</div>
        ) : (
          <div
            className="relative grid size-28 shrink-0 place-items-center sm:size-32"
            role="img"
            aria-label={`Financial health score ${roundedScore} percent`}
          >
            <svg
              className="absolute inset-0 size-full -rotate-90"
              viewBox="0 0 128 128"
              aria-hidden="true"
            >
              <circle
                cx="64"
                cy="64"
                r={ringRadius}
                fill="none"
                stroke="var(--muted)"
                strokeWidth="10"
              />
              <circle
                cx="64"
                cy="64"
                r={ringRadius}
                fill="none"
                stroke={scoreColor}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringCircumference * (1 - ringProgress)}
              />
            </svg>
            <div className="relative grid size-20 place-items-center rounded-full bg-card text-2xl font-semibold tabular-nums sm:size-24 sm:text-3xl">
              {roundedScore}%
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function AddAmountButton({ onClick }) {
  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={onClick}
      aria-label="Add amount"
      title="Add amount"
    >
      <Plus aria-hidden="true" />
    </Button>
  )
}

function BudgetCard({ budget, currency, hasError, onRetry, onAdd }) {
  return (
    <Card className="h-full">
      <CardHeader className="flex items-center justify-between gap-3">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Budget left
        </CardTitle>
        <div className="flex items-center gap-2">
          {!hasError && budget != null && <AddAmountButton onClick={onAdd} />}
          <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <Wallet className="size-5" aria-hidden="true" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 items-start justify-start">
        {hasError ? (
          <div className="w-full">
            <SectionError message="Couldn’t load your monthly budget. Please try again." onRetry={onRetry} />
          </div>
        ) : budget == null ? (
          <EmptyDataState
            icon={CircleDollarSign}
            title="No budget details yet"
          />
        ) : (
          <p className="text-left font-display text-2xl font-semibold tabular-nums sm:text-3xl">
            {formatCurrency(budget, currency)}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

function FinancialMetricCard({ title, value, icon: Icon, currency, hasError, onRetry, onAdd }) {
  return (
    <Card className="h-full">
      <CardHeader className="flex items-center justify-between gap-3">
        <CardTitle className="min-w-0 text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className="flex shrink-0 items-center gap-2">
          {!hasError && value != null && onAdd && <AddAmountButton onClick={onAdd} />}
          <div className="grid size-12 place-items-center rounded-xl bg-primary/10 text-primary">
            <Icon className="size-5" aria-hidden="true" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 items-start justify-start">
        {hasError ? (
          <div className="w-full">
            <SectionError message={`Couldn’t load your ${title.toLowerCase()}. Please try again.`} onRetry={onRetry} />
          </div>
        ) : value == null ? (
          <p className="text-left text-sm text-muted-foreground">
            No {title.toLowerCase()} details available.
          </p>
        ) : (
          <p className="break-words text-left font-display text-2xl font-semibold tabular-nums sm:text-3xl">
            {formatCurrency(value, currency)}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

function ProgressList({ items, type }) {
  const isGoal = type === "goal"
  const icon = isGoal ? Goal : BriefcaseBusiness
  const Icon = icon
  const actionTo = isGoal ? "/goals" : "/loans"
  const title = isGoal ? "No goals yet" : "No loans yet"
  const description = isGoal
    ? "Add a savings goal to see your progress here."
    : "Add a loan to keep its payoff progress in view."

  if (!items.length) {
    return (
      <EmptyDataState
        icon={Icon}
        title={title}
        description={description}
        actionLabel={isGoal ? "Add a goal" : "Add a loan"}
        actionTo={actionTo}
      />
    )
  }

  return (
    <div className="space-y-5">
      {items.slice(0, 4).map((item) => {
        const name = isGoal ? item.goalName : item.loanName
        const target = Number(isGoal ? item.targetAmount : item.loanTargetAmt)
        const current = Number(item.currentAmt)
        const rawProgress = Number(isGoal ? item.progressPercentage : item.progressPercent)
        const progress = Number.isFinite(rawProgress) ? Math.max(0, Math.min(rawProgress, 100)) : 0
        return (
          <div key={item._id} className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <span className="shrink-0 text-xl font-semibold tabular-nums sm:text-2xl">
                {Math.round(progress)}<span className="text-sm font-medium text-muted-foreground">%</span>
              </span>
              <div className="flex min-w-0 items-center gap-2">
                <Link
                  className="truncate text-right font-medium hover:text-primary hover:underline"
                  to={getGoalLoanPath(type, item._id)}
                  aria-label={`View ${name || (isGoal ? "savings goal" : "loan")}`}
                >
                  {name || (isGoal ? "Savings goal" : "Loan")}
                </Link>
                <span className="size-2 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              </div>
            </div>
            <Progress
              value={progress}
              aria-label={`${name || (isGoal ? "Goal" : "Loan")} progress`}
              className="[&_[data-slot=progress-track]]:h-2.5 [&_[data-slot=progress-track]]:rounded-full [&_[data-slot=progress-indicator]]:rounded-full"
            />
            <p className="text-xs text-muted-foreground">
              {formatNumber(current)} of {formatNumber(target)}
            </p>
          </div>
        )
      })}
    </div>
  )
}

function AlertsCard({ alerts, flagged, alertsError, flaggedError, onRetry }) {
  const flaggedItems = [
    ...(flagged?.flaggedGoals ?? []).map((item) => ({ ...item, type: "goal" })),
    ...(flagged?.flaggedLoans ?? []).map((item) => ({ ...item, type: "loan" })),
  ]
  const hasUpcoming = alerts.length > 0 || alertsError
  const hasFlaggedItems = flaggedItems.length > 0 || flaggedError

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="size-4 text-primary" aria-hidden="true" /> Alerts &amp; follow-ups
        </CardTitle>
        <CardDescription>Upcoming contributions and items that may need attention</CardDescription>
      </CardHeader>
      <CardContent className={`grid gap-5 ${hasUpcoming && hasFlaggedItems ? "lg:grid-cols-2" : ""}`}>
        {hasUpcoming && (
          <section aria-label="Upcoming due dates">
            <h3 className="mb-3 text-sm font-semibold">Coming up</h3>
            {alertsError ? (
              <SectionError message="Couldn’t load due-date alerts. Please try again." onRetry={onRetry} />
            ) : (
              <div className="space-y-2">
                {alerts.map((alert, index) => {
                  const item = alert.item ?? alert
                  const days = Number(alert.daysUntilDue)
                  const overdue = days < 0
                  const isGoal = alert.type === "goal"
                  const itemType = isGoal ? "Goal" : "Loan"
                  const itemName = isGoal ? item.goalName : item.loanName
                  const itemLabel = itemName || (isGoal ? "Goal contribution" : "Loan payment")
                  return (
                    <div key={item._id ?? `${alert.type}-${index}`} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3">
                      <div className="flex min-w-0 items-center gap-3">
                        {overdue ? (
                          <AlertTriangle className="size-4 shrink-0 text-destructive" aria-hidden="true" />
                        ) : (
                          <CalendarClock className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                        )}
                        <div className="min-w-0">
                          <Link
                            className="block truncate text-sm font-medium hover:text-primary hover:underline"
                            to={getGoalLoanPath(alert.type, item._id)}
                            aria-label={`View ${itemType.toLowerCase()} ${itemLabel}`}
                          >
                            {itemLabel}
                          </Link>
                          <p className="text-xs text-muted-foreground">{itemType}</p>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className={getStatusColorClass(overdue ? "Overdue" : days <= 3 ? "Pending" : "In Progress")}
                      >
                        {overdue ? `Overdue ${Math.abs(days)}d` : `Due in ${days}d`}
                      </Badge>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        )}

        {hasFlaggedItems && (
          <section aria-label="Flagged items">
            <h3 className="mb-3 text-sm font-semibold">Needs attention</h3>
            {flaggedError ? (
              <SectionError message="Couldn’t load flagged items. Please try again." onRetry={onRetry} />
            ) : (
              <div className="space-y-2">
                {flaggedItems.map((item) => {
                  const isGoal = item.type === "goal"
                  const itemType = isGoal ? "Goal" : "Loan"
                  const itemName = isGoal ? item.goalName : item.loanName
                  const itemLabel = itemName || (isGoal ? "Savings goal" : "Loan")
                  return (
                    <div key={item._id} className="flex items-center justify-between gap-3 rounded-xl border border-warning/30 bg-warning/5 p-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <Flag className="size-4 shrink-0 text-warning" aria-hidden="true" />
                        <div className="min-w-0">
                          <Link
                            className="block truncate text-sm font-medium hover:text-primary hover:underline"
                            to={getGoalLoanPath(item.type, item._id)}
                            aria-label={`View ${itemType.toLowerCase()} ${itemLabel}`}
                          >
                            {itemLabel}
                          </Link>
                          <p className="text-xs text-muted-foreground">{itemType} · Flagged</p>
                        </div>
                      </div>
                      <Badge variant="outline" className={`shrink-0 ${getStatusColorClass(formatFlagStatus(item.status))}`}>
                        {formatFlagStatus(item.status)}
                      </Badge>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        )}
      </CardContent>
    </Card>
  )
}

function ChartEmptyCard({ title, description, icon: Icon, actionLabel, actionTo }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <EmptyDataState
          icon={Icon}
          title={description.title}
          description={description.body}
          actionLabel={actionLabel}
          actionTo={actionTo}
        />
      </CardContent>
    </Card>
  )
}

export function DashboardPage() {
  const currency = getSelectedCurrency()
  const [dashboard, setDashboard] = useState(getCachedDashboardData)
  const [loadFailed, setLoadFailed] = useState(false)
  const [refreshFailed, setRefreshFailed] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [amountTarget, setAmountTarget] = useState(null)
  const [amount, setAmount] = useState("")
  const [amountError, setAmountError] = useState("")
  const [savingAmount, setSavingAmount] = useState(false)

  const retry = () => {
    setLoadFailed(false)
    setRefreshFailed(false)
    setReloadKey((key) => key + 1)
  }

  function openAmountDialog(target) {
    setAmountTarget(target)
    setAmount("")
    setAmountError("")
  }

  async function submitAmount(event) {
    event.preventDefault()
    if (savingAmount) return

    const numericAmount = Number(amount)
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setAmountError("Enter an amount greater than zero.")
      return
    }

    setSavingAmount(true)
    setAmountError("")
    try {
      if (amountTarget === "income") {
        await addToNetIncome(numericAmount)
      } else if (amountTarget === "budget") {
        await addToNetBudget(numericAmount)
      } else {
        return
      }

      setAmountTarget(null)
      setReloadKey((key) => key + 1)
    } catch (error) {
      setAmountError(getFriendlyErrorMessage(error, "Couldn’t add the amount. Please try again."))
      setReloadKey((key) => key + 1)
    } finally {
      setSavingAmount(false)
    }
  }

  useEffect(() => {
    let active = true
    getDashboardData({ forceRefresh: reloadKey > 0 }).then((data) => {
      if (active) {
        setDashboard(data)
        setLoadFailed(false)
        setRefreshFailed(false)
      }
    }).catch(() => {
      if (active) {
        if (getCachedDashboardData()) setRefreshFailed(true)
        else setLoadFailed(true)
      }
    })
    return () => {
      active = false
    }
  }, [reloadKey])

  if (!dashboard) {
    if (loadFailed) {
      return (
        <div className="mx-auto max-w-7xl">
          <SectionError message="We couldn’t load your dashboard. Please try again." onRetry={retry} />
        </div>
      )
    }
    return <DashboardSkeleton />
  }

  const trendData = dashboard.spending.data.map(({ label, amount }) => ({
    date: formatTrendLabel(label, dashboard.spending.granularity),
    spent: Number(amount),
  }))
  const categoryData = Object.entries(dashboard.categoryPercentages).map(([category, amount]) => ({
    category,
    amount: Number(amount),
  }))
  const categoryShare = categoryData.reduce((total, item) => total + item.amount, 0)
  const change = spendingChange(dashboard.spending.data)
  const hasDashboardAlerts =
    dashboard.alerts.length > 0 ||
    dashboard.flagged.flaggedGoals.length > 0 ||
    dashboard.flagged.flaggedLoans.length > 0

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <header>
        <h1 className="sr-only">Overview</h1>
      </header>

      {refreshFailed && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm">
          <span className="text-muted-foreground">We couldn’t refresh your dashboard. Showing the last loaded information.</span>
          <Button variant="outline" size="sm" onClick={retry}>Try again</Button>
        </div>
      )}

      <div className="grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <HealthScoreCard
          score={dashboard.score}
          hasError={dashboard.errors.score}
        />
        <FinancialMetricCard
          title="Net income"
          value={dashboard.netIncome}
          icon={ArrowUpRight}
          currency={currency}
          hasError={dashboard.errors.incomeAndBalance}
          onRetry={retry}
          onAdd={() => openAmountDialog("income")}
        />
        <FinancialMetricCard
          title="Bank balance"
          value={dashboard.bankBalance}
          icon={Wallet}
          currency={currency}
          hasError={dashboard.errors.incomeAndBalance}
          onRetry={retry}
        />
        <BudgetCard
          budget={dashboard.budget}
          currency={currency}
          hasError={dashboard.errors.budget}
          onRetry={retry}
          onAdd={() => openAmountDialog("budget")}
        />
      </div>

      <div>
        {dashboard.errors.trends ? (
          <Card>
            <CardHeader><CardTitle>Spending trend</CardTitle></CardHeader>
            <CardContent><SectionError message="Couldn’t load your spending trend. Please try again." onRetry={retry} /></CardContent>
          </Card>
        ) : trendData.length ? (
          <SpendingTrendChart
            data={trendData}
            trendPercent={change}
            periodLabel={periodName(dashboard.spending.granularity)}
            currency={currency}
          />
        ) : (
          <ChartEmptyCard
            title="Spending trend"
            description={{ title: "No spending to chart yet", body: "Your expense history will build a trend here." }}
            icon={ArrowUpRight}
            actionLabel="Add an expense"
            actionTo="/expenses"
          />
        )}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <div className="lg:col-start-1 lg:row-start-1">
          {dashboard.errors.categories ? (
            <Card>
              <CardHeader><CardTitle>Spending by category</CardTitle></CardHeader>
              <CardContent><SectionError message="Couldn’t load spending categories. Please try again." onRetry={retry} /></CardContent>
            </Card>
          ) : categoryData.length ? (
            <CategoryPieChart
              data={categoryData}
              title="Spending by category"
              description="Share of your recorded expenses"
              centerValue={`${categoryShare.toLocaleString(undefined, { maximumFractionDigits: 2 })}%`}
              centerCaption="of expenses"
              valueFormatter={(value) =>
                `${Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 })}%`
              }
              compact
            />
          ) : (
            <ChartEmptyCard
              title="Spending by category"
              description={{ title: "No categories to show", body: "Add expenses to see how they’re split by category." }}
              icon={ArrowDownRight}
              actionLabel="Add an expense"
              actionTo="/expenses"
            />
          )}
        </div>

        <Card className="lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:self-stretch xl:col-span-2">
          <CardHeader>
            <CardTitle>Goals</CardTitle>
            <CardDescription>Progress toward the things you’re saving for</CardDescription>
          </CardHeader>
          <CardContent>
            {dashboard.errors.goals ? (
              <SectionError message="Couldn’t load goal progress. Please try again." onRetry={retry} />
            ) : (
              <ProgressList items={dashboard.goals} type="goal" />
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-start-1 lg:row-start-2">
          <CardHeader>
            <CardTitle>Loans</CardTitle>
            <CardDescription>Keep your repayment progress in view</CardDescription>
          </CardHeader>
          <CardContent>
            {dashboard.errors.loans ? (
              <SectionError message="Couldn’t load loan progress. Please try again." onRetry={retry} />
            ) : (
              <ProgressList items={dashboard.loans} type="loan" />
            )}
          </CardContent>
        </Card>

        {hasDashboardAlerts && (
          <div className="lg:col-span-2 xl:col-span-3">
            <AlertsCard
              alerts={dashboard.alerts}
              flagged={dashboard.flagged}
              alertsError={dashboard.errors.alerts}
              flaggedError={dashboard.errors.flagged}
              onRetry={retry}
            />
          </div>
        )}
      </div>

      <Dialog
        open={amountTarget != null}
        onOpenChange={(open) => {
          if (!open && !savingAmount) setAmountTarget(null)
        }}
      >
        <DialogContent>
          <form onSubmit={submitAmount} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>
                Add to {amountTarget === "income" ? "net income" : "remaining budget"}
              </DialogTitle>
              <DialogDescription>
                This adds the entered amount to your current {amountTarget === "income" ? "net income" : "remaining budget"}.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-2">
              <Label htmlFor="dashboard-add-amount">Amount</Label>
              <Input
                id="dashboard-add-amount"
                type="number"
                min="0.01"
                step="0.01"
                inputMode="decimal"
                autoFocus
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value)
                  setAmountError("")
                }}
                aria-invalid={Boolean(amountError)}
                aria-describedby={amountError ? "dashboard-add-amount-error" : undefined}
                disabled={savingAmount}
              />
              {amountError && (
                <p id="dashboard-add-amount-error" className="text-sm text-destructive" role="alert">
                  {amountError}
                </p>
              )}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAmountTarget(null)}
                disabled={savingAmount}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={savingAmount || !amount.trim()} aria-label={savingAmount ? "Adding amount" : undefined} aria-busy={savingAmount}>
                {savingAmount ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : "Add amount"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
