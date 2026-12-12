import { NextResponse } from 'next/server';
import { getAdminSupabase } from '@/lib/server/auth';

export async function GET() {
  try {
    const sb = getAdminSupabase();
    const { data, error } = await sb
      .from('users')
      .select('id, name, position, homeroom_class, teaching_subjects, status')
      .eq('role', 'teacher')
      .order('name', { ascending: true });

    if (error) {
      return NextResponse.json({ teachers: [] }, { status: 200 });
    }
    return NextResponse.json({ teachers: data || [] });
  } catch {
    return NextResponse.json({ teachers: [] }, { status: 200 });
  }
}
