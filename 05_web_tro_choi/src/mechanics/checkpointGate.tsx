import {
  AlertTriangle,
  BarChart3,
  Check,
  CheckCircle2,
  OctagonX,
  ShieldCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { HostRendererProps, PlayerRendererProps } from './shared';
import { OptionBars, RevealBanner } from './shared';

const GATE_STYLES = [
  {
    Icon: CheckCircle2,
    btn: 'bg-emerald-700 text-white border-emerald-800 hover:bg-emerald-800',
    iconBg: 'bg-white/20 text-white',
  },
  {
    Icon: AlertTriangle,
    btn: 'bg-amber-400 text-slate-950 border-amber-500 hover:bg-amber-500',
    iconBg: 'bg-slate-950/15 text-slate-950',
  },
  {
    Icon: OctagonX,
    btn: 'bg-rose-600 text-white border-rose-700 hover:bg-rose-700',
    iconBg: 'bg-white/20 text-white',
  },
  {
    Icon: ShieldCheck,
    btn: 'bg-blue-600 text-white border-blue-700 hover:bg-blue-700',
    iconBg: 'bg-white/20 text-white',
  },
] as const;

function GateChoices({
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
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {options.map((opt, index) => {
        const style = GATE_STYLES[index % 4];
        const Icon = style.Icon;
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
              'flex min-h-16 w-full items-center gap-3.5 rounded-xl border-2 p-4 text-left text-base font-bold shadow-sm transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed',
              style.btn,
              isPressed && 'ring-4 ring-slate-900 ring-offset-2',
              hasSelection && !isPressed && !isCorrect && 'opacity-65',
              isCorrect && 'ring-4 ring-emerald-500 ring-offset-2 opacity-100',
            )}
          >
            <span
              className={cn(
                'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                style.iconBg,
              )}
            >
              <Icon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="flex-1 leading-snug">{opt}</span>
            {isPressed && (
              <Check className="h-5 w-5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
            )}
          </button>
        );
      })}
    </div>
  );
}

export function CheckpointGateHost({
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
        <GateChoices
          options={options}
          selected={typeof own?.choice === 'string' ? own.choice : undefined}
          disabled={Boolean(disabled) || phase !== 'ACTIVE'}
          correctAnswer={correctAnswer}
          onSelect={(choice) => submit({ choice })}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {options.map((opt, index) => {
              const style = GATE_STYLES[index % 4];
              const Icon = style.Icon;
              const isCorrect =
                correctAnswer !== undefined &&
                (correctAnswer === opt || correctAnswer.endsWith(`. ${opt}`));

              return (
                <div
                  key={opt}
                  className={cn(
                    'flex min-h-16 items-center gap-3.5 rounded-xl border-2 p-4 text-base sm:text-lg font-bold shadow-sm',
                    style.btn,
                    correctAnswer && !isCorrect && 'opacity-55',
                    isCorrect && 'ring-4 ring-emerald-500 ring-offset-2',
                  )}
                >
                  <span
                    className={cn(
                      'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                      style.iconBg,
                    )}
                  >
                    <Icon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className="flex-1 leading-snug">{opt}</span>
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
                    <span>Biểu đồ quyết định kiểm soát</span>
                  </span>
                  <Badge variant="secondary" className="font-mono tabular-nums">
                    {stats.count} lượt chọn
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <OptionBars
                  items={items}
                  total={stats.count}
                  highlightAnswer={correctAnswer}
                />
              </CardContent>
            </Card>
          )}
        </>
      )}
      <RevealBanner reveal={reveal} />
    </div>
  );
}

export function CheckpointGatePlayer({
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
      <GateChoices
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
          <span>Đã ghi nhận lựa chọn kiểm soát.</span>
        </div>
      )}
      <RevealBanner reveal={reveal} showOwnResult />
    </div>
  );
}

export const checkpointGateModule = {
  Host: CheckpointGateHost,
  Player: CheckpointGatePlayer,
};
