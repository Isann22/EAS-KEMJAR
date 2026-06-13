'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createFieldSchema, CreateFieldRequest, FieldResponse } from '../types'
import { Button } from '@/components/ui/button'
import { FloatingInput } from '@/components/ui/floating-input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Loader2 } from 'lucide-react'
import { INDONESIAN_PROVINCES } from '@/lib/constants'

interface FieldFormProps {
  initialData?: FieldResponse
  onSubmit: (data: CreateFieldRequest) => Promise<void>
}

export function FieldForm({ initialData, onSubmit }: FieldFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CreateFieldRequest>({
    resolver: zodResolver(createFieldSchema),
    defaultValues: initialData ? {
      name: initialData.name,
      area: initialData.area,
      areaUnit: initialData.areaUnit,
      province: initialData.province,
      city: initialData.city,
      soilType: initialData.soilType || undefined,
      mainCommodity: initialData.mainCommodity || undefined,
    } : {
      name: '',
      area: 0,
      areaUnit: 'HECTARE',
      province: '',
      city: '',
      soilType: '',
      mainCommodity: '',
    },
  })

  const areaUnit = watch('areaUnit')
  const province = watch('province')

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1">
        <FloatingInput
          id="name"
          label="Nama Lahan"
          {...register('name')}
        />
        {errors.name && <p className="text-xs text-red-500 px-1">{errors.name.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <FloatingInput
            id="area"
            label="Luas Area"
            type="number"
            step="0.01"
            {...register('area', { valueAsNumber: true })}
          />
          {errors.area && <p className="text-xs text-red-500 px-1">{errors.area.message}</p>}
        </div>
        <div className="space-y-1">
          <Label htmlFor="areaUnit" className="text-xs text-soft mb-1 block">Satuan Area</Label>
          <Select 
            value={areaUnit} 
            onValueChange={(val: 'HECTARE' | 'METER_SQUARE') => setValue('areaUnit', val)}
          >
            <SelectTrigger id="areaUnit">
              <SelectValue placeholder="Pilih Satuan" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="HECTARE">Hektar (ha)</SelectItem>
              <SelectItem value="METER_SQUARE">Meter Persegi (m²)</SelectItem>
            </SelectContent>
          </Select>
          {errors.areaUnit && <p className="text-xs text-red-500 px-1">{errors.areaUnit.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label htmlFor="province" className="text-xs text-soft mb-1 block">Provinsi</Label>
          <Select 
            value={province} 
            onValueChange={(val) => setValue('province', val, { shouldValidate: true })}
          >
            <SelectTrigger id="province" className="h-11">
              <SelectValue placeholder="Pilih Provinsi" />
            </SelectTrigger>
            <SelectContent>
              {INDONESIAN_PROVINCES.map(prov => (
                <SelectItem key={prov} value={prov}>{prov}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.province && <p className="text-xs text-red-500 px-1">{errors.province.message}</p>}
        </div>
        <div className="space-y-1">
          <FloatingInput
            id="city"
            label="Kota/Kabupaten"
            {...register('city')}
          />
          {errors.city && <p className="text-xs text-red-500 px-1">{errors.city.message}</p>}
        </div>
      </div>

      <div className="space-y-1">
        <FloatingInput
          id="mainCommodity"
          label="Komoditas Utama (Opsional)"
          {...register('mainCommodity')}
        />
        {errors.mainCommodity && <p className="text-xs text-red-500 px-1">{errors.mainCommodity.message}</p>}
      </div>

      <div className="space-y-1">
        <FloatingInput
          id="soilType"
          label="Jenis Tanah (Opsional)"
          {...register('soilType')}
        />
        {errors.soilType && <p className="text-xs text-red-500 px-1">{errors.soilType.message}</p>}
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
          initialData ? 'Simpan Perubahan' : 'Tambah Lahan'
        )}
      </Button>
    </form>
  )
}
