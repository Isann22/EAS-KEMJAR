import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'

interface TopCommoditiesProps {
  commodities: Array<{
    commodity: string
    totalQuantity: number
  }>
}

export function TopCommodities({ commodities }: TopCommoditiesProps) {
  const maxQuantity = Math.max(...commodities.map((c) => c.totalQuantity), 1)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">Komoditas Teratas</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {commodities.length === 0 ? (
          <p className="text-sm text-muted-foreground">Belum ada data komoditas.</p>
        ) : (
          commodities.map((item, index) => {
            const percentage = (item.totalQuantity / maxQuantity) * 100
            return (
              <div key={index} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{item.commodity}</span>
                  <span className="text-muted-foreground">{item.totalQuantity} kg</span>
                </div>
                <Progress value={percentage} className="h-2" />
              </div>
            )
          })
        )}
      </CardContent>
    </Card>
  )
}
