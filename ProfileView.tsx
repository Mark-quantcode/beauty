import { ArrowRight, Bookmark, MapPin, RotateCcw, Scissors, Smartphone } from 'lucide-react';
import { BeautyStore, formatKsh } from '../../hooks/useBeautyStore';

interface ProfileViewProps {
  store: BeautyStore;
}

export function ProfileView({ store }: ProfileViewProps) {
  const savedProviders = store.state.providers.filter((p) =>
    store.state.savedProviderIds.includes(p.id)
  );

  return (
    <div className="px-4 pt-3 pb-24 space-y-4">
      <div className="rounded-2xl bg-white border border-[#E6DFDA] p-4 space-y-2">
        <p className="text-[11px] font-medium text-[#5E575A]">Student account</p>
        <h2 className="font-display text-lg font-semibold text-[#181517]">
          Campus Member · {store.state.studentCampus}
        </h2>
        <div className="flex items-center gap-2 text-xs text-[#5E575A]">
          <MapPin className="w-3.5 h-3.5 text-[#8B1E3F] shrink-0" aria-hidden="true" />
          <span>{store.state.studentHostel}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#5E575A] font-mono">
          <Smartphone className="w-3.5 h-3.5 text-[#15803D] shrink-0" aria-hidden="true" />
          <span>M-Pesa: {store.state.mpesaPhone}</span>
        </div>
      </div>

      {/* Beautician Studio Switch */}
      <div className="rounded-2xl bg-[#181517] text-white p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-xs text-[#F3C6D3] font-semibold">
          <Scissors className="w-4 h-4" aria-hidden="true" />
          Are you a beautician?
        </div>
        <p className="text-xs text-[#D6CFD2] leading-relaxed">
          Preview your studio calendar, M-Pesa deposits, price list, and client reviews inside
          Beautician Studio mode.
        </p>
        <button
          type="button"
          onClick={() => store.setAppMode('beautician')}
          className="w-full min-h-[44px] rounded-xl bg-white text-[#181517] text-xs font-semibold flex items-center justify-center gap-2 hover:bg-[#FAF8F6]"
        >
          Switch to Beautician Studio
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Saved providers */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5E575A]">
          <Bookmark className="w-3.5 h-3.5 text-[#8B1E3F]" aria-hidden="true" />
          Saved studios ({savedProviders.length})
        </div>

        {savedProviders.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#E6DFDA] p-4 text-xs text-[#5E575A]">
            Bookmark braiders or nail techs you want to book after exams.
          </div>
        ) : (
          <div className="rounded-2xl bg-white border border-[#E6DFDA] divide-y divide-[#F1ECE8]">
            {savedProviders.map((prov) => (
              <button
                key={prov.id}
                type="button"
                onClick={() => store.openProviderInPhone(prov.id)}
                className="w-full text-left px-3.5 py-3 flex items-center justify-between gap-3 hover:bg-[#FAF8F6]"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#181517] truncate">{prov.name}</p>
                  <p className="text-[11px] text-[#5E575A] truncate">
                    {prov.primaryCategory} · {prov.hostelProximity}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#8B1E3F] shrink-0 tabular-nums">
                  From {formatKsh(Math.min(...prov.services.map((s) => s.priceKsh)))}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={store.resetDemoData}
        className="w-full min-h-[44px] rounded-xl border border-[#E6DFDA] bg-white text-xs font-medium text-[#5E575A] flex items-center justify-center gap-2 hover:text-[#181517]"
      >
        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
        Reset sample preview data
      </button>
    </div>
  );
}
