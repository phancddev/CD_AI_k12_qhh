import { BarChart3, Check, CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { HostRendererProps, PlayerRendererProps } from './shared';
import { RevealBanner } from './shared';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

const OPTION_THEMES = [
  {
    btn: 'bg-blue-600 text-white border-blue-700 hover:bg-blue-700',
    badge: 'bg-white/20 text-white',
    bar: 'bg-blue-600',
    tint: 'border-blue-200 bg-blue-50/70',
  },
  {
    btn: 'bg-emerald-700 text-white border-emerald-800 hover:bg-emerald-800',
    badge: 'bg-white/20 text-white',
    bar: 'bg-emerald-700',
    tint: 'border-emerald-200 bg-emerald-50/70',
  },
  {
    btn: 'bg-amber-400 text-slate-950 border-amber-500 hover:bg-amber-500',
    badge: 'bg-slate-950/15 text-slate-950',
    bar: 'bg-amber-400',
    tint: 'border-amber-300 bg-amber-50/80',
  },
  {
    btn: 'bg-rose-600 text-white border-rose-700 hover:bg-rose-700',
    badge: 'bg-white/20 text-white',
    bar: 'bg-rose-600',
    tint: 'border-rose-200 bg-rose-50/70',
  },
] as const;

function QuizChoices({
  options,
  selected,
  disabled,
  correctAnswer,
  onSelect,
}: {
  options: string[];
  selected?: string;
  disabled: boolean;
  correctAnswer?: string;
  onSelect: (choice: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {options.map((opt, index) => {
        const letter = LETTERS[index] || String(index + 1);
        const theme = OPTION_THEMES[index % 4];
        const isPressed = selected === opt;
        const isCorrect =
          correctAnswer !== undefined &&
          (correctAnswer === opt || correctAnswer.endsWith(`. ${opt}`));
        const hasSelection = selected !== undefined;

        return (
          <button
            key={opt}
            type="button"
            disabled={disabled}
            aria-pressed={isPressed}
            onClick={() => onSelect(opt)}
            className={cn(
              'group relative flex min-h-16 w-full items-center gap-3.5 rounded-xl border-2 p-4 text-left text-base font-semibold shadow-sm transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed',
              theme.btn,
              isPressed && 'ring-4 ring-slate-900 ring-offset-2',
              hasSelection && !isPressed && !isCorrect && 'opacity-65',
              isCorrect && 'ring-4 ring-emerald-500 ring-offset-2 opacity-100',
            )}
          >
            <span
              className={cn(
                'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-base font-extrabold',
                theme.badge,
              )}
            >
              {letter}
            </span>
            <span className="flex-1 leading-snug">{opt}</span>
            {isCorrect ? (
              <CheckCircle2
                className="h-6 w-6 shrink-0"
                strokeWidth={2.25}
                aria-hidden="true"
              />
            ) : isPressed ? (
              <Check
                className="h-5 w-5 shrink-0"
                strokeWidth={2.5}
                aria-hidden="true"
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export function SpeedQuizHost({
  activity,
  phase,
  stats,
  reveal,
  own,
  interactive,
  disabled,
  submit,
}: HostRendererProps) {
  const options = activity.options ?? [];
  const correctAnswer = reveal?.items[0]?.answer;
  const items =
    stats?.items ?? options.map((label) => ({ label, count: 0, pct: 0 }));

  return (
    <div className="space-y-5">
      {interactive && submit ? (
        <QuizChoices
          options={options}
          selected={typeof own?.choice === 'string' ? own.choice : undefined}
          disabled={Boolean(disabled) || phase !== 'ACTIVE'}
          correctAnswer={correctAnswer}
          onSelect={(choice) => submit({ choice })}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {options.map((opt, index) => {
              const theme = OPTION_THEMES[index % 4];
              const isCorrect =
                correctAnswer !== undefined &&
                (correctAnswer === opt || correctAnswer.endsWith(`. ${opt}`));
              return (
                <div
                  key={opt}
                  className={cn(
                    'flex min-h-16 items-center gap-3.5 rounded-xl border-2 p-4 text-base sm:text-lg font-semibold shadow-sm',
                    theme.btn,
                    correctAnswer && !isCorrect && 'opacity-55',
                    isCorrect && 'ring-4 ring-emerald-500 ring-offset-2',
                  )}
                >
                  <span
                    className={cn(
                      'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-base font-extrabold',
                      theme.badge,
                    )}
                  >
                    {LETTERS[index]}
                  </span>
                  <span className="flex-1 leading-snug">{opt}</span>
                  {isCorrect && (
                    <CheckCircle2
                      className="h-6 w-6 shrink-0"
                      strokeWidth={2.25}
                      aria-hidden="true"
                    />
                  )}
                </div>
              );
            })}
          </div>

          {stats && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between gap-2 text-base sm:text-lg">
                  <span className="flex items-center gap-2">
                    <BarChart3
                      className="h-5 w-5 text-primary"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>Phân bố đáp án toàn lớp</span>
                  </span>
                  <Badge variant="secondary" className="font-mono tabular-nums">
                    {stats.count} lượt nộp
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  className={cn(
                    'grid gap-3 items-end pt-2',
                    items.length === 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4',
                  )}
                >
                  {items.map((item, idx) => {
                    const theme = OPTION_THEMES[idx % 4];
                    const isCorrect =
                      correctAnswer !== undefined &&
                      (correctAnswer === item.label ||
                        correctAnswer.endsWith(`. ${item.label}`));
                    const pct = stats.count > 0 ? item.pct : 0;
                    const barHeight = Math.max(8, pct);

                    return (
                      <div
                        key={item.label}
                        className={cn(
                          'flex flex-col rounded-xl border p-3 transition-colors',
                          isCorrect
                            ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-400'
                            : theme.tint,
                        )}
                      >
                        <div className="mb-2 flex items-center justify-between gap-1">
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 font-mono text-xs font-bold text-white">
                            {LETTERS[idx] || idx + 1}
                          </span>
                          <span className="font-mono text-sm font-bold text-foreground tabular-nums">
                            {item.count} ({pct}%)
                          </span>
                        </div>
                        <div className="flex h-32 items-end justify-center rounded-lg bg-white/80 p-2 border border-border/60">
                          <div
                            className={cn(
                              'w-full max-w-[56px] rounded-t-md transition-all',
                              theme.bar,
                            )}
                            style={{ height: `${barHeight}%` }}
                            aria-hidden="true"
                          />
                        </div>
                        <p className="mt-2 line-clamp-2 text-xs font-medium text-foreground">
                          {item.label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
      <RevealBanner reveal={reveal} />
    </div>
  );
}

export function SpeedQuizPlayer({
  activity,
  own,
  reveal,
  disabled,
  submit,
}: PlayerRendererProps) {
  const options = activity.options ?? [];
  const selected = typeof own?.choice === 'string' ? own.choice : undefined;
  const correctAnswer = reveal?.items[0]?.answer;

  return (
    <div className="space-y-4">
      <QuizChoices
        options={options}
        selected={selected}
        disabled={disabled || Boolean(own)}
        correctAnswer={correctAnswer}
        onSelect={(choice) => submit({ choice })}
      />
      {own && !reveal && (
        <div
          className="flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
          role="status"
        >
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-emerald-700"
            strokeWidth={2}
            aria-hidden="true"
          />
          <span>Đã ghi nhận đáp án của bạn. Chờ giáo viên mở giải thích.</span>
        </div>
      )}
      <RevealBanner reveal={reveal} showOwnResult />
    </div>
  );
}

export const speedQuizModule = {
  Host: SpeedQuizHost,
  Player: SpeedQuizPlayer,
};
