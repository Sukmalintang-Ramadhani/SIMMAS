import { createClient } from '@/lib/supabase/server'
import { ApprovalJurnalClient } from '@/components/guru/ApprovalJurnalClient'

export default async function ApprovalJurnalPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: guruData } = await supabase
    .from('guru')
    .select('id')
    .eq('user_id', user!.id)
    .single()

  if (!guruData) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <p className="text-muted-foreground">Data guru tidak ditemukan. Hubungi admin.</p>
    </div>
  )

  const [
    { data: jurnalList },
    { count: totalJurnal },
    { count: totalDisetujui },
    { count: totalMenunggu },
    { count: totalDitolak },
  ] = await Promise.all([
    supabase
      .from('v_jurnal_detail')
      .select('*')
      .eq('guru_id', guruData.id)
      .order('created_at', { ascending: false }),
    supabase.from('jurnal')
      .select('*, magang!inner(guru_id)', { count: 'exact', head: true })
      .eq('magang.guru_id', guruData.id),
    supabase.from('jurnal')
      .select('*, magang!inner(guru_id)', { count: 'exact', head: true })
      .eq('magang.guru_id', guruData.id)
      .eq('status', 'disetujui'),
    supabase.from('jurnal')
      .select('*, magang!inner(guru_id)', { count: 'exact', head: true })
      .eq('magang.guru_id', guruData.id)
      .eq('status', 'menunggu'),
    supabase.from('jurnal')
      .select('*, magang!inner(guru_id)', { count: 'exact', head: true })
      .eq('magang.guru_id', guruData.id)
      .eq('status', 'ditolak'),
  ])

  return (
    <ApprovalJurnalClient
      jurnalList={jurnalList ?? []}
      stats={{
        total: totalJurnal ?? 0,
        disetujui: totalDisetujui ?? 0,
        menunggu: totalMenunggu ?? 0,
        ditolak: totalDitolak ?? 0,
      }}
    />
  )
}