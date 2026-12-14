import { useRef, useState } from 'react';
import { ArrowRight, Maximize2, Star } from 'lucide-react';
import { CAMPUSES, CATEGORIES, HERO_CAMPUS_IMAGE } from '../data/sampleData';
import { BeautyStore, formatKsh } from '../hooks/useBeautyStore';
import { CampusName, ServiceCategory } from '../types/beauty';
import { PhoneApp } from './PhoneApp';
import { ResilientImage } from './ResilientImage';

interface WebLandingProps {
  store: BeautyStore;
}

const WHAT_YOU_GET = [
  {
    num: '01.',
    title: 'Photo gallery and price list',
    detail: 'Show your cleanest braids, BIAB sets, or soft glam looks alongside upfront KSh rates and durations.',
  },
  {
    num: '02.',
    title: 'Booking calendar with deposits',
    detail: 'Students lock their time slot by paying a small M-Pesa deposit directly to your number, cutting no-shows.',
  },
  {
    num: '03.',
    title: 'Reviews from real clients',
    detail: 'Only students who completed a booked appointment can leave verified reviews tied to their campus.',
  },
  {
    num: '04.',
    title: 'Simple earnings view',
    detail: 'See deposits collected this week and balance due at the chair without spreadsheet guesswork.',
  },
];

