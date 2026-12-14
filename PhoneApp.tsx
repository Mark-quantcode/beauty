import {
  Calendar,
  Compass,
  Image,
  PiggyBank,
  Scissors,
  Star,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { BeautyStore } from '../hooks/useBeautyStore';
import { PhoneTab, StudioTab } from '../types/beauty';
import { BeauticianStudioView } from './app/BeauticianStudioView';
import { BookingsView } from './app/BookingsView';
import { ExploreView } from './app/ExploreView';
import { GlowBudgetView } from './app/GlowBudgetView';
import { ProfileView } from './app/ProfileView';
import { ProviderDetailSheet } from './app/ProviderDetailSheet';

interface PhoneAppProps {
  store: BeautyStore;
  isFullScreen?: boolean;
  onCloseFullScreen?: () => void;
}

const STUDENT_TABS: { id: PhoneTab; label: string; icon: typeof Compass }[] = [
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'bookings', label: 'Bookings', icon: Calendar },
  { id: 'budget', label: 'Budget', icon: PiggyBank },
  { id: 'profile', label: 'Profile', icon: User },
];

const STUDIO_TABS: { id: StudioTab; label: string; icon: typeof Calendar }[] = [
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'services', label: 'Services', icon: Image },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'earnings', label: 'Earnings', icon: Wallet },
];

export function PhoneApp({ store, isFullScreen = false, onCloseFullScreen }: PhoneAppProps) {
  const showDetail = store.appMode === 'student' && store.selectedProviderId !== null;

  return (
    <div
      className={
        isFullScreen
          ? 'w-full h-full flex flex-col bg-[#FAF8F6] text-[#181517]'
          : 'w-full max-w-[380px] mx-auto rounded-[40px] bg-[#181517] p-2.5 shadow-2xl shadow-[#181517]/20 border border-[#2D282A]'
      }
    >
      <div
        className={
          isFullScreen
            ? 'flex-1 flex flex-col overflow-hidden bg-[#FAF8F6]'
            : 'relative h-[680px] rounded-[32px] bg-[#FAF8F6] overflow-hidden flex flex-col'
        }
      >
        {/* Top Phone App Bar */}
        {!showDetail && (
          <div className="shrink-0 h-13 px-4 bg-white/90 backdrop-blur-md border-b border-[#E6DFDA] flex items-center justify-between gap-2 z-30">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-display text-base font-semibold text-[#181517] truncate">
                Nywele &amp; Ngozi
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <div className="flex items-center rounded-lg bg-[#EFECE9] p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => store.setAppMode('student')}
                  className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
                    store.appMode === 'student'
                      ? 'bg-white text-[#181517] shadow-xs'
                      : 'text-[#5E575A]'
                  }`}
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => store.setAppMode('beautician')}
                  className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap inline-flex items-center gap-1 ${
                    store.appMode === 'beautician'
                      ? 'bg-[#8B1E3F] text-white shadow-xs'
                      : 'text-[#5E575A]'
                  }`}
                >
                  <Scissors className="w-3 h-3" aria-hidden="true" />
                  Pro
                </button>
              </div>

              {isFullScreen && onCloseFullScreen && (
                <button
                  type="button"
                  onClick={onCloseFullScreen}
                  aria-label="Close full screen app"
                  className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center text-[#181517]"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Scrollable Content Viewport */}
        <div className="flex-1 overflow-y-auto phone-scroll relative">
          {showDetail ? (
            <ProviderDetailSheet store={store} providerId={store.selectedProviderId!} />
          ) : store.appMode === 'student' ? (
            <>
              {store.phoneTab === 'explore' && <ExploreView store={store} />}
              {store.phoneTab === 'bookings' && <BookingsView store={store} />}
              {store.phoneTab === 'budget' && <GlowBudgetView store={store} />}
              {store.phoneTab === 'profile' && <ProfileView store={store} />}
            </>
          ) : (
            <BeauticianStudioView store={store} />
          )}
        </div>

        {/* Fixed Bottom Tab Bar */}
        <nav
          aria-label="App navigation"
          className="shrink-0 h-16 bg-white/95 backdrop-blur-md border-t border-[#E6DFDA] grid grid-cols-4 items-center z-30"
        >
          {store.appMode === 'student'
            ? STUDENT_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = store.phoneTab === tab.id && !showDetail;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      store.setSelectedProviderId(null);
                      store.setPhoneTab(tab.id);
                    }}
                    className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8B1E3F] ${
                      active ? 'text-[#8B1E3F]' : 'text-[#5E575A] hover:text-[#181517]'
                    }`}
                  >
                    <Icon className="w-5 h-5" strokeWidth={active ? 2.25 : 1.75} aria-hidden="true" />
                    <span className="text-[11px] font-medium tracking-tight">{tab.label}</span>
                  </button>
                );
              })
            : STUDIO_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = store.studioTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => store.setStudioTab(tab.id)}
                    className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8B1E3F] ${
                      active ? 'text-[#8B1E3F]' : 'text-[#5E575A] hover:text-[#181517]'
                    }`}
                  >
                    <Icon className="w-5 h-5" strokeWidth={active ? 2.25 : 1.75} aria-hidden="true" />
                    <span className="text-[11px] font-medium tracking-tight">{tab.label}</span>
                  </button>
                );
              })}
        </nav>
      </div>
    </div>
  );
}
