import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Smartphone,
  Star,
} from 'lucide-react';
import { BeautyStore, formatKsh } from '../../hooks/useBeautyStore';
import { BookingRecord } from '../../types/beauty';
import { ResilientImage } from '../ResilientImage';

interface ProviderDetailSheetProps {
  store: BeautyStore;
  providerId: string;
}

export function ProviderDetailSheet({ store, providerId }: ProviderDetailSheetProps) {
  const provider = store.state.providers.find((p) => p.id === providerId);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    provider?.services[0]?.id ?? ''
  );
  const [selectedSlotId, setSelectedSlotId] = useState<string>(
    provider?.slots.find((sl) => sl.available)?.id ?? ''
  );
  const [mpesaPhone, setMpesaPhone] = useState<string>(store.state.mpesaPhone);
  const [phoneError, setPhoneError] = useState<string>('');
  const [step, setStep] = useState<'browse' | 'mpesa' | 'processing' | 'confirmed'>('browse');
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  if (!provider) {
    return null;
  }

  const activeService =
    provider.services.find((s) => s.id === selectedServiceId) ?? provider.services[0];
  const activeSlot = provider.slots.find((sl) => sl.id === selectedSlotId);

  const handleStartMpesa = () => {
    if (!activeService || !activeSlot) return;
    setPhoneError('');
    setStep('mpesa');
  };

  const handleConfirmMpesa = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = mpesaPhone.replace(/\D/g, '');
    if (digits.length < 9 || digits.length > 12) {
      setPhoneError('Enter a valid Kenyan mobile number (e.g. 0712 345 678).');
      return;
    }
    setPhoneError('');
    setStep('processing');
    window.setTimeout(() => {
      const created = store.confirmBookingWithMpesa({
        providerId: provider.id,
        serviceId: activeService.id,
        slotId: activeSlot!.id,
        mpesaPhone: mpesaPhone.trim(),
      });
      setConfirmedBooking(created);
      setStep('confirmed');
    }, 800);
  };

  return (
    <div className="bg-[#FAF8F6] min-h-full pb-28">
      {/* Sticky Top App Bar */}
      <div className="sticky top-0 z-20 flex items-center justify-between gap-2 px-3 h-13 bg-white/95 backdrop-blur-md border-b border-[#E6DFDA]">
        <button
          type="button"
          onClick={() => store.setSelectedProviderId(null)}
          className="min-w-[44px] min-h-[44px] -ml-1 flex items-center justify-center rounded-xl text-[#181517] hover:bg-[#F3EFEA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B1E3F]"
          aria-label="Back to providers"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </button>
        <span className="text-sm font-semibold text-[#181517] truncate">
          {provider.name}
        </span>
        <div className="w-10 shrink-0 text-right text-xs font-semibold text-[#181517] tabular-nums">
          {provider.rating.toFixed(1)} ★
        </div>
      </div>

      {step === 'confirmed' && confirmedBooking ? (
        <div className="p-4 space-y-4">
          <div className="rounded-2xl bg-white border border-[#E6DFDA] p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#15803D]/10 text-[#15803D] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#15803D]">M-Pesa Deposit Confirmed</p>
                <h3 className="font-display text-lg font-semibold text-[#181517]">
                  Slot booked with {provider.name}
                </h3>
              </div>
            </div>

            <div className="rounded-xl bg-[#FAF8F6] border border-[#E6DFDA] p-3.5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#5E575A]">Service</span>
                <span className="font-semibold text-[#181517]">{confirmedBooking.serviceName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5E575A]">Appointment</span>
                <span className="font-semibold text-[#181517]">
                  {confirmedBooking.dayLabel} · {confirmedBooking.timeLabel}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5E575A]">M-Pesa paid</span>
                <span className="font-mono font-semibold text-[#15803D] tabular-nums">
                  {formatKsh(confirmedBooking.depositPaidKsh)} ({confirmedBooking.mpesaRef})
                </span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-[#E6DFDA]">
                <span className="text-[#5E575A]">Balance at chair</span>
                <span className="font-semibold text-[#181517] tabular-nums">
                  {formatKsh(confirmedBooking.balanceDueKsh)}
                </span>
              </div>
            </div>

            <p className="text-xs text-[#5E575A]">
              This deposit has been logged automatically in your Glow Budget for this month.
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  store.setSelectedProviderId(null);
                  store.setPhoneTab('bookings');
                }}
                className="min-h-[44px] rounded-xl bg-[#181517] text-white text-xs font-semibold px-3"
              >
                View Bookings
              </button>
              <button
                type="button"
                onClick={() => {
                  store.setSelectedProviderId(null);
                  store.setPhoneTab('budget');
                }}
                className="min-h-[44px] rounded-xl border border-[#E6DFDA] bg-white text-[#181517] text-xs font-semibold px-3"
              >
                Check Glow Budget
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Gallery */}
          <div className="flex gap-2 overflow-x-auto phone-scroll px-4 pt-3">
            {provider.galleryImages.map((imgUrl, idx) => (
              <div
                key={`${provider.id}-img-${idx}`}
                className="w-60 h-40 rounded-2xl overflow-hidden shrink-0 bg-[#EFECE9] border border-[#E6DFDA]"
              >
                <ResilientImage
                  src={imgUrl}
                  alt={`${provider.name} portfolio ${idx + 1}`}
                  fallbackTitle={provider.name}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>

          {/* Bio & Hostel info */}
          <div className="px-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#181517]">
                  {provider.name}
                </h2>
                <p className="text-xs text-[#5E575A]">
                  {provider.handle} · {provider.campus}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#181517]">
              <MapPin className="w-3.5 h-3.5 text-[#8B1E3F] shrink-0" aria-hidden="true" />
              <span>{provider.hostelProximity}</span>
              <span aria-hidden="true">·</span>
              <ShieldCheck className="w-3.5 h-3.5 text-[#15803D] shrink-0" aria-hidden="true" />
              <span className="text-[#15803D]">Student Verified</span>
            </div>
            <p className="text-xs leading-relaxed text-[#4B4447]">{provider.bio}</p>
          </div>

          {step === 'mpesa' || step === 'processing' ? (
            <form onSubmit={handleConfirmMpesa} className="px-4 space-y-3">
              <div className="rounded-2xl bg-white border border-[#E6DFDA] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#15803D] inline-flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4" aria-hidden="true" />
                    Lipa na M-Pesa Deposit
                  </span>
                  <span className="text-xs font-mono text-[#5E575A]">
                    Till {provider.mpesaTill}
                  </span>
                </div>

                <div className="text-xs text-[#4B4447] space-y-1 border-y border-[#F1ECE8] py-2.5">
                  <div className="flex justify-between">
                    <span>{activeService?.name}</span>
                    <span className="font-semibold tabular-nums">
                      {formatKsh(activeService?.priceKsh ?? 0)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Time slot</span>
                    <span className="font-semibold">
                      {activeSlot?.dayLabel} · {activeSlot?.timeLabel}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#15803D] font-semibold">
                    <span>Deposit due now</span>
                    <span className="tabular-nums">
                      {formatKsh(activeService?.depositKsh ?? 0)}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="mpesa-phone-input"
                    className="block text-xs font-medium text-[#181517]"
                  >
                    Safaricom M-Pesa number for STK prompt
                  </label>
                  <input
                    id="mpesa-phone-input"
                    type="tel"
                    value={mpesaPhone}
                    onChange={(e) => setMpesaPhone(e.target.value)}
                    placeholder="0712 345 678"
                    disabled={step === 'processing'}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#D8D0CA] bg-[#FAF8F6] text-sm font-mono text-[#181517] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                  />
                  {phoneError && <p className="text-xs text-[#B91C1C]">{phoneError}</p>}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    disabled={step === 'processing'}
                    onClick={() => setStep('browse')}
                    className="min-h-[44px] rounded-xl border border-[#E6DFDA] text-xs font-semibold text-[#181517]"
                  >
                    Change slot
                  </button>
                  <button
                    type="submit"
                    disabled={step === 'processing'}
                    className="min-h-[44px] rounded-xl bg-[#15803D] text-white text-xs font-semibold px-3 hover:bg-[#166534] disabled:opacity-70"
                  >
                    {step === 'processing'
                      ? 'Sending STK...'
                      : `Pay ${formatKsh(activeService?.depositKsh ?? 0)}`}
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <>
              {/* Price list */}
              <div className="px-4 space-y-2">
                <h3 className="text-xs font-semibold text-[#5E575A]">Price list & deposits</h3>
                <div className="space-y-2">
                  {provider.services.map((service) => {
                    const selected = service.id === activeService?.id;
                    return (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => setSelectedServiceId(service.id)}
                        className={`w-full text-left rounded-2xl p-3.5 border transition-colors ${
                          selected
                            ? 'bg-white border-[#8B1E3F] ring-1 ring-[#8B1E3F]'
                            : 'bg-white border-[#E6DFDA] hover:border-[#C8BFB9]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-sm font-semibold text-[#181517]">
                            {service.name}
                          </span>
                          <span className="text-sm font-semibold text-[#181517] tabular-nums shrink-0">
                            {formatKsh(service.priceKsh)}
                          </span>
                        </div>
                        <p className="text-xs text-[#5E575A] mt-1">{service.description}</p>
                        <div className="flex items-center gap-2 text-[11px] text-[#5E575A] mt-2 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" aria-hidden="true" />
                            {service.duration}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-[#15803D]">
                            {formatKsh(service.depositKsh)} M-Pesa deposit
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time slots */}
              <div className="px-4 space-y-2">
                <h3 className="text-xs font-semibold text-[#5E575A]">Pick an open slot</h3>
                <div className="grid grid-cols-2 gap-2">
                  {provider.slots.map((slot) => {
                    const selected = slot.id === activeSlot?.id && slot.available;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        disabled={!slot.available}
                        onClick={() => setSelectedSlotId(slot.id)}
                        className={`min-h-[44px] px-3 py-2 rounded-xl border text-left transition-colors ${
                          !slot.available
                            ? 'bg-[#F3EFEA] border-[#E6DFDA] text-[#9E9699] line-through cursor-not-allowed'
                            : selected
                            ? 'bg-[#181517] border-[#181517] text-white'
                            : 'bg-white border-[#E6DFDA] text-[#181517] hover:border-[#8B1E3F]'
                        }`}
                      >
                        <div className="text-[11px] opacity-80">{slot.dayLabel}</div>
                        <div className="text-xs font-semibold tabular-nums">{slot.timeLabel}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Verified student reviews */}
              <div className="px-4 space-y-2.5">
                <h3 className="text-xs font-semibold text-[#5E575A]">
                  Student reviews ({provider.reviewCount})
                </h3>
                <div className="space-y-2.5">
                  {provider.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-2xl bg-white border border-[#E6DFDA] p-3.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#181517]">
                          {rev.authorName}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#181517] tabular-nums">
                          <Star
                            className="w-3 h-3 fill-[#B45309] text-[#B45309]"
                            aria-hidden="true"
                          />
                          {rev.rating}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#5E575A]">
                        {rev.campusTag} · {rev.serviceName} · {rev.dateLabel}
                      </p>
                      <p className="text-xs text-[#2D282A] leading-relaxed">{rev.comment}</p>
                      {rev.providerReply && (
                        <p className="text-[11px] text-[#8B1E3F] pt-1">
                          Reply: {rev.providerReply}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Sticky Bottom CTA when browsing */}
      {step === 'browse' && activeService && (
        <div className="sticky bottom-16 z-20 px-4 py-2.5 bg-gradient-to-t from-[#FAF8F6] via-[#FAF8F6] to-transparent">
          <button
            type="button"
            disabled={!activeSlot || !activeSlot.available}
            onClick={handleStartMpesa}
            className="w-full min-h-[48px] px-4 rounded-xl bg-[#8B1E3F] text-white text-xs font-semibold flex items-center justify-between shadow-lg shadow-[#8B1E3F]/15 hover:bg-[#731733] disabled:bg-[#B8B0AC] active:scale-[0.99] transition-all"
          >
            <span>
              {activeSlot && activeSlot.available
                ? `Book ${activeSlot.dayLabel} ${activeSlot.timeLabel}`
                : 'Select an open slot'}
            </span>
            <span className="tabular-nums">
              Pay {formatKsh(activeService.depositKsh)} Deposit
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
