export async function queryUsersApi(body: Record<string, any>) {
  try {
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (!res.ok) {
      return { data: null, error: { message: json.error || 'Gagal akses data pengguna.' } };
    }
    return { data: json.data, error: json.error ? { message: json.error } : null };
  } catch (err: any) {
    return { data: null, error: { message: err?.message || 'Kesalahan jaringan.' } };
  }
}
