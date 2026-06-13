'use client'

import { AdminFieldResponse } from '../types'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Card, CardContent } from '@/components/ui/card'
import { MapIcon } from 'lucide-react'

interface AdminFieldListProps {
  fields: AdminFieldResponse[]
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(d)
}

export function AdminFieldList({ fields }: AdminFieldListProps) {
  if (fields.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 border border-dashed rounded-lg bg-white/50 text-center">
        <MapIcon className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium text-brand-house">Belum ada data lahan</h3>
        <p className="text-sm text-soft mt-1">Belum ada petani yang mendaftarkan lahannya.</p>
      </div>
    )
  }

  return (
    <>
      <div className="hidden md:block bg-white rounded-md border overflow-hidden">
        <Table>
          <TableHeader className="bg-[#f2f0eb]">
            <TableRow>
              <TableHead>Nama Lahan</TableHead>
              <TableHead>Pemilik</TableHead>
              <TableHead>Lokasi</TableHead>
              <TableHead>Luas Area</TableHead>
              <TableHead>Komoditas Utama</TableHead>
              <TableHead>Terdaftar</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fields.map((field) => (
              <TableRow key={field.id}>
                <TableCell className="font-medium text-brand-house">{field.name}</TableCell>
                <TableCell>
                  <div className="font-medium">{field.farmer.name}</div>
                  <div className="text-xs text-soft">{field.farmer.email}</div>
                </TableCell>
                <TableCell>{field.city}, {field.province}</TableCell>
                <TableCell>
                  {field.area} <span className="text-xs text-soft uppercase">{field.areaUnit}</span>
                </TableCell>
                <TableCell>{field.mainCommodity || '-'}</TableCell>
                <TableCell className="text-sm text-soft whitespace-nowrap">{formatDate(field.createdAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="md:hidden space-y-4">
        {fields.map((field) => (
          <Card key={field.id} className="overflow-hidden">
            <CardContent className="p-4 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-semibold text-brand-house text-lg">{field.name}</h4>
                  <p className="text-sm text-soft mt-0.5">
                    Milik: <span className="font-medium text-black">{field.farmer.name}</span>
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm pt-2 border-t">
                <div>
                  <span className="text-soft block text-xs">Lokasi</span>
                  <span className="font-medium">{field.city}</span>
                </div>
                <div>
                  <span className="text-soft block text-xs">Area</span>
                  <span className="font-medium">{field.area} {field.areaUnit.toLowerCase()}</span>
                </div>
                <div>
                  <span className="text-soft block text-xs">Komoditas</span>
                  <span className="font-medium">{field.mainCommodity || '-'}</span>
                </div>
                <div>
                  <span className="text-soft block text-xs">Terdaftar</span>
                  <span className="font-medium">{formatDate(field.createdAt)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  )
}