export function WebLanding({ store }: WebLandingProps) {
  const phoneSectionRef = useRef<HTMLDivElement>(null);

  // Beautician onboarding form state
  const [ownerName, setOwnerName] = useState('');
  const [studioName, setStudioName] = useState('');
  const [campus, setCampus] = useState<CampusName>('UoN Main & Mamlaka');
  const [hostelProximity, setHostelProximity] = useState('');
  const [primaryCategory, setPrimaryCategory] = useState<ServiceCategory>('Braids');
  const [mpesaPhone, setMpesaPhone] = useState('');
  const [firstServiceName, setFirstServiceName] = useState('');
  const [firstServicePrice, setFirstServicePrice] = useState('1800');
  const [firstServiceDeposit, setFirstServiceDeposit] = useState('400');
  const [formError, setFormError] = useState('');
  const [createdStudioNotice, setCreatedStudioNotice] = useState('');

  const focusPhone = () => {
    if (window.innerWidth < 1024) {
      store.setFullAppOpen(true);
      return;
    }
    phoneSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleOpenProviderInPhone = (providerId: string) => {
    store.openProviderInPhone(providerId);
    focusPhone();
  };

  const handleBeauticianSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerName.trim() || !studioName.trim() || !hostelProximity.trim() || !firstServiceName.trim()) {
      setFormError('Fill in your studio name, hostel landmark, and opening service.');
      return;
    }
    const digits = mpesaPhone.replace(/\D/g, '');
    if (digits.length < 9) {
      setFormError('Enter a valid Safaricom M-Pesa number for slot deposits.');
      return;
    }
    const price = Number(firstServicePrice);
    const deposit = Number(firstServiceDeposit);
    if (!price || price < 200 || !deposit || deposit < 50 || deposit >= price) {
      setFormError('Check your service price and deposit amount (deposit must be less than price).');
      return;
    }

    setFormError('');
    store.createBeauticianProfile({
      ownerName: ownerName.trim(),
      studioName: studioName.trim(),
      campus,
      hostelProximity: hostelProximity.trim(),
      primaryCategory,
      mpesaPhone: mpesaPhone.trim(),
      firstServiceName: firstServiceName.trim(),
      firstServicePrice: price,
      firstServiceDeposit: deposit,
    });
    setCreatedStudioNotice(`${studioName.trim()} is now live in the phone preview and campus directory.`);
    setOwnerName('');
    setStudioName('');
    setHostelProximity('');
    setMpesaPhone('');
    setFirstServiceName('');
    focusPhone();
  };

  const webFilteredProviders = store.state.providers.filter((provider) => {
    const matchesCampus =
      store.campusFilter === 'All' || provider.campus === store.campusFilter;
    const matchesCategory =
      store.categoryFilter === 'All' ||
      provider.primaryCategory === store.categoryFilter ||
      provider.services.some((s) => s.category === store.categoryFilter);
    return matchesCampus && matchesCategory;
  });

  const primaryGoal = store.state.goals[0];
  const goalPct = primaryGoal
    ? Math.min(100, Math.round((primaryGoal.savedKsh / primaryGoal.targetKsh) * 100))
    : 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F6] text-[#181517]">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#FAF8F6]/90 backdrop-blur-md border-b border-[#E6DFDA]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-tight text-[#181517] whitespace-nowrap shrink-0"
          >
            Nywele &amp; Ngozi
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5E575A]"
          >
            <a
              href="#near-campus"
              className="hover:text-[#181517] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Near Campus
            </a>
            <a
              href="#glow-budget"
              className="hover:text-[#181517] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Glow Budget
            </a>
            <a
              href="#for-beauticians"
              className="hover:text-[#181517] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              For Beauticians
            </a>
            <button
              type="button"
              onClick={() => store.setFullAppOpen(true)}
              className="hover:text-[#181517] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Full App
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                store.setAppMode('student');
                store.setPhoneTab('explore');
                store.setSelectedProviderId(null);
                focusPhone();
              }}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#8B1E3F] text-white text-sm font-semibold hover:bg-[#731733] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B1E3F] focus-visible:ring-offset-2"
            >
              Book a Look
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split */}
        <section className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            {/* Left Editorial Proposition */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
              <div className="space-y-6">
                <p className="text-sm font-medium text-[#8B1E3F]">
                  Campus beauty, booked · Nairobi &amp; Juja hostels
                </p>

                <h1 className="font-display text-[clamp(2.35rem,4.2vw,3.75rem)] font-semibold leading-[1.08] tracking-tight text-[#181517] text-balance max-w-2xl">
                  Find a braider, nail tech or makeup artist near your hostel.
                </h1>

                <p className="text-base sm:text-lg text-[#4B4447] leading-relaxed max-w-xl">
                  Book a slot, pay a small deposit with M-Pesa, and save for your next look.
                  Preview with sample providers and tap around inside the phone.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => store.setFullAppOpen(true)}
                    className="min-h-[48px] px-6 py-3 rounded-xl bg-[#181517] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#2D282A] transition-colors whitespace-nowrap"
                  >
                    Open Interactive App
                    <Maximize2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <a
                    href="#for-beauticians"
                    className="min-h-[48px] px-4 py-3 text-sm font-semibold text-[#181517] hover:text-[#8B1E3F] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    Are you a beautician?
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Grounded Editorial Visual Card */}
              <div className="rounded-2xl overflow-hidden border border-[#E6DFDA] bg-white">
                <div className="aspect-[16/9] w-full bg-[#EFECE9] relative">
                  <ResilientImage
                    src={HERO_CAMPUS_IMAGE}
                    alt="University students with fresh braids walking across a sunlit Nairobi campus"
                    fallbackTitle="Campus beauty near your hostel"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5E575A] border-t border-[#E6DFDA]">
                  <span>Preview with sample providers · Tap around inside the phone</span>
                  <span className="font-mono font-medium text-[#15803D]">
                    M-Pesa deposits from KSh 200
                  </span>
                </div>
              </div>
            </div>

            {/* Right Interactive Phone Preview */}
            <div
              ref={phoneSectionRef}
              className="lg:col-span-5 flex flex-col items-center justify-center space-y-4"
            >
              <div className="flex items-center gap-2 text-xs font-medium text-[#5E575A]">
                <button
                  type="button"
                  onClick={() => {
                    store.setAppMode('student');
                    store.setSelectedProviderId(null);
                    store.setPhoneTab('explore');
                  }}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    store.appMode === 'student' && store.phoneTab === 'explore'
                      ? 'bg-[#181517] text-white'
                      : 'bg-[#EFECE9] text-[#4B4447] hover:text-[#181517]'
                  }`}
                >
                  Sample Providers
                </button>
                <button
                  type="button"
                  onClick={() => {
                    store.setAppMode('student');
                    store.setSelectedProviderId(null);
                    store.setPhoneTab('budget');
                  }}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    store.appMode === 'student' && store.phoneTab === 'budget'
                      ? 'bg-[#181517] text-white'
                      : 'bg-[#EFECE9] text-[#4B4447] hover:text-[#181517]'
                  }`}
                >
                  Glow Budget
                </button>
                <button
                  type="button"
                  onClick={() => store.setAppMode('beautician')}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    store.appMode === 'beautician'
                      ? 'bg-[#8B1E3F] text-white'
                      : 'bg-[#EFECE9] text-[#4B4447] hover:text-[#181517]'
                  }`}
                >
                  Beautician Studio
                </button>
              </div>

              <PhoneApp store={store} />
            </div>
          </div>
        </section>

        {/* Section 1: Near Your Campus */}
        <section
          id="near-campus"
          className="border-t border-[#E6DFDA] bg-white py-16 lg:py-20"
        >
          <div className="max-w-7xl mx-auto px-6 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181517] text-balance">
                  Near your campus
                </h2>
                <p className="text-base text-[#5E575A]">
                  Trusted by students, rated by students. Select any studio to test booking a slot
                  and paying a deposit inside the phone.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {CATEGORIES.map((cat) => {
                  const active = store.categoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => store.setCategoryFilter(cat)}
                      className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#181517] text-white'
                          : 'bg-[#F5F2EE] text-[#4B4447] hover:bg-[#EAE4DE]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Campus selector tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-[#EFECE9]">
              {(['All', ...CAMPUSES] as const).map((camp) => {
                const active = store.campusFilter === camp;
                return (
                  <button
                    key={camp}
                    type="button"
                    onClick={() => store.setCampusFilter(camp)}
                    className={`min-h-[44px] px-3.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-[#8B1E3F] text-[#8B1E3F]'
                        : 'border-transparent text-[#5E575A] hover:text-[#181517]'
                    }`}
                  >
                    {camp === 'All' ? 'All Campuses' : camp}
                  </button>
                );
              })}
            </div>

            {/* Provider cards grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {webFilteredProviders.map((provider) => {
                const minPrice = Math.min(...provider.services.map((s) => s.priceKsh));
                const minDeposit = Math.min(...provider.services.map((s) => s.depositKsh));
                const featuredReview = provider.reviews[0];
                return (
                  <article
                    key={provider.id}
                    className="rounded-2xl border border-[#E6DFDA] bg-[#FAF8F6] overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[4/3] w-full bg-[#EFECE9]">
                      <ResilientImage
                        src={provider.coverImage}
                        alt={`${provider.name} studio`}
                        fallbackTitle={provider.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-lg font-semibold text-[#181517]">
                            {provider.name}
                          </h3>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#181517] shrink-0 tabular-nums pt-1">
                            <Star
                              className="w-3.5 h-3.5 fill-[#B45309] text-[#B45309]"
                              aria-hidden="true"
                            />
                            {provider.rating.toFixed(1)} ({provider.reviewCount})
                          </span>
                        </div>

                        <p className="text-xs text-[#5E575A]">
                          {provider.primaryCategory} · {provider.campus} · {provider.hostelProximity}
                        </p>

                        <p className="text-sm text-[#4B4447] leading-relaxed">
                          {provider.bio}
                        </p>

                        {featuredReview && (
                          <p className="text-xs text-[#5E575A] pt-2 border-t border-[#E6DFDA]">
                            “{featuredReview.comment}” — {featuredReview.authorName},{' '}
                            {featuredReview.campusTag}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-[#E6DFDA] flex items-center justify-between gap-3">
                        <div className="text-xs tabular-nums">
                          <p className="font-semibold text-[#181517]">
                            From {formatKsh(minPrice)}
                          </p>
                          <p className="text-[#15803D] font-medium">
                            {formatKsh(minDeposit)} M-Pesa deposit
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleOpenProviderInPhone(provider.id)}
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#181517] text-white text-xs font-semibold hover:bg-[#8B1E3F] transition-colors whitespace-nowrap shrink-0"
                        >
                          Preview &amp; Book
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 2: Glow Budget */}
        <section
          id="glow-budget"
          className="border-t border-[#E6DFDA] bg-[#FAF8F6] py-16 lg:py-20"
        >
          <div className="max-w-7xl mx-auto px-6 space-y-10">
            <div className="max-w-xl space-y-2">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181517] text-balance">
                Glow budget
              </h2>
              <p className="text-base text-[#5E575A]">
                See what you spend and save for the next look. Every booking deposit or M-Pesa
                top-up syncs live with the phone app.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Monthly Spending Card */}
              <div className="lg:col-span-5 rounded-2xl bg-[#181517] text-white p-8 flex flex-col justify-between space-y-8">
                <div className="space-y-2">
                  <p className="text-sm text-[#D6CFD2]">Spent this month</p>
                  <p className="font-display text-5xl font-semibold tabular-nums">
                    {formatKsh(store.totalSpentThisMonth)}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2.5 border-t border-white/15 pt-5">
                    {(['Nails', 'Skincare', 'Braids', 'Makeup'] as ServiceCategory[])
                      .filter((cat) => store.spendByCategory[cat] > 0)
                      .map((cat) => (
                        <div
                          key={cat}
                          className="flex items-center justify-between text-sm text-[#EFEAE8]"
                        >
                          <span>{cat}</span>
                          <span className="font-mono font-medium tabular-nums">
                            {formatKsh(store.spendByCategory[cat])}
                          </span>
                        </div>
                      ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      store.setAppMode('student');
                      store.setSelectedProviderId(null);
                      store.setPhoneTab('budget');
                      focusPhone();
                    }}
                    className="w-full min-h-[44px] rounded-xl bg-white text-[#181517] text-xs font-semibold hover:bg-[#EFECE9] transition-colors"
                  >
                    Open Glow Budget in Phone
                  </button>
                </div>
              </div>

              {/* Savings Goal Card */}
              <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E6DFDA] p-8 flex flex-col justify-between space-y-6">
                {primaryGoal && (
                  <>
                    <div className="space-y-2">
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="font-display text-2xl font-semibold text-[#181517]">
                          {primaryGoal.title}
                        </h3>
                        <span className="font-mono text-sm font-semibold text-[#8B1E3F] tabular-nums">
                          {goalPct}% funded
                        </span>
                      </div>
                      <p className="text-sm text-[#5E575A]">
                        Set aside small amounts from your allowance via M-Pesa before semester
                        opening week.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="h-3.5 rounded-full bg-[#EFECE9] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#8B1E3F] transition-all duration-300"
                          style={{ width: `${goalPct}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-sm tabular-nums">
                        <span className="font-semibold text-[#181517]">
                          {formatKsh(primaryGoal.savedKsh)} saved
                        </span>
                        <span className="text-[#5E575A]">
                          Goal {formatKsh(primaryGoal.targetKsh)}
                        </span>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#EFECE9] flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-[#5E575A]">
                        Test adding to your {primaryGoal.title} fund:
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => store.topUpLookGoal(primaryGoal.id, 200)}
                          className="min-h-[44px] px-4 rounded-xl border border-[#E6DFDA] bg-[#FAF8F6] text-xs font-semibold text-[#181517] hover:border-[#8B1E3F]"
                        >
                          +KSh 200
                        </button>
                        <button
                          type="button"
                          onClick={() => store.topUpLookGoal(primaryGoal.id, 500)}
                          className="min-h-[44px] px-4 rounded-xl border border-[#E6DFDA] bg-[#FAF8F6] text-xs font-semibold text-[#181517] hover:border-[#8B1E3F]"
                        >
                          +KSh 500
                        </button>
                        <button
                          type="button"
                          onClick={() => store.topUpLookGoal(primaryGoal.id, 1400)}
                          className="min-h-[44px] px-4 rounded-xl bg-[#15803D] text-white text-xs font-semibold hover:bg-[#166534]"
                        >
                          Reach Goal
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Are You a Beautician? */}
        <section
          id="for-beauticians"
          className="border-t border-[#E6DFDA] bg-white py-16 lg:py-20"
        >
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              {/* Left: What You Get */}
              <div className="lg:col-span-6 space-y-8">
                <div className="space-y-3">
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181517] text-balance">
                    Are you a beautician?
                  </h2>
                  <p className="text-base text-[#5E575A]">
                    Open a free profile and start taking bookings. Built for campus braiders, nail
                    techs, lash artists, and estheticians.
                  </p>
                </div>

                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-[#181517] pb-3">What you get</h3>
                  <div className="divide-y divide-[#EFECE9] border-y border-[#EFECE9]">
                    {WHAT_YOU_GET.map((item) => (
                      <div key={item.num} className="py-4 flex items-baseline gap-4">
                        <span className="font-mono text-xs font-semibold text-[#8B1E3F] shrink-0">
                          {item.num}
                        </span>
                        <div className="space-y-1">
                          <h4 className="text-base font-semibold text-[#181517]">{item.title}</h4>
                          <p className="text-sm text-[#5E575A] leading-relaxed">{item.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    store.setAppMode('beautician');
                    store.setStudioTab('calendar');
                    focusPhone();
                  }}
                  className="min-h-[48px] px-5 py-3 rounded-xl border border-[#181517] text-sm font-semibold text-[#181517] hover:bg-[#181517] hover:text-white transition-colors inline-flex items-center gap-2"
                >
                  Preview Beautician Studio in Phone
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Right: Free Beautician Onboarding Form */}
              <div className="lg:col-span-6">
                <form
                  onSubmit={handleBeauticianSubmit}
                  className="rounded-2xl border border-[#E6DFDA] bg-[#FAF8F6] p-6 sm:p-8 space-y-4"
                >
                  <div className="space-y-1">
                    <h3 className="font-display text-2xl font-semibold text-[#181517]">
                      Open your free studio profile
                    </h3>
                    <p className="text-xs text-[#5E575A]">
                      Creates a live sample profile you can manage immediately inside the phone.
                    </p>
                  </div>

                  {createdStudioNotice && (
                    <div className="rounded-xl bg-[#15803D]/10 border border-[#15803D]/30 px-4 py-3 text-xs font-medium text-[#15803D]">
                      {createdStudioNotice}
                    </div>
                  )}

                  {formError && (
                    <div className="rounded-xl bg-[#B91C1C]/10 border border-[#B91C1C]/30 px-4 py-3 text-xs font-medium text-[#B91C1C]">
                      {formError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label htmlFor="b-owner" className="block text-xs font-medium text-[#181517]">
                        Your name
                      </label>
                      <input
                        id="b-owner"
                        type="text"
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        placeholder="e.g. Muthoni Njeri"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D8D0CA] bg-white text-sm text-[#181517]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="b-studio" className="block text-xs font-medium text-[#181517]">
                        Studio or brand name
                      </label>
                      <input
                        id="b-studio"
                        type="text"
                        value={studioName}
                        onChange={(e) => setStudioName(e.target.value)}
                        placeholder="e.g. Kilele Braids & Nails"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D8D0CA] bg-white text-sm text-[#181517]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label htmlFor="b-campus" className="block text-xs font-medium text-[#181517]">
                        Campus area
                      </label>
                      <select
                        id="b-campus"
                        value={campus}
                        onChange={(e) => setCampus(e.target.value as CampusName)}
                        className="w-full min-h-[44px] px-3 rounded-xl border border-[#D8D0CA] bg-white text-sm text-[#181517]"
                      >
                        {CAMPUSES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="b-cat" className="block text-xs font-medium text-[#181517]">
                        Primary specialty
                      </label>
                      <select
                        id="b-cat"
                        value={primaryCategory}
                        onChange={(e) => setPrimaryCategory(e.target.value as ServiceCategory)}
                        className="w-full min-h-[44px] px-3 rounded-xl border border-[#D8D0CA] bg-white text-sm text-[#181517]"
                      >
                        <option value="Braids">Braids</option>
                        <option value="Nails">Nails</option>
                        <option value="Makeup">Makeup</option>
                        <option value="Skincare">Skincare</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label htmlFor="b-hostel" className="block text-xs font-medium text-[#181517]">
                        Near which hostel or gate?
                      </label>
                      <input
                        id="b-hostel"
                        type="text"
                        value={hostelProximity}
                        onChange={(e) => setHostelProximity(e.target.value)}
                        placeholder="e.g. 2 min walk from Gate C"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D8D0CA] bg-white text-sm text-[#181517]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="b-mpesa" className="block text-xs font-medium text-[#181517]">
                        M-Pesa number for deposits
                      </label>
                      <input
                        id="b-mpesa"
                        type="tel"
                        value={mpesaPhone}
                        onChange={(e) => setMpesaPhone(e.target.value)}
                        placeholder="0722 000 111"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D8D0CA] bg-white text-sm font-mono text-[#181517]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div className="sm:col-span-1 space-y-1">
                      <label htmlFor="b-srv" className="block text-xs font-medium text-[#181517]">
                        First service
                      </label>
                      <input
                        id="b-srv"
                        type="text"
                        value={firstServiceName}
                        onChange={(e) => setFirstServiceName(e.target.value)}
                        placeholder="Knotless Bob"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D8D0CA] bg-white text-sm text-[#181517]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="b-price" className="block text-xs font-medium text-[#181517]">
                        Price (KSh)
                      </label>
                      <input
                        id="b-price"
                        type="number"
                        min={200}
                        value={firstServicePrice}
                        onChange={(e) => setFirstServicePrice(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D8D0CA] bg-white text-sm font-mono text-[#181517]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="b-dep" className="block text-xs font-medium text-[#181517]">
                        Deposit (KSh)
                      </label>
                      <input
                        id="b-dep"
                        type="number"
                        min={50}
                        value={firstServiceDeposit}
                        onChange={(e) => setFirstServiceDeposit(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D8D0CA] bg-white text-sm font-mono text-[#181517]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-[48px] rounded-xl bg-[#8B1E3F] text-white text-sm font-semibold hover:bg-[#731733] transition-colors"
                  >
                    Create Free Profile &amp; Open Studio
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E6DFDA] bg-[#FAF8F6] py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5E575A]">
          <div className="space-y-1">
            <span className="font-display text-base font-semibold text-[#181517]">
              Nywele &amp; Ngozi
            </span>
            <p>Campus beauty, booked · Sample preview with M-Pesa deposit simulation.</p>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <a href="#near-campus" className="hover:text-[#181517]">
              Near Campus
            </a>
            <a href="#glow-budget" className="hover:text-[#181517]">
              Glow Budget
            </a>
            <a href="#for-beauticians" className="hover:text-[#181517]">
              Beauticians
            </a>
            <button
              type="button"
              onClick={store.resetDemoData}
              className="hover:text-[#181517] underline underline-offset-4"
            >
              Reset sample data
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
