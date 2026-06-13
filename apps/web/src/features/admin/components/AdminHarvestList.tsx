'use client'

import { AdminHarvestResponse } from '../types'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Card, CardContent } from '@/components/ui/card'
import { Sprout } from 'lucide-react'

interface AdminHarvestListProps {
  harvests: AdminHarvestResponse[]
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(d)
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(amount)
}

export function AdminHarvestList({ harvests }: AdminHarvestListProps) {
  if (harvests.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 border border-dashed rounded-lg bg-white/50 text-center">
        <Sprout className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium text-brand-house">Belum ada data panen</h3>
        <p className="text-sm text-soft mt-1">Belum ada aktivitas panen yang dicatat oleh petani.</p>
      </div>
    )
  }

  return (
    <>
      <div className="hidden md:block bg-white rounded-md border overflow-hidden">
        <Table>
          <TableHeader className="bg-[#f2f0eb]">
            <TableRow>
              <TableHead>Tanggal</TableHead>
              <TableHead>Komoditas</TableHead>
              <TableHead>Kuantitas</TableHead>
              <TableHead>Harga/Unit</TableHead>
              <TableHead>Lahan</TableHead>
              <TableHead>Pemilik</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {harvests.map((harvest) => (
              <TableRow key={harvest.id}>
                <TableCell className="font-medium whitespace-nowrap">{formatDate(harvest.date)}</TableCell>
                <TableCell className="text-brand-house font-medium">{harvest.commodity}</TableCell>
                <TableCell>
                  {harvest.quantity} <span className="text-xs text-soft uppercase">{harvest.unit}</span>
                </TableCell>
                <TableCell>{harvest.price ? formatCurrency(harvest.price) : '-'}</TableCell>
                <TableCell>{harvest.field.name}</TableCell>
                <TableCell>
                  <div className="font-medium">{harvest.field.farmer.name}</div>
                  <div className="text-xs text-soft">{harvest.field.farmer.email}</div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="md:hidden space-y-4">
        {harvests.map((harvest) => (
          <Card key={harvest.id} className="overflow-hidden">
            <CardContent className="p-4 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-semibold text-brand-house text-lg">{harvest.commodity}</h4>
                  <p className="text-sm text-soft mt-0.5">
                    <span className="font-medium text-black">{harvest.field.farmer.name}</span> • {harvest.field.name}
                  </p>
                </div>
                <span className="text-sm font-medium bg-green-50 text-green-700 px-2 py-1 rounded">
                  {formatDate(harvest.date)}
                </span>
              </div>
              <div className="flex justify-between text-sm pt-2 border-t">
                <div>
                  <span className="text-soft">Jumlah: </span>
                  <span className="font-medium">{harvest.quantity} {harvest.unit}</span>
                </div>
                {harvest.price && (
                  <div>
                    <span className="text-soft">Harga: </span>
                    <span className="font-medium">{formatCurrency(harvest.price)}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  )
}
