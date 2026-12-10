import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import PageHeader from '@/components/ui/PageHeader'
import SuspendedFormBlock from '@/components/ui/SuspendedFormBlock'
import ProfileForm from '@/components/profile/ProfileForm'
import { getOwnProfileEdit } from '@/lib/queries/settings'
import { getViewer } from '@/lib/server/viewer'
import { isOwnStorageUrl } from '@/lib/storage'
import { getOpenReportCount } from '@/lib/queries/admin'
import { openReportsLabel } from '@/lib/moderation-alert'
import { Icon } from '@/components/ui/Icon'
import CountBadge from '@/components/ui/CountBadge'
import { faShieldHalved, faUserGear, faChevronRight } from '@fortawesome/free-solid-svg-icons'
import { updateProfile } from '../actions'

export const metadata = { title: 'Edit profile' }

export default async function EditProfilePage() {
  const { userId, suspended, isAdmin } = await getViewer()
  if (!userId) redirect('/sign-in?redirectTo=/settings/profile')
  const me = await getOwnProfileEdit(userId)
  if (!me) notFound()
  // Both come from the server: is_admin RPC via getViewer(), and the count is 0 for non-admins.
  const openReports = isAdmin ? await getOpenReportCount() : 0
  return (
    <>
      <Link href={`/profile/${me.username}`} className="text-sm text-ink-2 hover:text-ink">← Back to your profile</Link>
      <div className="mt-3"><PageHeader title="Edit profile" subtitle="This is what others see on your profile." /></div>
      {suspended ? <SuspendedFormBlock action="edit your profile" reason={suspended.reason} /> : (
        <ProfileForm action={updateProfile} defaults={me} avatarIsOwn={isOwnStorageUrl(me.avatar_url)} />
      )}
      <ul className="mt-8 space-y-3" aria-label="More settings">
        {isAdmin && (
          <li>
            <Link
              href="/admin"
              className="card flex min-h-11 items-center gap-3 p-4 hover:bg-raised"
              aria-label={openReports > 0 ? `Admin, ${openReportsLabel(openReports)}` : undefined}
              data-testid="settings-admin-row"
            >
              <Icon icon={faShieldHalved} className="text-[20px] w-5 text-ink-2" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">Admin</span>
                <span className="block text-sm text-ink-2">Reports, hidden items, accounts</span>
              </span>
              <CountBadge count={openReports} testId="settings-admin-report-count" />
              <Icon icon={faChevronRight} className="text-[14px] text-ink-3" />
            </Link>
          </li>
        )}
        <li>
          <Link href="/settings/account" className="card flex min-h-11 items-center gap-3 p-4 hover:bg-raised" data-testid="settings-account-row">
            <Icon icon={faUserGear} className="text-[20px] w-5 text-ink-2" />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">Account</span>
              <span className="block text-sm text-ink-2">Sign out, your data, delete account</span>
            </span>
            <Icon icon={faChevronRight} className="text-[14px] text-ink-3" />
          </Link>
        </li>
      </ul>
    </>
  )
}
