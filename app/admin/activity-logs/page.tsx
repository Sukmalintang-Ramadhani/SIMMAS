import { createClient } from '@/lib/supabase/server'
import { ActivityLogsClient } from '@/components/admin/ActivityLogsClient'

export default async function AdminActivityLogsPage() {
  const supabase = await createClient()

  const [
    { data: logs },
    { count: totalLogs },
    { count: totalCreated },
    { count: totalUpdated },
    { count: totalDeleted },
  ] = await Promise.all([
    supabase
      .from('activity_logs')
      .select('*, profiles(nama, email, role)')
      .order('created_at', { ascending: false })
      .limit(100),
    supabase.from('activity_logs').select('*', { count: 'exact', head: true }),
    supabase.from('activity_logs').select('*', { count: 'exact', head: true }).eq('action', 'create'),
    supabase.from('activity_logs').select('*', { count: 'exact', head: true }).eq('action', 'update'),
    supabase.from('activity_logs').select('*', { count: 'exact', head: true }).eq('action', 'delete'),
  ])

  return (
    <ActivityLogsClient
      logs={logs ?? []}
      stats={{
        total: totalLogs ?? 0,
        created: totalCreated ?? 0,
        updated: totalUpdated ?? 0,
        deleted: totalDeleted ?? 0,
      }}
    />
  )
}