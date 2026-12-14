import { useState } from 'react';
import { Bookmark, MapPin, Search, Star } from 'lucide-react';
import { CAMPUSES, CATEGORIES } from '../../data/sampleData';
import { BeautyStore, formatKsh } from '../../hooks/useBeautyStore';
import { ResilientImage } from '../ResilientImage';

interface ExploreViewProps {
  store: BeautyStore;
}

export function ExploreView({ store }: ExploreViewProps) {
  const [query, setQuery] = useState('');

  const filteredProviders = store.state.providers.filter((provider) => {
    const matchesCampus =
      store.campusFilter === 'All' || provider.campus === store.campusFilter;
    const matchesCategory =
      store.categoryFilter === 'All' ||
      provider.primaryCategory === store.categoryFilter ||
      provider.services.some((s) => s.category === store.categoryFilter);
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      provider.name.toLowerCase().includes(q) ||
      provider.hostelProximity.toLowerCase().includes(q) ||
      provider.services.some((s) => s.name.toLowerCase().includes(q));
    return matchesCampus && matchesCategory && matchesQuery;
  });

  return (
    <div className="px-4 pt-3 pb-24 space-y-4">
      {/* Hostel location & search */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[#5E575A]">Near your hostel</p>
            <div className="flex items-center gap-1.5 text-sm font-semibold text-[#181517] truncate">
              <MapPin className="w-3.5 h-3.5 text-[#8B1E3F] shrink-0" aria-hidden="true" />
              <span className="truncate">{store.state.studentHostel}</span>
            </div>
          </div>
          <label className="sr-only" htmlFor="phone-campus-select">
            Filter by campus
          </label>
          <select
            id="phone-campus-select"
            value={store.campusFilter}
            onChange={(e) => store.setCampusFilter(e.target.value as typeof store.campusFilter)}
            className="min-h-[44px] max-w-[140px] truncate rounded-xl border border-[#E6DFDA] bg-white px-2.5 text-xs font-medium text-[#181517] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B1E3F]"
          >
            <option value="All">All campuses</option>
            {CAMPUSES.map((campus) => (
              <option key={campus} value={campus}>
                {campus}
              </option>
            ))}
          </select>
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 text-[#5E575A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Knotless, BIAB, Mamlaka..."
            aria-label="Search providers or services"
            className="w-full min-h-[44px] pl-10 pr-3 rounded-xl bg-white border border-[#E6DFDA] text-sm text-[#181517] placeholder:text-[#8E8689] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B1E3F]"
          />
        </div>
      </div>

      {/* Category segmented filter bar */}
      <div
        className="flex items-center gap-1.5 overflow-x-auto phone-scroll py-0.5"
        role="tablist"
        aria-label="Service categories"
      >
        {CATEGORIES.map((category) => {
          const active = store.categoryFilter === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => store.setCategoryFilter(category)}
              className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B1E3F] ${
                active
                  ? 'bg-[#181517] text-white'
                  : 'bg-[#EFECE9] text-[#4B4447] hover:bg-[#E5E0DC]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Results header */}
      <div className="flex items-baseline justify-between">
        <h3 className="font-display text-lg font-semibold text-[#181517]">
          Near your campus
        </h3>
        <span className="text-xs text-[#5E575A] tabular-nums">
          {filteredProviders.length} {filteredProviders.length === 1 ? 'studio' : 'studios'}
        </span>
      </div>

      {/* Provider List */}
      {filteredProviders.length === 0 ? (
        <div className="rounded-2xl border border-[#E6DFDA] bg-white p-6 text-center space-y-2">
          <p className="text-sm font-semibold text-[#181517]">No studios match that filter</p>
          <p className="text-xs text-[#5E575A]">
            Try switching campuses or clearing your search term.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              store.setCampusFilter('All');
              store.setCategoryFilter('All');
            }}
            className="min-h-[44px] px-4 rounded-xl bg-[#8B1E3F] text-white text-xs font-semibold"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredProviders.map((provider) => {
            const minPrice = Math.min(...provider.services.map((s) => s.priceKsh));
            const minDeposit = Math.min(...provider.services.map((s) => s.depositKsh));
            const nextOpenSlot = provider.slots.find((sl) => sl.available);
            const isSaved = store.state.savedProviderIds.includes(provider.id);

            return (
              <article
                key={provider.id}
                className="rounded-2xl bg-white border border-[#E6DFDA] overflow-hidden transition-transform duration-150 active:scale-[0.99]"
              >
                <div className="relative h-40 w-full bg-[#EFECE9]">
                  <button
                    type="button"
                    onClick={() => store.setSelectedProviderId(provider.id)}
                    className="w-full h-full block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8B1E3F]"
                    aria-label={`View ${provider.name}`}
                  >
                    <ResilientImage
                      src={provider.coverImage}
                      alt={`${provider.name} studio work`}
                      fallbackTitle={provider.name}
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => store.toggleSaveProvider(provider.id)}
                    aria-label={isSaved ? `Remove ${provider.name} from saved` : `Save ${provider.name}`}
                    className="absolute top-2.5 right-2.5 min-w-[44px] min-h-[44px] rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-[#181517] shadow-sm hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B1E3F]"
                  >
                    <Bookmark
                      className={`w-4 h-4 ${isSaved ? 'fill-[#8B1E3F] text-[#8B1E3F]' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => store.setSelectedProviderId(provider.id)}
                  className="w-full text-left p-3.5 space-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8B1E3F]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-[15px] font-semibold text-[#181517] leading-snug">
                      {provider.name}
                    </h4>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#181517] shrink-0 tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-[#B45309] text-[#B45309]" aria-hidden="true" />
                      {provider.rating.toFixed(1)}
                      <span className="text-[#5E575A] font-normal">({provider.reviewCount})</span>
                    </span>
                  </div>

                  {/* Unboxed metadata with middot separators */}
                  <p className="text-xs text-[#5E575A] truncate">
                    {provider.primaryCategory} · {provider.hostelProximity}
                  </p>

                  <div className="pt-1.5 border-t border-[#F1ECE8] flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#181517] font-semibold tabular-nums">
                      From {formatKsh(minPrice)}{' '}
                      <span className="font-normal text-[#5E575A]">
                        · {formatKsh(minDeposit)} M-Pesa deposit
                      </span>
                    </span>
                    <span className="font-semibold text-[#8B1E3F] shrink-0 whitespace-nowrap">
                      {nextOpenSlot ? `${nextOpenSlot.dayLabel} ${nextOpenSlot.timeLabel}` : 'Waitlist'}
                    </span>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
