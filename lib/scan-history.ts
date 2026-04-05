"use client"

import supabase from "@/lib/supabaseClient"

export type RiskLevel = "low" | "medium" | "high"

export interface ScanRecord {
  id: string
  date: string
  risk: RiskLevel
  score: string
  imageData: string
  fileName?: string
  userId?: string
}

// 🟢 جلب السجلات من Supabase
export async function getScanHistory(userEmail: string): Promise<ScanRecord[]> {
  const { data, error } = await supabase
    .from("medical_records")
    .select("*")
    .eq("user_id", userEmail)

  if (error) {
    console.error("Error fetching:", error)
    return []
  }

  // تحويل البيانات لشكل يناسب الموقع
  return (data || []).map((item: any) => ({
    id: item.id?.toString(),
    date: new Date().toISOString(),
    risk: item.diagnosis,
    score: item.test_results,
    imageData: item.image_url,
    userId: item.user_id,
  }))
}

// 🟢 حذف سجل
export async function deleteScan(id: string) {
  const { error } = await supabase
    .from("medical_records")
    .delete()
    .eq("id", id)

  if (error) {
    console.error("Delete error:", error)
  }
}