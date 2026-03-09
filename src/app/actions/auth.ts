'use server';

import { createServiceClient } from '@/lib/supabase/server';
import { createStaffSession, destroyStaffSession, createSuperAdminSession, destroySuperAdminSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export async function loginWithPin(restaurantId: string, pin: string) {
  const supabase = createServiceClient();

  const { data: staffList, error } = await supabase
    .from('staff')
    .select('id, restaurant_id, name, pin_hash, role')
    .eq('restaurant_id', restaurantId)
    .eq('is_active', true);

  if (error || !staffList || staffList.length === 0) {
    return { error: 'Personel bulunamadı' };
  }

  const { data: matchResult } = await supabase.rpc('verify_pin', {
    p_restaurant_id: restaurantId,
    p_pin: pin,
  });

  if (matchResult && matchResult.length > 0) {
    const staff = matchResult[0];
    await createStaffSession({
      staff_id: staff.id,
      restaurant_id: staff.restaurant_id,
      name: staff.name,
      role: staff.role,
    });
    return { success: true, role: staff.role };
  }

  for (const staff of staffList) {
    const { data: isMatch } = await supabase.rpc('check_pin_hash', {
      p_pin: pin,
      p_hash: staff.pin_hash,
    });

    if (isMatch) {
      await createStaffSession({
        staff_id: staff.id,
        restaurant_id: staff.restaurant_id,
        name: staff.name,
        role: staff.role,
      });
      return { success: true, role: staff.role };
    }
  }

  return { error: 'Geçersiz PIN kodu' };
}

export async function loginSuperAdmin(email: string, password: string) {
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from('super_admins')
    .select('id, email, name, password_hash, is_active')
    .eq('email', email)
    .eq('is_active', true)
    .single();

  if (error || !data) {
    return { error: 'Geçersiz e-posta veya şifre' };
  }

  const { data: isMatch } = await supabase.rpc('check_password', {
    p_password: password,
    p_hash: data.password_hash,
  });

  if (!isMatch) {
    return { error: 'Geçersiz e-posta veya şifre' };
  }

  await createSuperAdminSession({
    admin_id: data.id,
    email: data.email,
    name: data.name,
    type: 'super_admin',
  });

  return { success: true };
}

export async function logout() {
  await destroyStaffSession();
  redirect('/login');
}

export async function logoutSuperAdmin() {
  await destroySuperAdminSession();
  redirect('/super-admin/login');
}

export async function getRestaurants() {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from('restaurants')
    .select('id, name, is_active')
    .eq('is_active', true)
    .order('name');

  if (error) return [];
  return data || [];
}
