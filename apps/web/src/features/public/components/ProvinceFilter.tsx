'use client'

import { useRouter } from 'next/navigation'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

// Derived from mock or known provinces. We'll pass the list from parent if possible,
// but for simplicity we can just hardcode the top ones or expect it as a prop.
// The specs didn't specify dynamic fetching of just provinces, so we'll accept it as prop.
type ProvinceFilterProps = {
  activeProvince?: string
  availableProvinces: string[]
}

export function ProvinceFilter({ activeProvince, availableProvinces }: ProvinceFilterProps) {
  const router = useRouter()

  const handleValueChange = (value: string) => {
    if (value === 'ALL') {
      router.push('/', { scroll: false })
    } else {
      router.push(`/?provinsi=${encodeURIComponent(value)}`, { scroll: false })
    }
  }

  return (
    <div className="w-full max-w-xs">
      <Select value={activeProvince || 'ALL'} onValueChange={handleValueChange}>
        <SelectTrigger className="bg-white border-border h-11 text-body-ds">
          <SelectValue placeholder="Pilih Provinsi" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">Semua Provinsi (Nasional)</SelectItem>
          {availableProvinces.map((prov) => (
            <SelectItem key={prov} value={prov}>
              {prov}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
