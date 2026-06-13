export type DashboardMetrics = {
  fieldsOverview: {
    totalCount: number
    totalAreaHectare: number
  }
  harvestsOverview: {
    totalRecords: number
    totalQuantityKilograms: number
  }
  topCommodities: Array<{
    commodity: string
    totalQuantity: number
  }>
}
