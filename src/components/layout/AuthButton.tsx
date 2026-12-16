import { Suspense } from 'react'
import Link from 'next/link'
import { faCircleUser } from '@fortawesome/free-regular-svg-icons'
import { faGear } from '@fortawesome/free-solid-svg-icons'
import { createClient } from '@/lib/supabase/server'
import { Icon } from '@/components/ui/Icon'
import { userIdFromClaims, usernameFromClaims } from '@/lib/auth-claims'
import NotificationBell, { BellFallback } from '@/components/layout/NotificationBell'
import CountBadge from '@/components/ui/CountBadge'
import { openReportsLabel } from '@/lib/moderation-alert'

/**
 * Shows Sign in, or bell + profile + settings gear, based on the verified session JWT.
 * Sign out lives in Settings → Account. `openReports` is 0 for non-admins (getOpenReportCount checks on the server).
 */
export default async function AuthButton({ openReports = 0 }: { openReports?: number }) {
  const supabase = await createClient()
  const claims = supabase ? (await supabase.auth.getClaims()).data?.claims : null
  if (!userIdFromClaims(claims)) return <Link href="/sign-in" className="btn-secondary min-h-11 text-[15px]">Sign in</Link>
  const username = usernameFromClaims(claims) ?? 'me'
  return (
    <div className="flex items-center gap-0.5 sm:gap-2">
      <Suspense fallback={<BellFallback />}>
        <NotificationBell />
      </Suspense>
      <Link href={`/profile/${username}`} className="btn-ghost px-2.5 sm:min-w-11" aria-label="Your profile"><span className="sm:hidden"><Icon icon={faCircleUser} className="text-icon-md" /></span><span className="hidden sm:inline">@{username}</span></Link>
      <Link
        href="/settings/profile"
        className="btn-ghost relative px-2.5 sm:min-w-11"
        aria-label={openReports > 0 ? `Edit profile, Admin, ${openReportsLabel(openReports)}` : 'Edit profile'}
        title="Edit profile"
        data-testid="nav-edit-profile"
      >
        <span className="relative inline-flex">
          <Icon icon={faGear} className="text-icon-md" />
          <CountBadge count={openReports} testId="gear-report-count" className="absolute -right-2.5 -top-2" />
        </span>
      </Link>
    </div>
  )
}
