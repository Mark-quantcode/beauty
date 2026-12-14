import { useState } from 'react';
import { Calendar, CheckCircle2, MapPin, Star } from 'lucide-react';
import { BeautyStore, formatKsh } from '../../hooks/useBeautyStore';
import { ResilientImage } from '../ResilientImage';

interface BookingsViewProps {
  store: BeautyStore;
}

export function BookingsView({ store }: BookingsViewProps) {
  const [reviewingBookingId, setReviewingBookingId] = useState<string | null>(null);
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>('');

  const handleReviewSubmit = (
    e: React.FormEvent,
    bookingId: string,
    providerId: string,
    serviceName: string
  ) => {
    e.preventDefault();
    if (!comment.trim()) return;
    store.submitStudentReview({
      bookingId,
      providerId,
      rating,
      comment: comment.trim(),
      serviceName,
    });
    setReviewingBookingId(null);
    setComment('');
    setRating(5);
  };

  return (
    <div className="px-4 pt-3 pb-24 space-y-4">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-xl font-semibold text-[#181517]">Your bookings</h2>
        <span className="text-xs text-[#5E575A] tabular-nums">
          {store.state.bookings.length} total
        </span>
      </div>

      {store.state.bookings.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E6DFDA] p-6 text-center space-y-3">
          <Calendar className="w-6 h-6 mx-auto text-[#8B1E3F]" aria-hidden="true" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#181517]">No appointments booked yet</p>
            <p className="text-xs text-[#5E575A]">
              Pick a braider, nail tech, or makeup artist near your hostel and pay a small deposit
              with M-Pesa.
            </p>
          </div>
          <button
            type="button"
            onClick={() => store.setPhoneTab('explore')}
            className="min-h-[44px] px-4 rounded-xl bg-[#8B1E3F] text-white text-xs font-semibold"
          >
            Browse near campus
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {store.state.bookings.map((bk) => {
            const isReviewOpen = reviewingBookingId === bk.id;
            return (
              <div
                key={bk.id}
                className="rounded-2xl bg-white border border-[#E6DFDA] p-3.5 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-[#EFECE9]">
                    <ResilientImage
                      src={bk.providerImage}
                      alt={bk.providerName}
                      fallbackTitle={bk.providerName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#181517] truncate">
                        {bk.serviceName}
                      </h3>
                      <span
                        className={`text-[11px] font-semibold shrink-0 ${
                          bk.status === 'Confirmed'
                            ? 'text-[#15803D]'
                            : bk.status === 'Completed'
                            ? 'text-[#181517]'
                            : 'text-[#B91C1C]'
                        }`}
                      >
                        {bk.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#5E575A] truncate">{bk.providerName}</p>
                    <p className="text-xs text-[#5E575A] inline-flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3 text-[#8B1E3F] shrink-0" aria-hidden="true" />
                      {bk.hostelProximity}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-[#FAF8F6] px-3 py-2 text-xs flex items-center justify-between gap-2 tabular-nums">
                  <span className="font-medium text-[#181517]">
                    {bk.dayLabel} · {bk.timeLabel}
                  </span>
                  <span className="text-[#5E575A]">
                    Paid {formatKsh(bk.depositPaidKsh)} · Bal {formatKsh(bk.balanceDueKsh)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px] text-[#5E575A]">
                  <span className="font-mono">M-Pesa: {bk.mpesaRef}</span>
                  <div className="flex items-center gap-2">
                    {bk.status === 'Confirmed' && (
                      <>
                        <button
                          type="button"
                          onClick={() => store.updateBookingStatus(bk.id, 'Completed')}
                          className="min-h-[36px] px-2.5 rounded-lg bg-[#181517] text-white font-semibold"
                        >
                          Mark Done
                        </button>
                        <button
                          type="button"
                          onClick={() => store.updateBookingStatus(bk.id, 'Cancelled')}
                          className="min-h-[36px] px-2.5 rounded-lg border border-[#E6DFDA] text-[#5E575A] font-medium"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                    {bk.status === 'Completed' && !bk.reviewed && (
                      <button
                        type="button"
                        onClick={() => setReviewingBookingId(isReviewOpen ? null : bk.id)}
                        className="min-h-[36px] px-3 rounded-lg bg-[#8B1E3F] text-white font-semibold"
                      >
                        Leave Review
                      </button>
                    )}
                    {bk.reviewed && (
                      <span className="inline-flex items-center gap-1 text-[#15803D] font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Reviewed
                      </span>
                    )}
                  </div>
                </div>

                {isReviewOpen && (
                  <form
                    onSubmit={(e) =>
                      handleReviewSubmit(e, bk.id, bk.providerId, bk.serviceName)
                    }
                    className="pt-2 border-t border-[#E6DFDA] space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#181517]">Rate your visit</span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((starVal) => (
                          <button
                            key={starVal}
                            type="button"
                            onClick={() => setRating(starVal)}
                            aria-label={`Rate ${starVal} stars`}
                            className="p-1"
                          >
                            <Star
                              className={`w-4 h-4 ${
                                starVal <= rating
                                  ? 'fill-[#B45309] text-[#B45309]'
                                  : 'text-[#D8D0CA]'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      rows={2}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="How were the parts, neatness, and studio vibe?"
                      className="w-full rounded-xl border border-[#D8D0CA] bg-[#FAF8F6] p-2.5 text-xs text-[#181517] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B1E3F]"
                    />
                    <button
                      type="submit"
                      className="w-full min-h-[44px] rounded-xl bg-[#8B1E3F] text-white text-xs font-semibold"
                    >
                      Post Student Review
                    </button>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
