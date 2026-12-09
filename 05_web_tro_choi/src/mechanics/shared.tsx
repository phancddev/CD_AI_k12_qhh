import type { ReactElement } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  MessageSquareQuote,
  Sparkles,
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import type {
  Answer,
  ClientActivity,
  Mechanic,
  Phase,
  RevealResult,
  StatsItem,
  StatsResult,
} from '../types';

export interface HostRendererProps {
  activity: ClientActivity;
  phase: Phase;
  stats?: StatsResult;
  reveal?: RevealResult | null;
  own?: Answer | null;
  interactive?: boolean;
  disabled?: boolean;
  submit?: (value: Answer) => void;
}

export interface PlayerRendererProps {
  activity: ClientActivity;
  phase: Phase;
  own?: Answer | null;
  stats?: StatsResult;
  reveal?: RevealResult | null;
  disabled: boolean;
  submit: (value: Answer) => void;
  onVoteCard?: (targetId: number, remove?: boolean) => void;
}

export interface MechanicModule {
  Host: (props: HostRendererProps) => ReactElement;
  Player: (props: PlayerRendererProps) => ReactElement;
}

export type MechanicRegistry = Record<Mechanic, MechanicModule>;

export function OptionBars({
  items,
  total,
  highlightAnswer,
}: {
  items: StatsItem[];
  total: number;
  highlightAnswer?: string;
}) {
  return (
    <div className="space-y-3">
      {items.map((item) => {
        const isCorrect =
          highlightAnswer !== undefined &&
          (highlightAnswer === item.label ||
            highlightAnswer.endsWith(`. ${item.label}`));
        const pct = total > 0 ? item.pct : 0;
        return (
          <div
            key={item.label}
            className={cn(
              'rounded-lg border p-3 transition-colors',
              isCorrect
                ? 'border-emerald-400 bg-emerald-50/80'
                : 'border-border bg-card',
            )}
          >
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
              <span className="flex items-center gap-2 text-sm sm:text-base font-medium text-foreground">
                {isCorrect && (
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-emerald-700"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                )}
                <span>{item.label}</span>
              </span>
              <span className="shrink-0 font-mono text-sm font-bold text-foreground tabular-nums">
                {item.count} ({pct}%)
              </span>
            </div>
            <Progress
              value={pct}
              className="h-2.5"
              indicatorClassName={
                isCorrect ? 'bg-emerald-600' : 'bg-primary'
              }
            />
          </div>
        );
      })}
    </div>
  );
}

export function AnonymousResponses({
  responses,
  title = 'Phản hồi ẩn danh của lớp',
}: {
  responses?: string[];
  title?: string;
}) {
  if (!responses || responses.length === 0) {
    return null;
  }
  return (
    <Card className="mt-4">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <MessageSquareQuote
            className="h-5 w-5 text-primary"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span>{title}</span>
          <Badge variant="secondary" className="ml-auto font-mono tabular-nums">
            {responses.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {responses.map((text, idx) => (
            <li
              key={idx}
              className="rounded-lg border border-border bg-muted/60 px-3.5 py-2.5 text-sm leading-relaxed text-foreground"
            >
              {text}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

export function RevealBanner({
  reveal,
  showOwnResult = false,
}: {
  reveal?: RevealResult | null;
  showOwnResult?: boolean;
}) {
  if (!reveal) {
    return null;
  }
  return (
    <Card
      className="mt-5 border-emerald-300 bg-emerald-50/70 shadow-sm"
      aria-live="polite"
    >
      <CardHeader className="pb-3">
        {showOwnResult && reveal.ownResult && (
          <Alert
            variant={reveal.ownResult.correct ? 'success' : 'destructive'}
            className="mb-3"
          >
            {reveal.ownResult.correct ? (
              <CheckCircle2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            )}
            <AlertTitle className="flex flex-wrap items-center justify-between gap-2">
              <span>
                {reveal.ownResult.correct ? 'Chính xác!' : 'Cần xem lại'}
              </span>
              {reveal.ownResult.maxScore !== undefined && (
                <span className="font-mono text-xs font-bold tabular-nums">
                  {reveal.ownResult.score}/{reveal.ownResult.maxScore} điểm
                </span>
              )}
            </AlertTitle>
            {reveal.ownResult.detail && (
              <AlertDescription>{reveal.ownResult.detail}</AlertDescription>
            )}
          </Alert>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="default" className="font-mono">
            {reveal.code || 'Giải thích'}
          </Badge>
          <CardTitle className="flex items-center gap-1.5 text-base sm:text-lg text-emerald-950">
            <Sparkles
              className="h-4 w-4 text-emerald-700"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>Đáp án &amp; Giải thích chuẩn</span>
          </CardTitle>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm sm:text-base leading-relaxed text-slate-900">
          {reveal.explanation}
        </p>

        {reveal.items.length > 0 && (
          <ul className="space-y-2">
            {reveal.items.map((item, idx) => (
              <li
                key={idx}
                className="rounded-lg border border-emerald-200 bg-white p-3.5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="text-sm font-bold text-foreground">
                    {item.label}
                  </strong>
                  {item.badge && (
                    <Badge
                      variant={
                        item.badge.includes('cốt lõi') ? 'warning' : 'secondary'
                      }
                    >
                      {item.badge}
                    </Badge>
                  )}
                </div>
                <div className="mt-1 text-sm sm:text-base font-semibold text-emerald-800">
                  {item.answer}
                </div>
                {item.detail && (
                  <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                    {item.detail}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}

        {reveal.acceptedElements && reveal.acceptedElements.length > 0 && (
          <div className="rounded-lg border border-emerald-200 bg-white p-3.5">
            <div className="mb-2 text-sm font-bold text-emerald-950">
              Checklist ý chốt được chấp nhận
            </div>
            <ul className="space-y-1.5">
              {reveal.acceptedElements.map((el, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-sm text-foreground"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span>{el}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {reveal.expectedTotals && (
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-emerald-200 bg-white px-4 py-2.5 text-sm font-semibold text-foreground tabular-nums">
            <span>Tổng điểm chuẩn:</span>
            <Badge variant="secondary" className="font-mono">
              Cấu hình A = {reveal.expectedTotals.A}/10
            </Badge>
            <Badge variant="success" className="font-mono">
              Cấu hình B = {reveal.expectedTotals.B}/10
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
