import { Card, CardContent, CardHeader } from '@/components/ui/card'

type StatCardProps = {
  label: string
  value: string | number
  unit?: string
}

export function StatCard({ label, value, unit }: StatCardProps) {
  return (
    <Card className="card-surface border-none">
      <CardHeader className="pb-2 pt-6">
        <h3 className="text-sm font-medium text-soft uppercase tracking-looser">
          {label}
        </h3>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <span className="text-hero font-semibold text-brand tracking-tight">
            {value}
          </span>
          {unit && (
            <span className="text-large text-brand-accent font-medium">
              {unit}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
