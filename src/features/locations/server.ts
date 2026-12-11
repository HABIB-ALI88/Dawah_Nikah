import { createServerFn } from '@tanstack/react-start'
import { getPublicEnv } from '@/lib/env'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import type { BdLocation } from '@/lib/types/database'

export const BD_DIVISIONS = [
  { en: 'Dhaka', bn: 'ঢাকা' },
  { en: 'Chattogram', bn: 'চট্টগ্রাম' },
  { en: 'Rajshahi', bn: 'রাজশাহী' },
  { en: 'Khulna', bn: 'খুলনা' },
  { en: 'Sylhet', bn: 'সিলেট' },
  { en: 'Barishal', bn: 'বরিশাল' },
  { en: 'Rangpur', bn: 'রংপুর' },
  { en: 'Mymensingh', bn: 'ময়মনসিংহ' },
] as const

export const FALLBACK_BD_LOCATIONS: BdLocation[] = [
  { id: 1, division_en: 'Dhaka', division_bn: 'ঢাকা', district_en: 'Dhaka', district_bn: 'ঢাকা', upazila_en: 'Dhanmondi', upazila_bn: 'ধানমন্ডি' },
  { id: 2, division_en: 'Dhaka', division_bn: 'ঢাকা', district_en: 'Dhaka', district_bn: 'ঢাকা', upazila_en: 'Mirpur', upazila_bn: 'মিরপুর' },
  { id: 3, division_en: 'Dhaka', division_bn: 'ঢাকা', district_en: 'Dhaka', district_bn: 'ঢাকা', upazila_en: 'Uttara', upazila_bn: 'উত্তরা' },
  { id: 4, division_en: 'Dhaka', division_bn: 'ঢাকা', district_en: 'Gazipur', district_bn: 'গাজীপুর', upazila_en: 'Gazipur Sadar', upazila_bn: 'গাজীপুর সদর' },
  { id: 5, division_en: 'Chattogram', division_bn: 'চট্টগ্রাম', district_en: 'Chattogram', district_bn: 'চট্টগ্রাম', upazila_en: 'Panchlaish', upazila_bn: 'পাঁচলাইশ' },
  { id: 6, division_en: 'Chattogram', division_bn: 'চট্টগ্রাম', district_en: 'Cumilla', district_bn: 'কুমিল্লা', upazila_en: 'Cumilla Adarsha Sadar', upazila_bn: 'কুমিল্লা আদর্শ সদর' },
  { id: 7, division_en: 'Sylhet', division_bn: 'সিলেট', district_en: 'Sylhet', district_bn: 'সিলেট', upazila_en: 'Sylhet Sadar', upazila_bn: 'সিলেট সদর' },
  { id: 8, division_en: 'Rajshahi', division_bn: 'রাজশাহী', district_en: 'Rajshahi', district_bn: 'রাজশাহী', upazila_en: 'Boalia', upazila_bn: 'বোয়ালিয়া' },
  { id: 9, division_en: 'Khulna', division_bn: 'খুলনা', district_en: 'Khulna', district_bn: 'খুলনা', upazila_en: 'Khulna Sadar', upazila_bn: 'খুলনা সদর' },
  { id: 10, division_en: 'Barishal', division_bn: 'বরিশাল', district_en: 'Barishal', district_bn: 'বরিশাল', upazila_en: 'Barishal Sadar', upazila_bn: 'বরিশাল সদর' },
  { id: 11, division_en: 'Rangpur', division_bn: 'রংপুর', district_en: 'Rangpur', district_bn: 'রংপুর', upazila_en: 'Rangpur Sadar', upazila_bn: 'রংপুর সদর' },
  { id: 12, division_en: 'Mymensingh', division_bn: 'ময়মনসিংহ', district_en: 'Mymensingh', district_bn: 'ময়মনসিংহ', upazila_en: 'Mymensingh Sadar', upazila_bn: 'ময়মনসিংহ সদর' },
]

export const getBdLocationsFn = createServerFn({ method: 'GET' }).handler(
  async (): Promise<BdLocation[]> => {
    const publicEnv = getPublicEnv()
    if (!publicEnv.isConfigured) {
      return FALLBACK_BD_LOCATIONS
    }

    try {
      const supabase = getSupabaseServerClient()
      const { data, error } = await supabase
        .from('bd_locations')
        .select('id, division_en, division_bn, district_en, district_bn, upazila_en, upazila_bn')
        .order('division_en')
        .order('district_en')
        .order('upazila_en')

      if (error || !data || data.length === 0) {
        return FALLBACK_BD_LOCATIONS
      }
      return data as BdLocation[]
    } catch {
      return FALLBACK_BD_LOCATIONS
    }
  },
)
