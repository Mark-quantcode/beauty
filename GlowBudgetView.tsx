import { useState } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import { BeautyStore, formatKsh } from '../../hooks/useBeautyStore';
import { ServiceCategory } from '../../types/beauty';

interface GlowBudgetViewProps {
  store: BeautyStore;
}

const CATEGORY_ORDER: ServiceCategory[] = ['Nails', 'Skincare', 'Braids', 'Makeup'];

export function GlowBudgetView({ store }: GlowBudgetViewProps) {
  const [showNewGoal, setShowNewGoal] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('2500');
  const [goalCategory, setGoalCategory] = useState<ServiceCategory>('Nails');
  const [goalDate, setGoalDate] = useState('Feb 14');

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const numericTarget = Number(goalTarget);
    if (!goalTitle.trim() || !numericTarget || numericTarget < 200) return;
    store.addLookGoal({
      title: goalTitle.trim(),
      targetKsh: numericTarget,
      category: goalCategory,
      targetDateLabel: goalDate.trim() || 'Next month',
    });
    setGoalTitle('');
    setShowNewGoal(false);
  };

  return (
    <div className="px-4 pt-3 pb-24 space-y-4">
      <div className="space-y-0.5">
        <h2 className="font-display text-xl font-semibold text-[#181517]">Glow budget</h2>
        <p className="text-xs text-[#5E575A]">
          See what you spend and save for the next look.
        </p>
      </div>

      {/* Monthly spend card */}
      <div className="rounded-2xl bg-[#181517] text-white p-4 space-y-3">
        <div className="flex items-baseline justify-between">
          <span className="text-xs text-[#D6CFD2]">Spent this month</span>
          <span className="text-[11px] text-[#D6CFD2]">December</span>
        </div>
        <div className="font-display text-3xl font-semibold tabular-nums">
          {formatKsh(store.totalSpentThisMonth)}
        </div>

        {/* Visual proportion bar */}
        <div className="h-2 rounded-full bg-white/15 overflow-hidden flex">
          {CATEGORY_ORDER.map((cat) => {
            const amt = store.spendByCategory[cat];
            if (amt <= 0 || store.totalSpentThisMonth <= 0) return null;
            const pct = (amt / store.totalSpentThisMonth) * 100;
            const barColor =
              cat === 'Nails'
                ? 'bg-[#F472B6]'
                : cat === 'Skincare'
                ? 'bg-[#34D399]'
                : cat === 'Braids'
                ? 'bg-[#FBBF24]'
                : 'bg-[#A78BFA]';
            return (
              <div
                key={cat}
                style={{ width: `${pct}%` }}
                className={`${barColor} h-full`}
                title={`${cat}: ${formatKsh(amt)}`}
              />
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
          {CATEGORY_ORDER.filter((cat) => store.spendByCategory[cat] > 0).map((cat) => (
            <div key={cat} className="flex items-center justify-between text-[#ECE6E8]">
              <span>{cat}</span>
              <span className="font-mono font-medium tabular-nums">
                {formatKsh(store.spendByCategory[cat])}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Look savings goals */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-[#5E575A]">Saved for next look</h3>
          <button
            type="button"
            onClick={() => setShowNewGoal((v) => !v)}
            className="min-h-[36px] px-2.5 rounded-lg text-xs font-semibold text-[#8B1E3F] inline-flex items-center gap-1 hover:bg-[#8B1E3F]/10"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            New goal
          </button>
        </div>

        {showNewGoal && (
          <form
            onSubmit={handleCreateGoal}
            className="rounded-2xl bg-white border border-[#E6DFDA] p-3.5 space-y-2.5"
          >
            <input
              type="text"
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              placeholder="e.g. Valentine's Gel-X"
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#D8D0CA] bg-[#FAF8F6] text-xs text-[#181517]"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={200}
                step={100}
                value={goalTarget}
                onChange={(e) => setGoalTarget(e.target.value)}
                placeholder="Goal KSh"
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#D8D0CA] bg-[#FAF8F6] text-xs font-mono text-[#181517]"
                required
              />
              <select
                value={goalCategory}
                onChange={(e) => setGoalCategory(e.target.value as ServiceCategory)}
                className="w-full min-h-[44px] px-2.5 rounded-xl border border-[#D8D0CA] bg-[#FAF8F6] text-xs text-[#181517]"
              >
                {CATEGORY_ORDER.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="text"
              value={goalDate}
              onChange={(e) => setGoalDate(e.target.value)}
              placeholder="Target date (e.g. Feb 14)"
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#D8D0CA] bg-[#FAF8F6] text-xs text-[#181517]"
            />
            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#8B1E3F] text-white text-xs font-semibold"
            >
              Create Look Goal
            </button>
          </form>
        )}

        {store.state.goals.map((goal) => {
          const pct = Math.min(100, Math.round((goal.savedKsh / goal.targetKsh) * 100));
          const remaining = Math.max(0, goal.targetKsh - goal.savedKsh);
          return (
            <div
              key={goal.id}
              className="rounded-2xl bg-white border border-[#E6DFDA] p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-semibold text-[#181517]">{goal.title}</h4>
                  <p className="text-[11px] text-[#5E575A]">
                    {goal.category} · Target {goal.targetDateLabel}
                  </p>
                </div>
                <span className="text-xs font-mono font-semibold text-[#8B1E3F] tabular-nums">
                  {pct}%
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="h-2.5 rounded-full bg-[#EFECE9] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#8B1E3F] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="font-semibold text-[#181517]">
                    {formatKsh(goal.savedKsh)} saved
                  </span>
                  <span className="text-[#5E575A]">Goal {formatKsh(goal.targetKsh)}</span>
                </div>
              </div>

              {remaining === 0 ? (
                <div className="flex items-center justify-between rounded-xl bg-[#15803D]/10 px-3 py-2 text-xs text-[#15803D] font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    Goal funded! Ready to book.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      store.setCategoryFilter(goal.category);
                      store.setPhoneTab('explore');
                    }}
                    className="underline"
                  >
                    Find studio
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => store.topUpLookGoal(goal.id, 200)}
                    className="flex-1 min-h-[40px] rounded-xl border border-[#E6DFDA] bg-[#FAF8F6] text-xs font-semibold text-[#181517] hover:border-[#8B1E3F]"
                  >
                    +KSh 200
                  </button>
                  <button
                    type="button"
                    onClick={() => store.topUpLookGoal(goal.id, 500)}
                    className="flex-1 min-h-[40px] rounded-xl border border-[#E6DFDA] bg-[#FAF8F6] text-xs font-semibold text-[#181517] hover:border-[#8B1E3F]"
                  >
                    +KSh 500
                  </button>
                  <button
                    type="button"
                    onClick={() => store.topUpLookGoal(goal.id, remaining)}
                    className="flex-1 min-h-[40px] rounded-xl bg-[#15803D] text-white text-xs font-semibold"
                  >
                    Finish
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Recent spending log */}
      <div className="space-y-2">
        <h3 className="text-xs font-semibold text-[#5E575A]">Recent activity</h3>
        <div className="rounded-2xl bg-white border border-[#E6DFDA] divide-y divide-[#F1ECE8]">
          {store.state.expenses.slice(0, 5).map((exp) => (
            <div key={exp.id} className="px-3.5 py-2.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#181517] truncate">{exp.title}</p>
                <p className="text-[11px] text-[#5E575A]">
                  {exp.category} · {exp.dateLabel}
                </p>
              </div>
              <span className="text-xs font-mono font-semibold text-[#181517] shrink-0 tabular-nums">
                -{formatKsh(exp.amountKsh)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
