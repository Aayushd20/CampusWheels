import { Check, Edit3, GraduationCap, Mail, MapPin, Package, ShieldCheck, Users } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AvatarBadge } from '../components/AvatarBadge'
import { BackButton } from '../components/BackButton'
import { useMarketplace } from '../context/MarketplaceContext'
import { marketplaceService } from '../services/marketplaceService'
import type { UserProfile } from '../types/marketplace'

export function UserPage() {
  const {
    user,
    listings,
    wishlistIds,
    conversations,
    isLiveSupabase,
    demoProfiles,
    switchDemoUser,
    refreshAll,
    notify,
  } = useMarketplace()

  const [editing, setEditing] = useState(false)
  const [fullName, setFullName] = useState(user?.full_name ?? '')
  const [dormOrMajor, setDormOrMajor] = useState(user?.dorm_or_major ?? '')
  const [saving, setSaving] = useState(false)
  const [campusPeers, setCampusPeers] = useState<UserProfile[]>([])

  useEffect(() => {
    if (user) {
      setFullName(user.full_name)
      setDormOrMajor(user.dorm_or_major)
    }
  }, [user])

  useEffect(() => {
    let active = true
    async function loadPeers() {
      if (!isLiveSupabase) {
        if (active) setCampusPeers(demoProfiles)
        return
      }
      if (!user) return
      try {
        const list = await marketplaceService.getAllProfiles()
        if (active) setCampusPeers(list)
      } catch {
        // Ignore if RLS restricts profile listing for non-admins
      }
    }
    void loadPeers()
    return () => {
      active = false
    }
  }, [demoProfiles, isLiveSupabase, user])

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14 text-center">
        <div className="text-left">
          <BackButton />
        </div>
        <div className="minimal-card rounded-2xl p-8">
          <GraduationCap className="mx-auto h-10 w-10 text-[#2563EB]" />
          <h2 className="mt-3 font-display text-2xl font-bold text-[#0F172A]">
            RSCOE Student Account
          </h2>
          <p className="mt-2 text-sm text-[#64748B]">
            Sign in with your RSCOE college email to view your profile and campus directory.
          </p>
          <Link
            to="/auth"
            className="primary-btn mt-5 inline-flex min-h-[42px] items-center rounded-full px-6 py-2 text-sm font-semibold"
          >
            Student Login
          </Link>
        </div>
      </div>
    )
  }

  const myListings = listings.filter((l) => l.seller_id === user.id)
  const myActiveCount = myListings.filter((l) => l.status === 'available').length
  const mySoldCount = myListings.filter((l) => l.status === 'sold').length

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault()
    if (!user) return
    if (fullName.trim().length < 2) {
      notify('Name must be at least 2 characters.', 'error')
      return
    }
    setSaving(true)
    try {
      await marketplaceService.updateCurrentProfile(user.id, {
        full_name: fullName.trim(),
        dorm_or_major: dormOrMajor.trim() || 'RSCOE Student',
      })
      await refreshAll()
      setEditing(false)
      notify('Profile updated!', 'success')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update profile', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <BackButton />
      {/* User Profile Header Card */}
      <section className="minimal-card rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <AvatarBadge profile={user} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-bold text-[#0F172A]">
                  {user.full_name}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#778D7A]/40 bg-[#778D7A]/15 px-2.5 py-0.5 text-xs font-semibold text-[#0D1B2A]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#778D7A]" />
                  {user.campus_name} Verified
                </span>
                {user.is_admin && (
                  <span className="rounded-full bg-[#0D1B2A] px-2.5 py-0.5 text-[11px] font-semibold text-[#F4F1DE]">
                    ADMIN
                  </span>
                )}
              </div>

              <p className="mt-1 flex items-center gap-1.5 text-sm text-[#475569]">
                <Mail className="h-3.5 w-3.5 text-[#64748B]" />
                {user.email}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
                <MapPin className="h-3.5 w-3.5 text-[#2563EB]" />
                {user.dorm_or_major}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 self-start rounded-full border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] transition hover:border-[#2563EB] hover:text-[#2563EB]"
          >
            <Edit3 className="h-3.5 w-3.5" />
            {editing ? 'Cancel Edit' : 'Edit Profile'}
          </button>
        </div>

        {editing && (
          <form
            onSubmit={(e) => void handleSaveProfile(e)}
            className="mt-6 grid gap-4 border-t border-[#E2E8F0] pt-5 sm:grid-cols-3 sm:items-end"
          >
            <div>
              <label
                htmlFor="user-edit-name"
                className="mb-1.5 block text-xs font-semibold text-[#475569]"
              >
                Display Name
              </label>
              <input
                id="user-edit-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="input-clean min-h-[42px] w-full rounded-xl px-3.5 py-2 text-sm font-medium"
              />
            </div>

            <div>
              <label
                htmlFor="user-edit-branch"
                className="mb-1.5 block text-xs font-semibold text-[#475569]"
              >
                Branch / Year / Hostel
              </label>
              <input
                id="user-edit-branch"
                type="text"
                value={dormOrMajor}
                onChange={(e) => setDormOrMajor(e.target.value)}
                placeholder="e.g., TE Computer · RSCOE Hostel"
                className="input-clean min-h-[42px] w-full rounded-xl px-3.5 py-2 text-sm font-medium"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="primary-btn inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-full px-5 py-2 text-sm font-semibold disabled:opacity-60"
            >
              <Check className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        )}

        {/* Quick Account Stats */}
        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#F1F5F9] pt-5 sm:grid-cols-4">
          <Link
            to="/my-listings"
            className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 transition hover:border-[#93C5FD]"
          >
            <p className="font-price text-xl font-bold text-[#1E3A8A]">{myActiveCount}</p>
            <p className="text-xs font-medium text-[#64748B]">Active Listings</p>
          </Link>
          <Link
            to="/my-listings"
            className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 transition hover:border-[#93C5FD]"
          >
            <p className="font-price text-xl font-bold text-emerald-700">{mySoldCount}</p>
            <p className="text-xs font-medium text-[#64748B]">Items Sold</p>
          </Link>
          <Link
            to="/wishlist"
            className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 transition hover:border-[#93C5FD]"
          >
            <p className="font-price text-xl font-bold text-[#2563EB]">{wishlistIds.length}</p>
            <p className="text-xs font-medium text-[#64748B]">Saved Items</p>
          </Link>
          <Link
            to="/inbox"
            className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 transition hover:border-[#93C5FD]"
          >
            <p className="font-price text-xl font-bold text-[#0284C7]">{conversations.length}</p>
            <p className="text-xs font-medium text-[#64748B]">Active Chats</p>
          </Link>
        </div>
      </section>

      {/* RSCOE Student Directory */}
      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#2563EB]" />
            <h2 className="font-display text-xl font-bold text-[#0F172A]">
              RSCOE Campus Members
            </h2>
          </div>
          <span className="font-price rounded-full border border-[#E2E8F0] bg-white px-3 py-0.5 text-xs font-semibold text-[#475569]">
            {campusPeers.length}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {campusPeers.map((peer) => {
            const peerItemCount = listings.filter(
              (l) => l.seller_id === peer.id && l.status === 'available'
            ).length
            const isSelf = peer.id === user.id
            return (
              <div
                key={peer.id}
                className={`minimal-card flex flex-col justify-between rounded-2xl p-4 ${
                  isSelf ? 'border-[#93C5FD] bg-[#EFF6FF]/40' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <AvatarBadge profile={peer} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-display text-sm font-bold text-[#0F172A]">
                        {peer.full_name}
                      </p>
                      {isSelf && (
                        <span className="rounded-full bg-[#2563EB] px-2 py-0.5 text-[10px] font-semibold text-white">
                          YOU
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-[#64748B]">{peer.email}</p>
                    <p className="mt-1 truncate text-xs font-medium text-[#475569]">
                      {peer.dorm_or_major}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#F1F5F9] pt-3">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#475569]">
                    <Package className="h-3.5 w-3.5 text-[#2563EB]" />
                    <span className="font-price">{peerItemCount}</span> active
                  </span>

                  {!isLiveSupabase && !isSelf && !peer.is_blocked && (
                    <button
                      type="button"
                      onClick={() => void switchDemoUser(peer.id)}
                      className="cursor-pointer rounded-full border border-[#D4C4A8] bg-[#F4F1DE] px-3 py-1 text-xs font-semibold text-[#0D1B2A] transition hover:border-[#0D1B2A] hover:bg-[#0D1B2A] hover:text-[#F4F1DE]"
                    >
                      Switch Account
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
