'use client'

import { useState } from 'react'
import { HarvestResponse } from '../types'
import { FieldResponse } from '@/features/fields/types'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Edit2, Trash2, Sprout } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Card, CardContent } from '@/components/ui/card'

interface HarvestListProps {
  harvests: HarvestResponse[]
  fields: FieldResponse[]
  onEdit: (harvest: HarvestResponse) => void
  onDelete: (id: string) => Promise<void>
}

function formatDate(dateStr: string | Date) {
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

export function HarvestList({ harvests, fields, onEdit, onDelete }: HarvestListProps) {
  const [harvestToDelete, setHarvestToDelete] = useState<HarvestResponse | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const getFieldName = (fieldId: string) => {
    return fields.find(f => f.id === fieldId)?.name || 'Lahan Tidak Diketahui'
  }

  const confirmDelete = async () => {
    if (!harvestToDelete) return
    setIsDeleting(true)
    try {
      await onDelete(harvestToDelete.id)
    } finally {
      setIsDeleting(false)
      setHarvestToDelete(null)
    }
  }

  if (harvests.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 border border-dashed rounded-lg bg-white/50 text-center">
        <Sprout className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium text-brand-house">Belum ada data panen</h3>
        <p className="text-sm text-soft mt-1">Tambahkan catatan panen Anda untuk melihat riwayat produksi.</p>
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
              <TableHead>Lahan</TableHead>
              <TableHead>Komoditas</TableHead>
              <TableHead>Kuantitas</TableHead>
              <TableHead>Harga/Unit</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {harvests.map((harvest) => (
              <TableRow key={harvest.id}>
                <TableCell className="font-medium whitespace-nowrap">{formatDate(harvest.date)}</TableCell>
                <TableCell>{getFieldName(harvest.fieldId)}</TableCell>
                <TableCell className="text-brand-house font-medium">{harvest.commodity}</TableCell>
                <TableCell>
                  {harvest.quantity} <span className="text-xs text-soft uppercase">{harvest.unit}</span>
                </TableCell>
                <TableCell>{harvest.price ? formatCurrency(harvest.price) : '-'}</TableCell>
                <TableCell className="text-right space-x-2">
                  <Button variant="outline" size="sm" onClick={() => onEdit(harvest)}>
                    <Edit2 className="h-4 w-4 mr-1" /> Edit
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => setHarvestToDelete(harvest)}>
                    <Trash2 className="h-4 w-4 mr-1" /> Hapus
                  </Button>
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
                    {getFieldName(harvest.fieldId)}
                  </p>
                </div>
                <span className="text-sm font-medium bg-green-50 text-green-700 px-2 py-1 rounded">
                  {formatDate(harvest.date)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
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
              <div className="flex justify-end gap-2 pt-2 border-t">
                <Button variant="outline" size="sm" onClick={() => onEdit(harvest)} className="flex-1">
                  <Edit2 className="h-4 w-4 mr-1" /> Edit
                </Button>
                <Button variant="destructive" size="sm" onClick={() => setHarvestToDelete(harvest)} className="flex-1">
                  <Trash2 className="h-4 w-4 mr-1" /> Hapus
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!harvestToDelete} onOpenChange={(open) => !open && setHarvestToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Konfirmasi Hapus</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus catatan panen <strong>{harvestToDelete?.commodity}</strong> tanggal {harvestToDelete ? formatDate(harvestToDelete.date) : ''}? Data yang dihapus tidak dapat dikembalikan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 flex gap-2 sm:justify-end">
            <Button variant="outline" onClick={() => setHarvestToDelete(null)} disabled={isDeleting}>
              Batal
            </Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={isDeleting}>
              {isDeleting ? 'Menghapus...' : 'Ya, Hapus'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
