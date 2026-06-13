'use client'

import { useState } from 'react'
import { FieldResponse } from '../types'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Edit2, Trash2, MapPin } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Card, CardContent } from '@/components/ui/card'

interface FieldListProps {
  fields: FieldResponse[]
  onEdit: (field: FieldResponse) => void
  onDelete: (id: string) => Promise<void>
}

export function FieldList({ fields, onEdit, onDelete }: FieldListProps) {
  const [fieldToDelete, setFieldToDelete] = useState<FieldResponse | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const confirmDelete = async () => {
    if (!fieldToDelete) return
    setIsDeleting(true)
    try {
      await onDelete(fieldToDelete.id)
    } finally {
      setIsDeleting(false)
      setFieldToDelete(null)
    }
  }

  if (fields.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 border border-dashed rounded-lg bg-white/50 text-center">
        <MapPin className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium text-brand-house">Belum ada lahan tercatat</h3>
        <p className="text-sm text-soft mt-1">Tambahkan data lahan pertanian Anda untuk mulai memonitoring.</p>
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
              <TableHead>Lokasi</TableHead>
              <TableHead>Luas Area</TableHead>
              <TableHead>Komoditas Utama</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fields.map((field) => (
              <TableRow key={field.id}>
                <TableCell className="font-medium text-brand-house">{field.name}</TableCell>
                <TableCell>{field.city}, {field.province}</TableCell>
                <TableCell>{field.area} {field.areaUnit === 'HECTARE' ? 'ha' : 'm²'}</TableCell>
                <TableCell>{field.mainCommodity || '-'}</TableCell>
                <TableCell className="text-right space-x-2">
                  <Button variant="outline" size="sm" onClick={() => onEdit(field)}>
                    <Edit2 className="h-4 w-4 mr-1" /> Edit
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => setFieldToDelete(field)}>
                    <Trash2 className="h-4 w-4 mr-1" /> Hapus
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="md:hidden space-y-4">
        {fields.map((field) => (
          <Card key={field.id} className="overflow-hidden">
            <CardContent className="p-4 space-y-3">
              <div>
                <h4 className="font-semibold text-brand-house text-lg">{field.name}</h4>
                <p className="text-sm text-soft flex items-center mt-1">
                  <MapPin className="h-3 w-3 mr-1" />
                  {field.city}, {field.province}
                </p>
              </div>
              <div className="flex justify-between text-sm">
                <div>
                  <span className="text-soft">Luas: </span>
                  <span className="font-medium">{field.area} {field.areaUnit === 'HECTARE' ? 'ha' : 'm²'}</span>
                </div>
                <div>
                  <span className="text-soft">Komoditas: </span>
                  <span className="font-medium">{field.mainCommodity || '-'}</span>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t">
                <Button variant="outline" size="sm" onClick={() => onEdit(field)} className="flex-1">
                  <Edit2 className="h-4 w-4 mr-1" /> Edit
                </Button>
                <Button variant="destructive" size="sm" onClick={() => setFieldToDelete(field)} className="flex-1">
                  <Trash2 className="h-4 w-4 mr-1" /> Hapus
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!fieldToDelete} onOpenChange={(open) => !open && setFieldToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Konfirmasi Hapus</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus lahan <strong>{fieldToDelete?.name}</strong>? Data yang telah dihapus tidak dapat dikembalikan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 flex gap-2 sm:justify-end">
            <Button variant="outline" onClick={() => setFieldToDelete(null)} disabled={isDeleting}>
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
