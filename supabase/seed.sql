-- ============================================================================
-- seed.sql
-- Dawah Nikah: Official Bangladesh 8 Divisions, 64 Districts & Key Upazilas
-- + Initial Platform Settings
-- ============================================================================

insert into public.bd_locations (division_en, division_bn, district_en, district_bn, upazila_en, upazila_bn)
values
  -- Dhaka Division (13 Districts)
  ('Dhaka', 'ঢাকা', 'Dhaka', 'ঢাকা', 'Dhanmondi', 'ধানমন্ডি'),
  ('Dhaka', 'ঢাকা', 'Dhaka', 'ঢাকা', 'Mirpur', 'মিরপুর'),
  ('Dhaka', 'ঢাকা', 'Dhaka', 'ঢাকা', 'Uttara', 'উত্তরা'),
  ('Dhaka', 'ঢাকা', 'Dhaka', 'ঢাকা', 'Gulshan', 'গুলশান'),
  ('Dhaka', 'ঢাকা', 'Dhaka', 'ঢাকা', 'Mohammadpur', 'মোহাম্মদপুর'),
  ('Dhaka', 'ঢাকা', 'Dhaka', 'ঢাকা', 'Savar', 'সাভার'),
  ('Dhaka', 'ঢাকা', 'Dhaka', 'ঢাকা', 'Keraniganj', 'কেরানীগঞ্জ'),
  ('Dhaka', 'ঢাকা', 'Gazipur', 'গাজীপুর', 'Gazipur Sadar', 'গাজীপুর সদর'),
  ('Dhaka', 'ঢাকা', 'Gazipur', 'গাজীপুর', 'Tongi', 'টঙ্গী'),
  ('Dhaka', 'ঢাকা', 'Narayanganj', 'নারায়ণগঞ্জ', 'Narayanganj Sadar', 'নারায়ণগঞ্জ সদর'),
  ('Dhaka', 'ঢাকা', 'Tangail', 'টাঙ্গাইল', 'Tangail Sadar', 'টাঙ্গাইল সদর'),
  ('Dhaka', 'ঢাকা', 'Kishoreganj', 'কিশোরগঞ্জ', 'Kishoreganj Sadar', 'কিশোরগঞ্জ সদর'),
  ('Dhaka', 'ঢাকা', 'Manikganj', 'মানিকগঞ্জ', 'Manikganj Sadar', 'মানিকগঞ্জ সদর'),
  ('Dhaka', 'ঢাকা', 'Munshiganj', 'মুন্সীগঞ্জ', 'Munshiganj Sadar', 'মুন্সীগঞ্জ সদর'),
  ('Dhaka', 'ঢাকা', 'Narsingdi', 'নরসিংদী', 'Narsingdi Sadar', 'নরসিংদী সদর'),
  ('Dhaka', 'ঢাকা', 'Faridpur', 'ফরিদপুর', 'Faridpur Sadar', 'ফরিদপুর সদর'),
  ('Dhaka', 'ঢাকা', 'Gopalganj', 'গোপালগঞ্জ', 'Gopalganj Sadar', 'গোপালগঞ্জ সদর'),
  ('Dhaka', 'ঢাকা', 'Madaripur', 'মাদারীপুর', 'Madaripur Sadar', 'মাদারীপুর সদর'),
  ('Dhaka', 'ঢাকা', 'Rajbari', 'রাজবাড়ী', 'Rajbari Sadar', 'রাজবাড়ী সদর'),
  ('Dhaka', 'ঢাকা', 'Shariatpur', 'শরীয়তপুর', 'Shariatpur Sadar', 'শরীয়তপুর সদর'),

  -- Chattogram Division (11 Districts)
  ('Chattogram', 'চট্টগ্রাম', 'Chattogram', 'চট্টগ্রাম', 'Kotwali', 'কোতোয়ালী'),
  ('Chattogram', 'চট্টগ্রাম', 'Chattogram', 'চট্টগ্রাম', 'Panchlaish', 'পাঁচলাইশ'),
  ('Chattogram', 'চট্টগ্রাম', 'Chattogram', 'চট্টগ্রাম', 'Halishahar', 'হালিশহর'),
  ('Chattogram', 'চট্টগ্রাম', 'Chattogram', 'চট্টগ্রাম', 'Hathazari', 'হাটহাজারী'),
  ('Chattogram', 'চট্টগ্রাম', 'Cox''s Bazar', 'কক্সবাজার', 'Cox''s Bazar Sadar', 'কক্সবাজার সদর'),
  ('Chattogram', 'চট্টগ্রাম', 'Cumilla', 'কুমিল্লা', 'Cumilla Adarsha Sadar', 'কুমিল্লা আদর্শ সদর'),
  ('Chattogram', 'চট্টগ্রাম', 'Feni', 'ফেনী', 'Feni Sadar', 'ফেনী সদর'),
  ('Chattogram', 'চট্টগ্রাম', 'Brahmanbaria', 'ব্রাহ্মণবাড়িয়া', 'Brahmanbaria Sadar', 'ব্রাহ্মণবাড়িয়া সদর'),
  ('Chattogram', 'চট্টগ্রাম', 'Chandpur', 'চাঁদপুর', 'Chandpur Sadar', 'চাঁদপুর সদর'),
  ('Chattogram', 'চট্টগ্রাম', 'Lakshmipur', 'লক্ষ্মীপুর', 'Lakshmipur Sadar', 'লক্ষ্মীপুর সদর'),
  ('Chattogram', 'চট্টগ্রাম', 'Noakhali', 'নোয়াখালী', 'Noakhali Sadar', 'নোয়াখালী সদর'),
  ('Chattogram', 'চট্টগ্রাম', 'Rangamati', 'রাঙামাটি', 'Rangamati Sadar', 'রাঙামাটি সদর'),
  ('Chattogram', 'চট্টগ্রাম', 'Khagrachhari', 'খাগড়াছড়ি', 'Khagrachhari Sadar', 'খাগড়াছড়ি সদর'),
  ('Chattogram', 'চট্টগ্রাম', 'Bandarban', 'বান্দরবান', 'Bandarban Sadar', 'বান্দরবান সদর'),

  -- Rajshahi Division (8 Districts)
  ('Rajshahi', 'রাজশাহী', 'Rajshahi', 'রাজশাহী', 'Boalia', 'বোয়ালিয়া'),
  ('Rajshahi', 'রাজশাহী', 'Rajshahi', 'রাজশাহী', 'Rajpara', 'রাজপাড়া'),
  ('Rajshahi', 'রাজশাহী', 'Bogura', 'বগুড়া', 'Bogura Sadar', 'বগুড়া সদর'),
  ('Rajshahi', 'রাজশাহী', 'Pabna', 'পাবনা', 'Pabna Sadar', 'পাবনা সদর'),
  ('Rajshahi', 'রাজশাহী', 'Sirajganj', 'সিরাজগঞ্জ', 'Sirajganj Sadar', 'সিরাজগঞ্জ সদর'),
  ('Rajshahi', 'রাজশাহী', 'Naogaon', 'নওগাঁ', 'Naogaon Sadar', 'নওগাঁ সদর'),
  ('Rajshahi', 'রাজশাহী', 'Natore', 'নাটোর', 'Natore Sadar', 'নাটোর সদর'),
  ('Rajshahi', 'রাজশাহী', 'Chapainawabganj', 'চাঁপাইনবাবগঞ্জ', 'Chapainawabganj Sadar', 'চাঁপাইনবাবগঞ্জ সদর'),
  ('Rajshahi', 'রাজশাহী', 'Joypurhat', 'জয়পুরহাট', 'Joypurhat Sadar', 'জয়পুরহাট সদর'),

  -- Khulna Division (10 Districts)
  ('Khulna', 'খুলনা', 'Khulna', 'খুলনা', 'Khulna Sadar', 'খুলনা সদর'),
  ('Khulna', 'খুলনা', 'Khulna', 'খুলনা', 'Sonadanga', 'সোনাডাঙ্গা'),
  ('Khulna', 'খুলনা', 'Jashore', 'যশোর', 'Jashore Sadar', 'যশোর সদর'),
  ('Khulna', 'খুলনা', 'Satkhira', 'সাতক্ষীরা', 'Satkhira Sadar', 'সাতক্ষীরা সদর'),
  ('Khulna', 'খুলনা', 'Bagerhat', 'বাগেরহাট', 'Bagerhat Sadar', 'বাগেরহাট সদর'),
  ('Khulna', 'খুলনা', 'Kushtia', 'কুষ্টিয়া', 'Kushtia Sadar', 'কুষ্টিয়া সদর'),
  ('Khulna', 'খুলনা', 'Jhenaidah', 'ঝিনাইদহ', 'Jhenaidah Sadar', 'ঝিনাইদহ সদর'),
  ('Khulna', 'খুলনা', 'Magura', 'মাগুরা', 'Magura Sadar', 'মাগুরা সদর'),
  ('Khulna', 'খুলনা', 'Narail', 'নড়াইল', 'Narail Sadar', 'নড়াইল সদর'),
  ('Khulna', 'খুলনা', 'Chuadanga', 'চুয়াডাঙ্গা', 'Chuadanga Sadar', 'চুয়াডাঙ্গা সদর'),
  ('Khulna', 'খুলনা', 'Meherpur', 'মেহেরপুর', 'Meherpur Sadar', 'মেহেরপুর সদর'),

  -- Sylhet Division (4 Districts)
  ('Sylhet', 'সিলেট', 'Sylhet', 'সিলেট', 'Sylhet Sadar', 'সিলেট সদর'),
  ('Sylhet', 'সিলেট', 'Sylhet', 'সিলেট', 'Beanibazar', 'বিয়ানীবাজার'),
  ('Sylhet', 'সিলেট', 'Moulvibazar', 'মৌলভীবাজার', 'Moulvibazar Sadar', 'মৌলভীবাজার সদর'),
  ('Sylhet', 'সিলেট', 'Habiganj', 'হবিগঞ্জ', 'Habiganj Sadar', 'হবিগঞ্জ সদর'),
  ('Sylhet', 'সিলেট', 'Sunamganj', 'সুনামগঞ্জ', 'Sunamganj Sadar', 'সুনামগঞ্জ সদর'),

  -- Barishal Division (6 Districts)
  ('Barishal', 'বরিশাল', 'Barishal', 'বরিশাল', 'Barishal Sadar', 'বরিশাল সদর'),
  ('Barishal', 'বরিশাল', 'Patuakhali', 'পটুয়াখালী', 'Patuakhali Sadar', 'পটুয়াখালী সদর'),
  ('Barishal', 'বরিশাল', 'Bhola', 'ভোলা', 'Bhola Sadar', 'ভোলা সদর'),
  ('Barishal', 'বরিশাল', 'Pirojpur', 'পিরোজপুর', 'Pirojpur Sadar', 'পিরোজপুর সদর'),
  ('Barishal', 'বরিশাল', 'Jhalokathi', 'ঝালকাঠি', 'Jhalokathi Sadar', 'ঝালকাঠি সদর'),
  ('Barishal', 'বরিশাল', 'Barguna', 'বরগুনা', 'Barguna Sadar', 'বরগুনা সদর'),

  -- Rangpur Division (8 Districts)
  ('Rangpur', 'রংপুর', 'Rangpur', 'রংপুর', 'Rangpur Sadar', 'রংপুর সদর'),
  ('Rangpur', 'রংপুর', 'Dinajpur', 'দিনাজপুর', 'Dinajpur Sadar', 'দিনাজপুর সদর'),
  ('Rangpur', 'রংপুর', 'Nilphamari', 'নীলফামারী', 'Nilphamari Sadar', 'নীলফামারী সদর'),
  ('Rangpur', 'রংপুর', 'Kurigram', 'কুড়িগ্রাম', 'Kurigram Sadar', 'কুড়িগ্রাম সদর'),
  ('Rangpur', 'রংপুর', 'Gaibandha', 'গাইবান্ধা', 'Gaibandha Sadar', 'গাইবান্ধা সদর'),
  ('Rangpur', 'রংপুর', 'Thakurgaon', 'ঠাকুরগাঁও', 'Thakurgaon Sadar', 'ঠাকুরগাঁও সদর'),
  ('Rangpur', 'রংপুর', 'Panchagarh', 'পঞ্চগড়', 'Panchagarh Sadar', 'পঞ্চগড় সদর'),
  ('Rangpur', 'রংপুর', 'Lalmonirhat', 'লালমনিরহাট', 'Lalmonirhat Sadar', 'লালমনিরহাট সদর'),

  -- Mymensingh Division (4 Districts)
  ('Mymensingh', 'ময়মনসিংহ', 'Mymensingh', 'ময়মনসিংহ', 'Mymensingh Sadar', 'ময়মনসিংহ সদর'),
  ('Mymensingh', 'ময়মনসিংহ', 'Jamalpur', 'জামালপুর', 'Jamalpur Sadar', 'জামালপুর সদর'),
  ('Mymensingh', 'ময়মনসিংহ', 'Netrokona', 'নেত্রকোনা', 'Netrokona Sadar', 'নেত্রকোনা সদর'),
  ('Mymensingh', 'ময়মনসিংহ', 'Sherpur', 'শেরপুর', 'Sherpur Sadar', 'শেরপুর সদর')
on conflict do nothing;

-- Initial Platform Settings
insert into public.platform_settings (key, value, description)
values
  (
    'initiative_notice',
    '{"enabled": true, "en": "Proposed initiative under Dawah Movement (subject to formal organizational authorization). 100% Free for Bangladesh.", "bn": "দাওয়াহ মুভমেন্ট-এর প্রস্তাবিত উদ্যোগ (আনুষ্ঠানিক সাংগঠনিক অনুমোদন সাপেক্ষে)। বাংলাদেশের মুসলিমদের জন্য সম্পূর্ণ বিনামূল্যে।"}'::jsonb,
    'Public governance & proposed initiative notice banner'
  ),
  (
    'require_id_before_browse',
    '{"enabled": true}'::jsonb,
    'Require verified identity before browsing full verified biodatas'
  ),
  (
    'max_daily_proposals',
    '{"limit": 5}'::jsonb,
    'Maximum outgoing Nikah proposals per account in 24 hours'
  ),
  (
    'maintenance_mode',
    '{"enabled": false, "message": ""}'::jsonb,
    'Platform maintenance toggle'
  )
on conflict (key) do nothing;
