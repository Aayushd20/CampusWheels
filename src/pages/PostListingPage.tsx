import { Camera, ImagePlus, MapPin, Trash2 } from 'lucide-react'
import { useEffect, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BackButton } from '../components/BackButton'
import { CATEGORIES, CONDITIONS } from '../constants/marketplace'
import { useMarketplace } from '../context/MarketplaceContext'
import { marketplaceService } from '../services/marketplaceService'
import type { ListingCategory, ListingCondition } from '../types/marketplace'

const MAX_PHOTOS = 5
const MAX_FILE_BYTES = 10 * 1024 * 1024

export function PostListingPage() {
  const { id } = useParams<{ id: string }>()
  const isEditing = Boolean(id)
  const navigate = useNavigate()
  const { user, refreshAll, notify } = useMarketplace()

  const [title, setTitle] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState<ListingCategory>('Textbooks')
  const [condition, setCondition] = useState<ListingCondition>('Like New')
  const [pickupLocation, setPickupLocation] = useState('Student Union')
  const [description, setDescription] = useState('')
  const [existingImages, setExistingImages] = useState<string[]>([])
  const [pendingFiles, setPendingFiles] = useState<File[]>([])
  const [pendingPreviews, setPendingPreviews] = useState<string[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [loadingInitial, setLoadingInitial] = useState(isEditing)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    let active = true
    async function loadExisting() {
      const item = await marketplaceService.getListingById(id!)
      if (!active) return
      if (!item) {
        notify('Listing not found', 'error')
        navigate('/')
        return
      }
      setTitle(item.title)
      setPrice(String(item.price))
      setCategory(item.category)
      setCondition(item.condition)
      setPickupLocation(item.pickup_location)
      setDescription(item.description)
      setExistingImages(item.images)
      setLoadingInitial(false)
    }
    void loadExisting()
    return () => {
      active = false
    }
  }, [id, navigate, notify])

  useEffect(() => {
    return () => {
      pendingPreviews.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [pendingPreviews])

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14 text-center">
        <div className="text-left">
          <BackButton />
        </div>
        <div className="minimal-card rounded-2xl p-8">
          <p className="text-4xl">🎓</p>
          <h2 className="mt-3 font-display text-2xl font-bold text-[#0F172A]">
            Sign in with your college email to sell
          </h2>
          <p className="mt-2 text-sm text-[#64748B]">
            Only verified students can post items on CampusWheels.
          </p>
          <Link
            to="/auth"
            className="primary-btn mt-5 inline-flex min-h-[42px] items-center rounded-full px-6 py-2 text-sm font-semibold"
          >
            Go to Student Login
          </Link>
        </div>
      </div>
    )
  }

  function addSelectedFiles(selected: File[]) {
    if (selected.length === 0) return

    const validImages = selected.filter((f) => f.type.startsWith('image/') && f.size <= MAX_FILE_BYTES)
    if (validImages.length < selected.length) {
      setError('Only image files up to 10 MB each are supported.')
    } else {
      setError(null)
    }

    const availableSlots = MAX_PHOTOS - (existingImages.length + pendingFiles.length)
    if (availableSlots <= 0 || validImages.length > availableSlots) {
      setError(`You can attach up to ${MAX_PHOTOS} photos per listing.`)
    }

    const accepted = validImages.slice(0, Math.max(0, availableSlots))
    if (accepted.length === 0) return

    setPendingFiles((prev) => [...prev, ...accepted])
    setPendingPreviews((prev) => [...prev, ...accepted.map((f) => URL.createObjectURL(f))])
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    addSelectedFiles(Array.from(e.target.files ?? []))
    e.target.value = ''
  }

  function handleDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault()
    setIsDragging(false)
    addSelectedFiles(Array.from(e.dataTransfer.files ?? []))
  }

  function removeExistingImage(idx: number) {
    setExistingImages((prev) => prev.filter((_, i) => i !== idx))
  }

  function removePendingImage(idx: number) {
    URL.revokeObjectURL(pendingPreviews[idx])
    setPendingFiles((prev) => prev.filter((_, i) => i !== idx))
    setPendingPreviews((prev) => prev.filter((_, i) => i !== idx))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!user) return
    setError(null)

    const parsedPrice = Number(price)
    if (title.trim().length < 3) {
      setError('Title must be at least 3 characters.')
      return
    }
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setError('Enter a valid price (0 for free).')
      return
    }

    setSubmitting(true)
    try {
      const newlyUploaded = await marketplaceService.uploadListingPhotos(pendingFiles, user.id)
      const allImages = [...existingImages, ...newlyUploaded]

      if (isEditing && id) {
        const updated = await marketplaceService.updateListing(id, {
          title: title.trim(),
          price: parsedPrice,
          category,
          condition,
          pickup_location: pickupLocation.trim() || 'Main Campus',
          description: description.trim(),
          images: allImages,
        })
        await refreshAll()
        notify('Listing updated!', 'success')
        navigate(`/items/${updated.id}`)
      } else {
        const created = await marketplaceService.createListing(
          {
            title: title.trim(),
            price: parsedPrice,
            category,
            condition,
            pickup_location: pickupLocation.trim() || 'Main Campus',
            description: description.trim(),
            images: allImages,
          },
          user.id
        )
        await refreshAll()
        notify('Your listing is live on campus!', 'success')
        navigate(`/items/${created.id}`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save listing')
    } finally {
      setSubmitting(false)
    }
  }

  if (loadingInitial) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="h-96 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <BackButton />
      <div className="minimal-card rounded-2xl p-6 sm:p-8">
        <div className="flex items-center justify-between gap-3 border-b border-[#F1F5F9] pb-5">
          <div>
            <span className="inline-block rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-semibold text-[#475569]">
              {isEditing ? 'Update Listing' : 'New Listing'}
            </span>
            <h1 className="mt-2 font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
              {isEditing ? 'Edit Your Item' : 'Sell Something on Campus'}
            </h1>
          </div>
          <Camera className="hidden h-8 w-8 text-[#64748B] sm:block" />
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="listing-title"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#475569]"
              >
                Item Title
              </label>
              <input
                id="listing-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., iPad Air M1 + Apple Pencil 2"
                className="input-clean min-h-[44px] w-full rounded-xl px-4 py-2.5 text-sm font-medium"
              />
            </div>

            <div>
              <label
                htmlFor="listing-price"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#475569]"
              >
                Price (0 = Free)
              </label>
              <input
                id="listing-price"
                type="number"
                required
                min={0}
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="499"
                className="input-clean font-price min-h-[44px] w-full rounded-xl px-4 py-2.5 text-sm font-semibold"
              />
            </div>
          </div>

          <div>
            <span className="mb-2.5 block text-xs font-semibold uppercase tracking-wider text-[#475569]">
              Category
            </span>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = category === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(cat.id)}
                    className={`min-h-[38px] cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                      active ? cat.pillActive : cat.pillIdle
                    }`}
                  >
                    {cat.emoji} {cat.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <span className="mb-2.5 block text-xs font-semibold uppercase tracking-wider text-[#475569]">
                Condition
              </span>
              <div className="grid grid-cols-2 gap-2">
                {CONDITIONS.map((cond) => (
                  <button
                    key={cond}
                    type="button"
                    aria-pressed={condition === cond}
                    onClick={() => setCondition(cond)}
                    className={`min-h-[40px] cursor-pointer rounded-full border px-3 py-2 text-xs font-semibold transition ${
                      condition === cond
                        ? 'border-[#0F172A] bg-[#0F172A] text-white'
                        : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#94A3B8]'
                    }`}
                  >
                    {cond}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="listing-pickup"
                className="mb-2.5 block text-xs font-semibold uppercase tracking-wider text-[#475569]"
              >
                Campus Pickup Spot
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#64748B]" />
                <input
                  id="listing-pickup"
                  type="text"
                  required
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  placeholder="e.g., Main Library Lobby"
                  className="input-clean min-h-[44px] w-full rounded-xl py-2.5 pr-4 pl-10 text-sm font-medium"
                />
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="listing-description"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#475569]"
            >
              Description
            </label>
            <textarea
              id="listing-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Share condition details, what's included, or your preferred meetup times..."
              className="input-clean w-full rounded-xl p-3.5 text-sm font-medium"
            />
          </div>

          <div>
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#475569]">
              Photos (up to {MAX_PHOTOS}, drag & drop or select)
            </span>

            <div className="flex flex-wrap gap-3">
              {existingImages.map((src, idx) => (
                <div
                  key={`ex-${idx}`}
                  className="relative h-24 w-24 overflow-hidden rounded-xl border border-[#E2E8F0]"
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    aria-label={`Remove existing photo ${idx + 1}`}
                    onClick={() => removeExistingImage(idx)}
                    className="absolute top-1.5 right-1.5 cursor-pointer rounded-full bg-white/95 p-1.5 text-rose-600 shadow-xs"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}

              {pendingPreviews.map((src, idx) => (
                <div
                  key={`new-${idx}`}
                  className="relative h-24 w-24 overflow-hidden rounded-xl border-2 border-[#2563EB]"
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    aria-label={`Remove pending photo ${idx + 1}`}
                    onClick={() => removePendingImage(idx)}
                    className="absolute top-1.5 right-1.5 cursor-pointer rounded-full bg-white/95 p-1.5 text-rose-600 shadow-xs"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}

              {existingImages.length + pendingPreviews.length < MAX_PHOTOS && (
                <label
                  onDragOver={(e) => {
                    e.preventDefault()
                    setIsDragging(true)
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`flex h-24 w-32 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed text-xs font-semibold transition ${
                    isDragging
                      ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                      : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#475569] hover:border-[#2563EB] hover:text-[#2563EB]'
                  }`}
                >
                  <ImagePlus className="h-5 w-5" />
                  Add Photo
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
            >
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="min-h-[42px] cursor-pointer rounded-full border border-[#CBD5E1] bg-white px-5 py-2 text-sm font-semibold text-[#334155] hover:bg-[#F8FAFC]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="primary-btn min-h-[42px] cursor-pointer rounded-full px-6 py-2 text-sm font-semibold disabled:opacity-60"
            >
              {submitting
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Publish Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
