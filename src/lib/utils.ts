import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatHeightCm(cm: number | null | undefined): string {
  if (!cm) return '—'
  const totalInches = Math.round(cm / 2.54)
  const feet = Math.floor(totalInches / 12)
  const inches = totalInches % 12
  return `${feet}'${inches}" (${cm} cm)`
}

export const EDUCATION_LABELS: Record<string, { en: string; bn: string }> = {
  ssc: { en: 'SSC / Dakhil', bn: 'এসএসসি / দাখিল' },
  hsc: { en: 'HSC / Alim', bn: 'এইচএসসি / আলিম' },
  bachelors: { en: "Bachelor's / Fazil", bn: 'স্নাতক / ফাজিল' },
  masters: { en: "Master's / Kamil", bn: 'স্নাতকোত্তর / কামিল' },
  doctorate: { en: 'Doctorate / PhD', bn: 'ডক্টরেট / পিএইচডি' },
  madrasa_alia: { en: 'Alia Madrasa', bn: 'আলিয়া মাদ্রাসা' },
  madrasa_qawmi: { en: 'Qawmi / Dawra-e-Hadith', bn: 'কওমি / দাওরায়ে হাদিস' },
  diploma: { en: 'Diploma / Technical', bn: 'ডিপ্লোমা / কারিগরি' },
  other: { en: 'Other Education', bn: 'অন্যান্য শিক্ষা' },
}

export const MARITAL_LABELS: Record<string, { en: string; bn: string }> = {
  never_married: { en: 'Never Married', bn: 'অবিবাহিত' },
  divorced: { en: 'Divorced', bn: 'তালাকপ্রাপ্ত' },
  widowed: { en: 'Widowed', bn: 'বিধবা / বিপত্নীক' },
}

export const VERIFICATION_LABELS: Record<string, { en: string; bn: string }> = {
  unverified: { en: 'Unverified', bn: 'অযাচাইকৃত' },
  email_verified: { en: 'Email Verified', bn: 'ইমেইল যাচাইকৃত' },
  id_verified: { en: 'ID Verified', bn: 'পরিচয়পত্র যাচাইকৃত' },
  guardian_verified: { en: 'Guardian & ID Verified', bn: 'অভিভাবক ও পরিচয় যাচাইকৃত' },
}

export const RELATIONSHIP_LABELS: Record<string, { en: string; bn: string }> = {
  father: { en: 'Father (Wali)', bn: 'পিতা (ওয়ালি)' },
  mother: { en: 'Mother', bn: 'মাতা' },
  brother: { en: 'Brother', bn: 'ভাই' },
  sister: { en: 'Sister', bn: 'বোন' },
  paternal_uncle: { en: 'Paternal Uncle', bn: 'চাচা' },
  maternal_uncle: { en: 'Maternal Uncle', bn: 'মামা' },
  other_wali: { en: 'Other Authorized Wali', bn: 'অন্যান্য অনুমোদিত ওয়ালি' },
}
