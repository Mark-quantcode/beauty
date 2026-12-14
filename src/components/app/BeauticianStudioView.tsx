import { useState } from 'react';
import { Calendar, CheckCircle2, ImagePlus, Plus, Star, Wallet } from 'lucide-react';
import { BeautyStore, formatKsh } from '../../hooks/useBeautyStore';
import { ServiceCategory } from '../../types/beauty';
import { ResilientImage } from '../ResilientImage';

interface BeauticianStudioViewProps {
  store: BeautyStore;
}

export function BeauticianStudioView({ store }: BeauticianStudioViewProps) {
  const studio = store.state.studioProfile;
  const provider =
    store.state.providers.find((p) => p.id === studio.providerId) ?? store.state.providers[0];

  const [showAddService, setShowAddService] = useState(false);
  const [srvName, setSrvName] = useState('');
  const [srvPrice, setSrvPrice] = useState('1800');
  const [srvDeposit, setSrvDeposit] = useState('400');
  const [srvDuration, setSrvDuration] = useState('2h');

  const [replyTargetId, setReplyTargetId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const studioBookings = store.state.bookings.filter((b) => b.providerId === provider.id);

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(srvPrice);
    const deposit = Number(srvDeposit);
    if (!srvName.trim() || !price || !deposit) return;
    store.addStudioService({
      name: srvName.trim(),
      category: studio.primaryCategory as ServiceCategory,
      duration: srvDuration.trim() || '1h 30m',
      priceKsh: price,
      depositKsh: deposit,
      description: 'Added via Beautician Studio. Instant M-Pesa deposit booking.',
    });
    setSrvName('');
    setShowAddService(false);
  };

  const handleReplySubmit = (e: React.FormEvent, reviewId: string) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    store.replyToReview(reviewId, replyText.trim());
    setReplyTargetId(null);
    setReplyText('');
  };

  return (
    <div className="px-4 pt-3 pb-24 space-y-4">
      {/* Studio summary header */}
      <div className="rounded-2xl bg-[#181517] text-white p-4 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-[#F3C6D3]">Beautician Studio</span>
          <button
            type="button"
            onClick={() => store.setAppMode('student')}
            className="text-[11px] font-semibold underline text-white"
          >
            Student view
          </button>
        </div>
        <h2 className="font-display text-lg font-semibold leading-snug">{provider.name}</h2>
        <p className="text-xs text-[#D6CFD2]">
          {provider.campus} · {provider.hostelProximity}
        </p>
      </div>

      {/* Tab content */}
      {store.studioTab === 'calendar' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#5E575A] inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#8B1E3F]" aria-hidden="true" />
              Booking calendar with deposits
            </h3>
            <span className="text-[11px] text-[#5E575A]">Tap slot to open/close</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {provider.slots.map((slot) => (
              <button
                key={slot.id}
                type="button"
                onClick={() => store.toggleStudioSlot(slot.id)}
                className={`min-h-[48px] px-3 py-2 rounded-xl border text-left transition-colors ${
                  slot.available
                    ? 'bg-white border-[#E6DFDA] text-[#181517]'
                    : 'bg-[#F3EFEA] border-[#E6DFDA] text-[#5E575A]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span>{slot.dayLabel}</span>
                  <span
                    className={`font-semibold ${
                      slot.available ? 'text-[#15803D]' : 'text-[#8B1E3F]'
                    }`}
                  >
                    {slot.available ? 'Open' : 'Booked/Off'}
                  </span>
                </div>
                <div className="text-xs font-semibold tabular-nums mt-0.5">{slot.timeLabel}</div>
              </button>
            ))}
          </div>

          <div className="space-y-2 pt-1">
            <h4 className="text-xs font-semibold text-[#5E575A]">Recent client bookings</h4>
            {studioBookings.length === 0 ? (
              <div className="rounded-2xl bg-white border border-[#E6DFDA] p-4 text-xs text-[#5E575A]">
                Book a slot as a student in Explore mode to see live M-Pesa deposit alerts appear
                here.
              </div>
            ) : (
              studioBookings.map((bk) => (
                <div
                  key={bk.id}
                  className="rounded-2xl bg-white border border-[#E6DFDA] p-3.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#181517] truncate">{bk.serviceName}</p>
                    <p className="text-[#5E575A]">
                      {bk.dayLabel} · {bk.timeLabel} · {bk.mpesaPhone}
                    </p>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <p className="font-mono font-semibold text-[#15803D]">
                      +{formatKsh(bk.depositPaidKsh)}
                    </p>
                    <p className="text-[11px] text-[#5E575A]">deposit</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {store.studioTab === 'services' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#5E575A] inline-flex items-center gap-1.5">
              <ImagePlus className="w-3.5 h-3.5 text-[#8B1E3F]" aria-hidden="true" />
              Photo gallery & price list
            </h3>
            <button
              type="button"
              onClick={() => setShowAddService((v) => !v)}
              className="min-h-[36px] px-2.5 rounded-lg text-xs font-semibold text-[#8B1E3F] inline-flex items-center gap-1 hover:bg-[#8B1E3F]/10"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add look
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto phone-scroll">
            {provider.galleryImages.map((img, i) => (
              <div
                key={`st-img-${i}`}
                className="w-36 h-24 rounded-xl overflow-hidden shrink-0 border border-[#E6DFDA] bg-[#EFECE9]"
              >
                <ResilientImage
                  src={img}
                  alt={`${provider.name} work ${i + 1}`}
                  fallbackTitle={provider.name}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>

          {showAddService && (
            <form
              onSubmit={handleAddService}
              className="rounded-2xl bg-white border border-[#E6DFDA] p-3.5 space-y-2"
            >
              <input
                type="text"
                value={srvName}
                onChange={(e) => setSrvName(e.target.value)}
                placeholder="Service name (e.g. Fulani Braids)"
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#D8D0CA] bg-[#FAF8F6] text-xs"
                required
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  value={srvPrice}
                  onChange={(e) => setSrvPrice(e.target.value)}
                  placeholder="Price"
                  className="min-h-[44px] px-2.5 rounded-xl border border-[#D8D0CA] bg-[#FAF8F6] text-xs font-mono"
                  required
                />
                <input
                  type="number"
                  value={srvDeposit}
                  onChange={(e) => setSrvDeposit(e.target.value)}
                  placeholder="Deposit"
                  className="min-h-[44px] px-2.5 rounded-xl border border-[#D8D0CA] bg-[#FAF8F6] text-xs font-mono"
                  required
                />
                <input
                  type="text"
                  value={srvDuration}
                  onChange={(e) => setSrvDuration(e.target.value)}
                  placeholder="2h"
                  className="min-h-[44px] px-2.5 rounded-xl border border-[#D8D0CA] bg-[#FAF8F6] text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-xl bg-[#8B1E3F] text-white text-xs font-semibold"
              >
                Save to Price List
              </button>
            </form>
          )}

          <div className="space-y-2">
            {provider.services.map((srv) => (
              <div
                key={srv.id}
                className="rounded-2xl bg-white border border-[#E6DFDA] p-3.5 space-y-1"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#181517]">
                  <span>{srv.name}</span>
                  <span className="tabular-nums">{formatKsh(srv.priceKsh)}</span>
                </div>
                <p className="text-[11px] text-[#5E575A] tabular-nums">
                  {srv.duration} · {formatKsh(srv.depositKsh)} M-Pesa deposit
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {store.studioTab === 'reviews' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#5E575A]">Reviews from real clients</h3>
            <span className="text-xs font-semibold text-[#181517] tabular-nums">
              {provider.rating.toFixed(1)} ★ ({provider.reviewCount})
            </span>
          </div>
          {provider.reviews.map((rev) => (
            <div
              key={rev.id}
              className="rounded-2xl bg-white border border-[#E6DFDA] p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#181517]">{rev.authorName}</span>
                <span className="inline-flex items-center gap-0.5 font-semibold tabular-nums">
                  <Star className="w-3 h-3 fill-[#B45309] text-[#B45309]" aria-hidden="true" />
                  {rev.rating}
                </span>
              </div>
              <p className="text-[11px] text-[#5E575A]">
                {rev.campusTag} · {rev.serviceName}
              </p>
              <p className="text-xs text-[#2D282A]">{rev.comment}</p>
              {rev.providerReply ? (
                <p className="text-[11px] text-[#15803D] inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                  Replied: {rev.providerReply}
                </p>
              ) : (
                <>
                  {replyTargetId === rev.id ? (
                    <form
                      onSubmit={(e) => handleReplySubmit(e, rev.id)}
                      className="flex gap-2 pt-1"
                    >
                      <input
                        type="text"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write a warm reply..."
                        className="flex-1 min-h-[40px] px-3 rounded-xl border border-[#D8D0CA] bg-[#FAF8F6] text-xs"
                      />
                      <button
                        type="submit"
                        className="min-h-[40px] px-3 rounded-xl bg-[#181517] text-white text-xs font-semibold"
                      >
                        Send
                      </button>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setReplyTargetId(rev.id)}
                      className="text-xs font-semibold text-[#8B1E3F]"
                    >
                      Reply to client
                    </button>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {store.studioTab === 'earnings' && (
        <div className="space-y-3">
          <h3 className="text-xs font-semibold text-[#5E575A] inline-flex items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
            Simple earnings view
          </h3>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-white border border-[#E6DFDA] p-3.5 space-y-1">
              <span className="text-[11px] text-[#5E575A]">This month total</span>
              <p className="font-display text-xl font-semibold text-[#181517] tabular-nums">
                {formatKsh(studio.monthlyEarningsKsh)}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#E6DFDA] p-3.5 space-y-1">
              <span className="text-[11px] text-[#5E575A]">M-Pesa deposits</span>
              <p className="font-display text-xl font-semibold text-[#15803D] tabular-nums">
                {formatKsh(studio.weeklyDepositsKsh)}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#E6DFDA] p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#5E575A]">Payout number</span>
              <span className="font-mono font-semibold text-[#181517]">{studio.mpesaPhone}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5E575A]">No-show protection</span>
              <span className="font-semibold text-[#15803D]">Deposits held upfront</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5E575A]">Booking fee</span>
              <span className="font-semibold text-[#181517]">Free profile</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
