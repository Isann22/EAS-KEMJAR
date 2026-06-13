'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { HarvestResponse, CreateHarvestRequest, UpdateHarvestRequest } from '../types'
import { FieldResponse } from '@/features/fields/types'
import { HarvestList } from './HarvestList'
import { HarvestForm } from './HarvestForm'
import { createHarvest, updateHarvest, deleteHarvest } from '../api'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { ApiClientError } from '@/lib/api-client'
import { toast } from 'sonner'

interface HarvestManagerProps {
  initialHarvests: HarvestResponse[]
  availableFields: FieldResponse[]
}

export function HarvestManager({ initialHarvests, availableFields }: HarvestManagerProps) {
  const router = useRouter()
  
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingHarvest, setEditingHarvest] = useState<HarvestResponse | undefined>(undefined)

  const handleOpenCreate = () => {
    setEditingHarvest(undefined)
    setIsFormOpen(true)
  }

  const handleOpenEdit = (harvest: HarvestResponse) => {
    setEditingHarvest(harvest)
    setIsFormOpen(true)
  }

  const handleCloseForm = () => {
    setIsFormOpen(false)
    setEditingHarvest(undefined)
  }

  const handleFormSubmit = async (data: CreateHarvestRequest) => {
    try {
      if (editingHarvest) {
        await updateHarvest(editingHarvest.id, data as UpdateHarvestRequest)
        toast.success('Data panen berhasil diperbarui')
      } else {
        await createHarvest(data)
        toast.success('Data panen berhasil ditambahkan')
      }
      
      handleCloseForm()
      router.refresh()
    } catch (error: any) {
      if (error instanceof ApiClientError) {
        toast.error(`Gagal menyimpan data: ${error.message}`)
      } else {
        toast.error('Terjadi kesalahan pada koneksi. Pastikan Anda terhubung ke internet.')
      }
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteHarvest(id)
      toast.success('Data panen berhasil dihapus')
      router.refresh()
    } catch (error: any) {
      if (error instanceof ApiClientError) {
        toast.error(`Gagal menghapus panen: ${error.message}`)
      } else {
        toast.error('Terjadi kesalahan. Coba lagi.')
      }
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold font-outfit text-brand-house">Panen Saya</h1>
        <Button 
          onClick={handleOpenCreate} 
          className="bg-brand-house hover:bg-brand-house/90 text-white shadow-sm"
          disabled={availableFields.length === 0}
        >
          <Plus className="mr-2 h-4 w-4" />
          Tambah Panen
        </Button>
      </div>

      {availableFields.length === 0 && (
        <div className="rounded-md bg-yellow-50 p-4 text-sm text-yellow-800 border border-yellow-200">
          Anda belum memiliki lahan. Silakan tambahkan lahan terlebih dahulu di menu <strong>Lahan Saya</strong> sebelum mencatat panen.
        </div>
      )}

      <HarvestList 
        harvests={initialHarvests} 
        fields={availableFields}
        onEdit={handleOpenEdit} 
        onDelete={handleDelete} 
      />

      <Dialog open={isFormOpen} onOpenChange={(open) => !open && handleCloseForm()}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingHarvest ? 'Edit Data Panen' : 'Catat Panen Baru'}</DialogTitle>
            <DialogDescription className="sr-only">
              Formulir untuk menambah atau mengedit catatan hasil panen.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <HarvestForm 
              initialData={editingHarvest} 
              availableFields={availableFields}
              onSubmit={handleFormSubmit} 
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
