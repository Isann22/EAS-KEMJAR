'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createHarvestSchema, CreateHarvestRequest, HarvestResponse } from '../types'
import type { FieldResponse } from '@/features/fields/types'
import { Button } from '@/components/ui/button'
import { FloatingInput } from '@/components/ui/floating-input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Loader2 } from 'lucide-react'

interface HarvestFormProps {
  initialData?: HarvestResponse
  availableFields: FieldResponse[]
  onSubmit: (data: CreateHarvestRequest) => Promise<void>
}

import { z } from 'zod'

export function HarvestForm({ initialData, availableFields, onSubmit }: HarvestFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof createHarvestSchema>>({
    resolver: zodResolver(createHarvestSchema),
    defaultValues: initialData ? {
      fieldId: initialData.fieldId,
      // API might return ISO string or Date, input type="date" expects YYYY-MM-DD
      date: typeof initialData.date === 'string' ? initialData.date.split('T')[0] : initialData.date.toISOString().split('T')[0],
      commodity: initialData.commodity,
      quantity: initialData.quantity,
      unit: initialData.unit,
      quality: initialData.quality || undefined,
      price: initialData.price || undefined,
      notes: initialData.notes || undefined,
    } : {
      fieldId: '',
      date: new Date().toISOString().split('T')[0],
      commodity: '',
      quantity: 0,
      unit: 'KILOGRAM',
      quality: undefined,
      price: undefined,
      notes: '',
    },
  })

  const fieldId = watch('fieldId')
  const unit = watch('unit')
  const quality = watch('quality')

  return (
    <form onSubmit={handleSubmit((data) => onSubmit(data as CreateHarvestRequest))} className="space-y-4">
      
      <div className="space-y-1">
        <Label htmlFor="fieldId" className="text-xs text-soft mb-1 block">Lahan</Label>
        <Select 
          value={fieldId} 
          onValueChange={(val) => setValue('fieldId', val, { shouldValidate: true })}
        >
          <SelectTrigger id="fieldId" className="h-11">
            <SelectValue placeholder="Pilih Lahan" />
          </SelectTrigger>
          <SelectContent>
            {availableFields.map(field => (
              <SelectItem key={field.id} value={field.id}>{field.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.fieldId && <p className="text-xs text-red-500 px-1">{errors.fieldId.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <FloatingInput
            id="date"
            label="Tanggal Panen"
            type="date"
            {...register('date')}
          />
          {errors.date && <p className="text-xs text-red-500 px-1">{errors.date.message}</p>}
        </div>
        <div className="space-y-1">
          <FloatingInput
            id="commodity"
            label="Komoditas"
            {...register('commodity')}
          />
          {errors.commodity && <p className="text-xs text-red-500 px-1">{errors.commodity.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <FloatingInput
            id="quantity"
            label="Kuantitas"
            type="number"
            step="0.01"
            {...register('quantity', { valueAsNumber: true })}
          />
          {errors.quantity && <p className="text-xs text-red-500 px-1">{errors.quantity.message}</p>}
        </div>
        <div className="space-y-1">
          <Label htmlFor="unit" className="text-xs text-soft mb-1 block">Satuan Kuantitas</Label>
          <Select 
            value={unit} 
            onValueChange={(val: any) => setValue('unit', val, { shouldValidate: true })}
          >
            <SelectTrigger id="unit" className="h-11">
              <SelectValue placeholder="Pilih Satuan" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="KILOGRAM">Kilogram (kg)</SelectItem>
              <SelectItem value="TON">Ton</SelectItem>
              <SelectItem value="LITER">Liter</SelectItem>
              <SelectItem value="PIECE">Pcs/Buah</SelectItem>
            </SelectContent>
          </Select>
          {errors.unit && <p className="text-xs text-red-500 px-1">{errors.unit.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label htmlFor="quality" className="text-xs text-soft mb-1 block">Kualitas (Opsional)</Label>
          <Select 
            value={quality || ''} 
            onValueChange={(val: any) => setValue('quality', val === 'NONE' ? undefined : val, { shouldValidate: true })}
          >
            <SelectTrigger id="quality" className="h-11">
              <SelectValue placeholder="Pilih Kualitas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="NONE">Tidak ditentukan</SelectItem>
              <SelectItem value="GRADE_A">Grade A (Terbaik)</SelectItem>
              <SelectItem value="GRADE_B">Grade B (Standar)</SelectItem>
              <SelectItem value="GRADE_C">Grade C (Kurang)</SelectItem>
              <SelectItem value="REJECT">Reject (Ditolak)</SelectItem>
            </SelectContent>
          </Select>
          {errors.quality && <p className="text-xs text-red-500 px-1">{errors.quality.message}</p>}
        </div>
        <div className="space-y-1">
          <FloatingInput
            id="price"
            label="Harga Jual (Opsional)"
            type="number"
            {...register('price', { valueAsNumber: true })}
          />
          {errors.price && <p className="text-xs text-red-500 px-1">{errors.price.message}</p>}
        </div>
      </div>

      <div className="space-y-1">
        <FloatingInput
          id="notes"
          label="Catatan Panen (Opsional)"
          {...register('notes')}
        />
        {errors.notes && <p className="text-xs text-red-500 px-1">{errors.notes.message}</p>}
      </div>

      <Button 
        type="submit" 
        className="w-full btn-pill bg-brand-house hover:bg-brand-house/90 text-white font-medium mt-6"
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Menyimpan...
          </>
        ) : (
          initialData ? 'Simpan Perubahan' : 'Tambah Panen'
        )}
      </Button>
    </form>
  )
}
