'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FieldResponse, CreateFieldRequest, UpdateFieldRequest } from '../types'
import { FieldList } from './FieldList'
import { FieldForm } from './FieldForm'
import { createField, updateField, deleteField } from '../api'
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

interface FieldManagerProps {
  initialFields: FieldResponse[]
}

export function FieldManager({ initialFields }: FieldManagerProps) {
  const router = useRouter()
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingField, setEditingField] = useState<FieldResponse | undefined>(undefined)

  const handleOpenCreate = () => {
    setEditingField(undefined)
    setIsFormOpen(true)
  }

  const handleOpenEdit = (field: FieldResponse) => {
    setEditingField(field)
    setIsFormOpen(true)
  }

  const handleCloseForm = () => {
    setIsFormOpen(false)
    setEditingField(undefined)
  }

  const handleFormSubmit = async (data: CreateFieldRequest) => {
    try {
      if (editingField) {
        await updateField(editingField.id, data as UpdateFieldRequest)
        toast.success('Lahan berhasil diperbarui')
      } else {
        await createField(data)
        toast.success('Lahan berhasil ditambahkan')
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
      await deleteField(id)
      toast.success('Lahan berhasil dihapus')
      router.refresh()
    } catch (error: any) {
      if (error instanceof ApiClientError) {
        toast.error(`Gagal menghapus lahan: ${error.message}`)
      } else {
        toast.error('Terjadi kesalahan. Coba lagi.')
      }
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold font-outfit text-brand-house">Lahan Saya</h1>
        <Button onClick={handleOpenCreate} className="bg-brand-house hover:bg-brand-house/90 text-white shadow-sm">
          <Plus className="mr-2 h-4 w-4" />
          Tambah Lahan
        </Button>
      </div>

      <FieldList 
        fields={initialFields} 
        onEdit={handleOpenEdit} 
        onDelete={handleDelete} 
      />

      <Dialog open={isFormOpen} onOpenChange={(open) => !open && handleCloseForm()}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingField ? 'Edit Lahan' : 'Tambah Lahan Baru'}</DialogTitle>
            <DialogDescription className="sr-only">
              Formulir untuk menambah atau mengedit data lahan.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <FieldForm 
              initialData={editingField} 
              onSubmit={handleFormSubmit} 
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
