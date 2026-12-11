import type { LanguageCode } from '@/lib/types/database'

export const translations = {
  en: {
    brandName: 'Dawah Nikah',
    initiativeBanner:
      'Proposed initiative under Dawah Movement (subject to formal organizational authorization). 100% free Muslim matrimony for Bangladesh.',
    freeForeverBadge: '100% Free • Bangladesh Only • Guardian-Assisted',
    nav: {
      home: 'Home',
      findBride: 'Find Bride',
      findGroom: 'Find Groom',
      howItWorks: 'How It Works',
      guidelines: 'Guidelines',
      about: 'About',
      contact: 'Contact',
      login: 'Sign In',
      register: 'Create Free Account',
      dashboard: 'Dashboard',
      browse: 'Browse Biodata',
      proposals: 'Proposals',
      guardian: 'Guardian Portal',
      admin: 'Moderation',
      logout: 'Sign Out',
    },
    hero: {
      eyebrow: 'Dawah Movement Proposed Initiative',
      title: 'Dignified, Privacy-First Muslim Matrimony for Bangladesh',
      subtitle:
        'Built on Islamic Nikah ethics, guardian (Wali) participation, strict identity & legal-age verification, and zero public exposure of personal contact details or private photos.',
      ctaPrimary: 'Create Free Biodata',
      ctaSecondary: 'Browse Verified Previews',
      trust1: '100% Free Forever — Zero Fees',
      trust2: 'Guardian / Wali Participation',
      trust3: 'No Public Contacts or Photo URLs',
      trust4: 'Legal Age Enforced (Groom 21+, Bride 18+)',
    },
    common: {
      loading: 'Loading...',
      save: 'Save Changes',
      cancel: 'Cancel',
      submit: 'Submit',
      verified: 'Verified',
      pending: 'Pending Review',
      rejected: 'Rejected',
      bride: 'Bride',
      groom: 'Groom',
      noResults: 'No matching biodatas found',
      backHome: 'Back to Home',
    },
  },
  bn: {
    brandName: 'দাওয়াহ নিকাহ',
    initiativeBanner:
      'দাওয়াহ মুভমেন্ট-এর প্রস্তাবিত উদ্যোগ (আনুষ্ঠানিক সাংগঠনিক অনুমোদন সাপেক্ষে)। বাংলাদেশের মুসলিমদের জন্য সম্পূর্ণ বিনামূল্যে বিবাহ প্ল্যাটফর্ম।',
    freeForeverBadge: '১০০% বিনামূল্যে • শুধুমাত্র বাংলাদেশ • অভিভাবক-সহায়িত',
    nav: {
      home: 'হোম',
      findBride: 'পাত্রী খুঁজুন',
      findGroom: 'পাত্র খুঁজুন',
      howItWorks: 'কার্যপ্রণালী',
      guidelines: 'নির্দেশিকা',
      about: 'আমাদের সম্পর্কে',
      contact: 'যোগাযোগ',
      login: 'লগইন',
      register: 'বিনামূল্যে নিবন্ধন',
      dashboard: 'ড্যাশবোর্ড',
      browse: 'বায়োডাটা খুঁজুন',
      proposals: 'প্রস্তাবসমূহ',
      guardian: 'অভিভাবক পোর্টাল',
      admin: 'মডারেশন',
      logout: 'লগআউট',
    },
    hero: {
      eyebrow: 'দাওয়াহ মুভমেন্ট প্রস্তাবিত উদ্যোগ',
      title: 'বাংলাদেশের মুসলিমদের জন্য মর্যাদাপূর্ণ ও গোপনীয়তা-সুরক্ষিত নিকাহ প্ল্যাটফর্ম',
      subtitle:
        'ইসলামী নিকাহ নীতিমালা, অভিভাবকের (ওয়ালি) অংশগ্রহণ, কঠোর পরিচয় ও আইনি বয়স যাচাই এবং ব্যক্তিগত যোগাযোগ বা ছবি প্রকাশ না করার নিশ্চয়তায় নির্মিত।',
      ctaPrimary: 'বিনামূল্যে বায়োডাটা তৈরি করুন',
      ctaSecondary: 'যাচাইকৃত প্রিভিউ দেখুন',
      trust1: 'সম্পূর্ণ বিনামূল্যে — কোনো ফি নেই',
      trust2: 'অভিভাবক / ওয়ালি অংশগ্রহণ',
      trust3: 'ব্যক্তিগত নম্বর ও ছবি সম্পূর্ণ গোপন',
      trust4: 'আইনি বয়স বাধ্যতামূলক (পাত্র ২১+, পাত্রী ১৮+)',
    },
    common: {
      loading: 'লোড হচ্ছে...',
      save: 'সংরক্ষণ করুন',
      cancel: 'বাতিল',
      submit: 'জমা দিন',
      verified: 'যাচাইকৃত',
      pending: 'পর্যালোচনাধীন',
      rejected: 'প্রত্যাখ্যাত',
      bride: 'পাত্রী',
      groom: 'পাত্র',
      noResults: 'কোনো বায়োডাটা পাওয়া যায়নি',
      backHome: 'হোমে ফিরুন',
    },
  },
} as const

export function getTranslations(lang: LanguageCode) {
  return translations[lang]
}
