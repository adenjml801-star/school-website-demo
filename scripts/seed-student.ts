import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

import { createClient } from '@supabase/supabase-js';
import { students } from '../lib/data';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("❌ ENV tidak terbaca. Cek .env.local");
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function seed() {
  console.log("🚀 START SEEDING...");
  console.log("📦 TOTAL STUDENTS:", students.length);

  const payload = students.map((s) => ({
  id: uuidv4(), // 🔥 FIX UTAMA
  nisn: s.nisn,
  password: s.password,
  name: s.name,
  class: s.class,
  gender: s.gender,
  birthdate: s.birthDate,
  address: s.address,
  phone: s.phone,
  parentname: s.parentName,
  parentphone: s.parentPhone,
  created_at: s.createdAt,
}));
  console.log("📤 INSERTING TO SUPABASE...");

  const { data, error } = await supabase
    .from('student')
    .insert(payload)
    .select();

  if (error) {
    console.error("❌ SEED FAILED:");
    console.error(JSON.stringify(error, null, 2));
    return;
  }

  console.log("✅ SEED SUCCESS!");
  console.log("📊 INSERTED ROWS:", data?.length || 0);

  const check = await supabase
    .from('student')
    .select('*', { count: 'exact', head: true });

  console.log("🔍 DATABASE COUNT:", check.count);
}

seed();