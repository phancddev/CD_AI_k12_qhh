import { useState } from 'react';
import {
  CheckCircle2,
  Gavel,
  Heart,
  MessageSquarePlus,
  Send,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { HostRendererProps, PlayerRendererProps } from './shared';
import { AnonymousResponses, OptionBars, RevealBanner } from './shared';

export function CouncilPolicyHost({
  activity,
  phase,
  stats,
  reveal,
  own,
  interactive,
  disabled,
  submit,
}: HostRendererProps) {
  const [proposal, setProposal] = useState('');
  const [reason, setReason] = useState('');

  if (activity.mechanic === 'policy_wall') {
    const cards = stats?.cards ?? [];
    return (
      <div className="space-y-5">
        {interactive && submit && (
          <Card>
            <CardContent className="pt-5">
              <form
                className="space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (proposal.trim()) {
                    submit({ proposal: proposal.trim() });
                    setProposal('');
                  }
                }}
              >
                <Label htmlFor="host-policy-input">
                  {activity.shortTextPrompt || 'Ghi nhanh đề xuất chốt của lớp'}
                </Label>
                <Textarea
                  id="host-policy-input"
                  rows={2}
                  maxLength={activity.maxLength ?? 500}
                  disabled={Boolean(disabled) || phase !== 'ACTIVE'}
                  value={proposal}
                  onChange={(e) => setProposal(e.target.value)}
                />
                <Button
                  type="submit"
                  disabled={
                    Boolean(disabled) || phase !== 'ACTIVE' || !proposal.trim()
                  }
                >
                  <Send className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Ghim lên Bức tường</span>
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between gap-2 text-base sm:text-lg">
              <span className="flex items-center gap-2">
                <MessageSquarePlus
                  className="h-5 w-5 text-primary"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Bức tường Đề xuất số</span>
              </span>
              <Badge variant="secondary" className="font-mono tabular-nums">
                {cards.length} thẻ
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {cards.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border py-8 text-center text-sm text-muted-foreground">
                Chưa có thẻ đề xuất nào được gửi.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {cards.map((card) => (
                  <Card
                    key={card.id}
                    className="flex flex-col justify-between border-amber-200 bg-amber-50/40"
                  >
                    <CardContent className="space-y-2.5 p-4">
                      {card.category && (
                        <Badge variant="warning">{card.category}</Badge>
                      )}
                      <p className="text-sm sm:text-base font-medium leading-relaxed text-foreground">
                        {card.text}
                      </p>
                    </CardContent>
                    <CardFooter className="border-t border-amber-200/70 px-4 py-2.5 text-xs font-bold text-rose-700">
                      <Heart
                        className="h-4 w-4 fill-rose-600 text-rose-600"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span className="font-mono tabular-nums">
                        {card.votes} bình chọn
                      </span>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        <RevealBanner reveal={reveal} />
      </div>
    );
  }

  const options = activity.options ?? [];
  const items =
    stats?.items ?? options.map((label) => ({ label, count: 0, pct: 0 }));

  return (
    <div className="space-y-5">
      {interactive && submit ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {options.map((opt, idx) => (
              <Button
                key={opt}
                type="button"
                size="touch"
                variant={own?.choice === opt ? 'default' : 'outline'}
                disabled={Boolean(disabled) || phase !== 'ACTIVE'}
                aria-pressed={own?.choice === opt}
                onClick={() => submit({ choice: opt, reason })}
                className="h-auto justify-start gap-3 py-3.5 text-left whitespace-normal"
              >
                <Badge variant="secondary" className="font-mono shrink-0">
                  {String.fromCharCode(65 + idx)}
                </Badge>
                <span>{opt}</span>
              </Button>
            ))}
          </div>
          {activity.allowReason !== false && (
            <div className="space-y-2">
              <Label htmlFor="host-council-reason">
                Lập luận tóm tắt (tùy chọn)
              </Label>
              <Input
                id="host-council-reason"
                maxLength={500}
                value={reason}
                disabled={Boolean(disabled) || phase !== 'ACTIVE'}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {options.map((opt, idx) => (
              <Card key={opt} className="p-4">
                <div className="flex items-center gap-3 text-base font-semibold">
                  <Badge variant="default" className="font-mono">
                    {String.fromCharCode(65 + idx)}
                  </Badge>
                  <span>{opt}</span>
                </div>
              </Card>
            ))}
          </div>
          {stats && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between text-base">
                  <span className="flex items-center gap-2">
                    <Gavel className="h-5 w-5 text-primary" strokeWidth={1.75} aria-hidden="true" />
                    <span>Biểu quyết Hội đồng</span>
                  </span>
                  <Badge variant="secondary" className="font-mono tabular-nums">
                    {stats.count} lượt
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <OptionBars
                  items={items}
                  total={stats.count}
                  highlightAnswer={reveal?.items[0]?.answer}
                />
              </CardContent>
            </Card>
          )}
          <AnonymousResponses
            responses={stats?.textResponses}
            title="Lập luận ẩn danh"
          />
        </>
      )}
      <RevealBanner reveal={reveal} />
    </div>
  );
}

export function CouncilPolicyPlayer({
  activity,
  phase,
  own,
  stats,
  reveal,
  disabled,
  submit,
  onVoteCard,
}: PlayerRendererProps) {
  const [proposal, setProposal] = useState(
    () => (typeof own?.proposal === 'string' ? own.proposal : ''),
  );
  const [category, setCategory] = useState(
    () =>
      typeof own?.category === 'string'
        ? own.category
        : activity.categories?.[0] || '',
  );
  const [choice, setChoice] = useState(
    () => (typeof own?.choice === 'string' ? own.choice : ''),
  );
  const [reason, setReason] = useState(
    () => (typeof own?.reason === 'string' ? own.reason : ''),
  );

  const isLocked = disabled || Boolean(own);

  if (activity.mechanic === 'policy_wall') {
    const cards = stats?.cards ?? [];
    const canVote =
      activity.allowVote !== false &&
      (phase === 'ACTIVE' || phase === 'LOCKED') &&
      Boolean(onVoteCard);

    return (
      <div className="space-y-5">
        <Card>
          <CardContent className="pt-5">
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                submit({ proposal: proposal.trim(), category });
              }}
            >
              {activity.categories && activity.categories.length > 0 && (
                <div className="space-y-2">
                  <Label>Nhóm nội dung</Label>
                  <div className="flex flex-wrap gap-2">
                    {activity.categories.map((cat) => (
                      <Button
                        key={cat}
                        type="button"
                        size="sm"
                        variant={category === cat ? 'default' : 'outline'}
                        disabled={isLocked}
                        aria-pressed={category === cat}
                        onClick={() => setCategory(cat)}
                      >
                        {cat}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="player-policy-proposal">
                  {activity.shortTextPrompt || 'Đề xuất quy tắc ngắn của nhóm'}
                </Label>
                <Textarea
                  id="player-policy-proposal"
                  rows={3}
                  required
                  maxLength={activity.maxLength ?? 500}
                  disabled={isLocked}
                  value={proposal}
                  onChange={(e) => setProposal(e.target.value)}
                  placeholder="Nhập tối đa 500 ký tự..."
                />
              </div>

              <Button
                type="submit"
                size="touch"
                className="w-full sm:w-auto"
                disabled={isLocked || !proposal.trim()}
              >
                <Send className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Đăng thẻ lên Bức tường</span>
              </Button>
            </form>
          </CardContent>
        </Card>

        {own && !reveal && (
          <div
            className="flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
            role="status"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" strokeWidth={2} aria-hidden="true" />
            <span>Đã đăng thẻ. Em có thể thả tim bình chọn các thẻ của lớp bên dưới.</span>
          </div>
        )}

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between text-base">
              <span>Thẻ đề xuất của lớp</span>
              <Badge variant="secondary" className="font-mono tabular-nums">
                {cards.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {cards.length === 0 ? (
              <p className="py-4 text-sm text-muted-foreground">
                Chưa có thẻ đề xuất nào.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {cards.map((card) => (
                  <Card
                    key={card.id}
                    className="flex flex-col justify-between border-amber-200 bg-amber-50/40"
                  >
                    <CardContent className="space-y-2 p-4">
                      {card.category && (
                        <Badge variant="warning">{card.category}</Badge>
                      )}
                      <p className="text-sm leading-relaxed text-foreground">
                        {card.text}
                      </p>
                    </CardContent>
                    <CardFooter className="border-t border-amber-200/70 px-4 py-2.5">
                      <Button
                        type="button"
                        size="sm"
                        variant={card.votedByMe ? 'destructive' : 'outline'}
                        disabled={!canVote}
                        aria-pressed={Boolean(card.votedByMe)}
                        onClick={() => onVoteCard?.(card.id, Boolean(card.votedByMe))}
                        className={cn(
                          'gap-1.5',
                          !card.votedByMe &&
                            'border-rose-300 text-rose-700 hover:bg-rose-50 hover:text-rose-800',
                        )}
                      >
                        <Heart
                          className={cn(
                            'h-4 w-4',
                            card.votedByMe && 'fill-current',
                          )}
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <span>{card.votedByMe ? 'Đã thích' : 'Thả tim'}</span>
                        <span className="font-mono tabular-nums">({card.votes})</span>
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        <RevealBanner reveal={reveal} showOwnResult />
      </div>
    );
  }

  const options = activity.options ?? [];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {options.map((opt, idx) => (
          <Button
            key={opt}
            type="button"
            size="touch"
            variant={(own?.choice ?? choice) === opt ? 'default' : 'outline'}
            disabled={isLocked}
            aria-pressed={(own?.choice ?? choice) === opt}
            onClick={() => {
              setChoice(opt);
              if (activity.allowReason === false) {
                submit({ choice: opt });
              }
            }}
            className="h-auto justify-start gap-3 py-3.5 text-left whitespace-normal"
          >
            <Badge variant="secondary" className="font-mono shrink-0">
              {String.fromCharCode(65 + idx)}
            </Badge>
            <span>{opt}</span>
          </Button>
        ))}
      </div>

      {activity.allowReason !== false && (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (choice) {
              submit({ choice, reason: reason.trim() });
            }
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="player-council-reason">
              {activity.shortTextPrompt || 'Lý do ngắn gọn (tùy chọn)'}
            </Label>
            <Textarea
              id="player-council-reason"
              rows={2}
              maxLength={500}
              disabled={isLocked}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
          <Button
            type="submit"
            size="touch"
            className="w-full sm:w-auto"
            disabled={isLocked || !choice}
          >
            <Gavel className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Gửi phiếu Hội đồng</span>
          </Button>
        </form>
      )}
      {own && !reveal && (
        <div
          className="flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
          role="status"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" strokeWidth={2} aria-hidden="true" />
          <span>Đã ghi nhận phiếu biểu quyết.</span>
        </div>
      )}
      <RevealBanner reveal={reveal} showOwnResult />
    </div>
  );
}

export const councilPolicyModule = {
  Host: CouncilPolicyHost,
  Player: CouncilPolicyPlayer,
};
