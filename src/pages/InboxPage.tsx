import { ArrowLeft, ExternalLink, MessageCircle, Send } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AvatarBadge } from '../components/AvatarBadge'
import { BackButton } from '../components/BackButton'
import { formatPrice, formatTimeAgo } from '../constants/marketplace'
import { useMarketplace } from '../context/MarketplaceContext'
import { marketplaceService } from '../services/marketplaceService'
import type { ChatMessage } from '../types/marketplace'

const QUICK_REPLIES = [
  'Is this still available?',
  'Can we meet at the Student Union?',
  'Would you take a slightly lower offer?',
  'On my way now!',
]

export function InboxPage() {
  const { conversationId } = useParams<{ conversationId?: string }>()
  const navigate = useNavigate()
  const { user, conversations, refreshAll, notify } = useMarketplace()

  // On desktop, default to the first conversation; on mobile without :conversationId, show the list first
  const activeConversationId = conversationId ?? conversations[0]?.id ?? null
  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConversationId) ?? null,
    [activeConversationId, conversations]
  )

  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)

  const loadMessages = useCallback(async () => {
    if (!activeConversationId || !user) {
      setMessages([])
      return
    }
    const rows = await marketplaceService.getMessages(activeConversationId)
    setMessages(rows)
    await marketplaceService.markConversationRead(activeConversationId, user.id)
  }, [activeConversationId, user])

  useEffect(() => {
    void loadMessages()
  }, [loadMessages])

  useEffect(() => {
    const unsub = marketplaceService.subscribeToRealtime(() => {
      void loadMessages()
    })
    return unsub
  }, [loadMessages])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14 text-center">
        <div className="text-left">
          <BackButton />
        </div>
        <div className="minimal-card rounded-2xl p-8">
          <p className="text-4xl">💬</p>
          <h2 className="mt-3 font-display text-2xl font-bold text-[#0F172A]">
            Sign in to view your CampusWheels inbox
          </h2>
          <p className="mt-2 text-sm text-[#64748B]">
            Chat directly with student buyers and sellers in real time.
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

  async function handleSend(e?: FormEvent, presetText?: string) {
    e?.preventDefault()
    if (!activeConversationId || !user) return
    const text = (presetText ?? draft).trim()
    if (!text) return

    setSending(true)
    try {
      await marketplaceService.sendMessage(activeConversationId, user.id, text)
      if (!presetText) setDraft('')
      await loadMessages()
      await refreshAll()
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to send message', 'error')
    } finally {
      setSending(false)
    }
  }

  const otherPerson = activeConversation
    ? activeConversation.buyer_id === user.id
      ? activeConversation.seller
      : activeConversation.buyer
    : null

  const showMobileThread = Boolean(conversationId)

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <BackButton />
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0D1B2A] sm:text-3xl">
            Inbox
          </h1>
          <p className="text-xs font-medium text-[#415A77]">
            Direct student messages
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-[#778D7A]/40 bg-[#778D7A]/15 px-3 py-1 text-xs font-semibold text-[#0D1B2A]">
          <span className="h-2 w-2 rounded-full bg-[#778D7A]" />
          Live
        </span>
      </div>

      {conversations.length === 0 ? (
        <div className="minimal-card rounded-2xl p-10 text-center">
          <MessageCircle className="mx-auto h-10 w-10 text-[#64748B]" />
          <h2 className="mt-3 font-display text-lg font-bold text-[#0F172A]">
            No conversations yet
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Find an item you like and tap "Chat with Seller" to arrange a campus meetup.
          </p>
          <Link
            to="/"
            className="primary-btn mt-5 inline-flex min-h-[42px] items-center rounded-full px-5 py-2 text-sm font-semibold"
          >
            Browse Campus Feed
          </Link>
        </div>
      ) : (
        <div className="minimal-card grid min-h-[540px] overflow-hidden rounded-2xl lg:grid-cols-12">
          {/* Conversations Sidebar */}
          <aside
            className={`${
              showMobileThread ? 'hidden lg:block' : 'block'
            } border-b border-[#E2E8F0] bg-[#F8FAFC] lg:col-span-4 lg:border-r lg:border-b-0`}
          >
            <div className="border-b border-[#E2E8F0] px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#64748B]">
              Conversations ({conversations.length})
            </div>
            <div className="divide-y divide-[#E2E8F0] overflow-y-auto lg:max-h-[520px]">
              {conversations.map((conv) => {
                const partner = conv.buyer_id === user.id ? conv.seller : conv.buyer
                const isActive = conv.id === activeConversationId
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => navigate(`/inbox/${conv.id}`)}
                    className={`flex min-h-[72px] w-full cursor-pointer items-center gap-3 p-4 text-left transition ${
                      isActive
                        ? 'border-l-4 border-[#2563EB] bg-white'
                        : 'hover:bg-white/80'
                    }`}
                  >
                    <AvatarBadge profile={partner} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate font-display text-sm font-bold text-[#0F172A]">
                          {partner?.full_name ?? 'Student'}
                        </p>
                        <span className="font-price shrink-0 text-[11px] text-[#64748B]">
                          {formatTimeAgo(conv.last_message_at)}
                        </span>
                      </div>
                      <p className="truncate text-xs font-semibold text-[#2563EB]">
                        {conv.listing?.title ?? 'Campus Listing'}
                      </p>
                      <div className="mt-0.5 flex items-center justify-between gap-2">
                        <p className="truncate text-xs text-[#64748B]">{conv.last_message_text}</p>
                        {(conv.unread_count ?? 0) > 0 && (
                          <span className="font-price shrink-0 rounded-full bg-[#2563EB] px-2 py-0.5 text-[10px] font-bold text-white">
                            {conv.unread_count}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </aside>

          {/* Active Chat Pane */}
          <section
            className={`${
              showMobileThread ? 'flex' : 'hidden lg:flex'
            } flex-col bg-white lg:col-span-8`}
          >
            {activeConversation ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 sm:px-5">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label="Back to conversations"
                      onClick={() => navigate('/inbox')}
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#0F172A] lg:hidden"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <AvatarBadge profile={otherPerson} size="md" />
                    <div>
                      <p className="font-display text-sm font-bold text-[#0F172A]">
                        {otherPerson?.full_name ?? 'Campus Student'}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {otherPerson?.dorm_or_major} · {otherPerson?.campus_name}
                      </p>
                    </div>
                  </div>

                  {activeConversation.listing && (
                    <Link
                      to={`/items/${activeConversation.listing.id}`}
                      className="inline-flex min-h-[34px] items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-3.5 py-1 text-xs font-semibold text-[#0F172A] transition hover:border-[#2563EB] hover:text-[#2563EB]"
                    >
                      <span className="max-w-[150px] truncate">
                        {activeConversation.listing.title}
                      </span>
                      <span className="font-price text-[#2563EB]">
                        {formatPrice(activeConversation.listing.price)}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>

                {/* Messages */}
                <div className="flex-1 space-y-3 overflow-y-auto bg-[#F8FAFC] p-4 sm:p-5 max-h-[380px]">
                  {messages.length === 0 ? (
                    <div className="py-12 text-center text-sm text-[#64748B]">
                      Say hi to start coordinating your campus meetup.
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const mine = msg.sender_id === user.id
                      return (
                        <div
                          key={msg.id}
                          className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                              mine
                                ? 'bg-gradient-to-r from-[#0D1B2A] via-[#1B263B] to-[#415A77] text-[#F4F1DE] shadow-xs'
                                : 'border border-[#D4C4A8] bg-[#FFFEF9] text-[#0D1B2A]'
                            }`}
                          >
                            <p className="whitespace-pre-wrap">{msg.body}</p>
                            <p
                              className={`font-price mt-1 text-[10px] ${
                                mine ? 'text-slate-300' : 'text-[#64748B]'
                              }`}
                            >
                              {formatTimeAgo(msg.created_at)}
                            </p>
                          </div>
                        </div>
                      )
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Quick Reply Chips */}
                <div className="flex gap-2 overflow-x-auto border-t border-[#E2E8F0] bg-white px-4 py-2.5 no-scrollbar">
                  {QUICK_REPLIES.map((qr) => (
                    <button
                      key={qr}
                      type="button"
                      disabled={sending}
                      onClick={() => void handleSend(undefined, qr)}
                      className="min-h-[32px] shrink-0 cursor-pointer rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-semibold text-[#334155] transition hover:border-[#2563EB] hover:text-[#2563EB]"
                    >
                      {qr}
                    </button>
                  ))}
                </div>

                {/* Message Composer */}
                <form
                  onSubmit={(e) => void handleSend(e)}
                  className="flex items-center gap-2.5 border-t border-[#E2E8F0] bg-white p-3.5"
                >
                  <input
                    type="text"
                    aria-label="Message text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Write a message about pickup time or offer..."
                    className="input-clean min-h-[42px] flex-1 rounded-full px-4 py-2 text-sm font-medium"
                  />
                  <button
                    type="submit"
                    disabled={sending || !draft.trim()}
                    className="primary-btn inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-sm font-semibold disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    Send
                  </button>
                </form>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center p-8 text-sm font-medium text-[#64748B]">
                Select a conversation to view messages.
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
