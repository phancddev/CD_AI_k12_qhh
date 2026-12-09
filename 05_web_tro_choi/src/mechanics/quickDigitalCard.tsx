import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  FileText,
  Layers,
  ListOrdered,
  OctagonX,
  Scale,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { Answer, ClientActivity, Phase } from '../types';
import type { HostRendererProps, PlayerRendererProps } from './shared';
import {
  AnonymousResponses,
  OptionBars,
  RevealBanner,
} from './shared';

function LifecycleCheckpointsForm({
  activity,
  phase,
  own,
  disabled,
  submit,
}: {
  activity: ClientActivity;
  phase: Phase;
  own?: Answer | null;
  disabled: boolean;
  submit: (v: Answer) => void;
}) {
  const stages = activity.stages ?? [];
  const minReq = activity.minCheckpoints ?? 1;
  const showRecommendedCore = phase === 'REVEAL_EXPLANATION';

  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    own
      ? stages
          .filter((s) => Boolean(own[`${s.id}.role`]))
          .map((s) => s.id)
      : [],
  );
  const [draft, setDraft] = useState<Record<string, string>>(() => {
    if (!own) {
      return {};
    }
    return Object.fromEntries(
      Object.entries(own).map(([k, v]) => [k, String(v)]),
    );
  });

  const activeIds = own
    ? stages.filter((s) => Boolean(own[`${s.id}.role`])).map((s) => s.id)
    : selectedIds;
  const current = own
    ? Object.fromEntries(Object.entries(own).map(([k, v]) => [k, String(v)]))
    : draft;
  const isLocked = disabled || Boolean(own);

  const allComplete =
    activeIds.length >= minReq &&
    activeIds.every(
      (id) => Boolean(current[`${id}.role`]) && Boolean(current[`${id}.effect`]),
    );

  function toggleStage(id: string, checked: boolean) {
    if (isLocked) {
      return;
    }
    if (checked) {
      setSelectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    } else {
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      setDraft((prev) => {
        const next = { ...prev };
        delete next[`${id}.role`];
        delete next[`${id}.effect`];
        return next;
      });
    }
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        submit(draft);
      }}
    >
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="flex items-center gap-2 font-semibold text-foreground">
              <Layers className="h-4 w-4 text-primary" strokeWidth={1.75} aria-hidden="true" />
              <span>Quy trình vòng đời AI ({stages.map((s) => s.id).join(' → ')})</span>
            </span>
            <Badge
              variant={activeIds.length >= minReq ? 'success' : 'secondary'}
              className="font-mono tabular-nums"
            >
              Đã chọn {activeIds.length} / tối thiểu {minReq} chốt
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {stages.map((stage, idx) => {
              const isActive = activeIds.includes(stage.id);
              const isStageDone =
                isActive &&
                Boolean(current[`${stage.id}.role`]) &&
                Boolean(current[`${stage.id}.effect`]);
              return (
                <div key={stage.id} className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isLocked}
                    onClick={() => toggleStage(stage.id, !isActive)}
                    className={cn(
                      'inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer disabled:cursor-default',
                      isStageDone
                        ? 'border-emerald-500 bg-emerald-600 text-white'
                        : isActive
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-muted text-foreground hover:bg-accent',
                    )}
                  >
                    <span className="font-mono">{stage.id}</span>
                    <span className="hidden sm:inline">{stage.stageName}</span>
                  </button>
                  {idx < stages.length - 1 && (
                    <ChevronRight
                      className="h-4 w-4 text-muted-foreground"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  )}
                </div>
              );
            })}
          </div>

          <Progress
            value={Math.min(100, Math.round((activeIds.length * 100) / Math.max(1, minReq)))}
            className="h-2"
            indicatorClassName={activeIds.length >= minReq ? 'bg-emerald-600' : 'bg-primary'}
          />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {stages.map((stage) => {
          const isActive = activeIds.includes(stage.id);
          const checkboxId = `stage-chk-${stage.id}`;

          return (
            <Card
              key={stage.id}
              className={cn(
                'transition-colors',
                isActive
                  ? 'border-primary/60 bg-blue-50/40 ring-1 ring-primary/30'
                  : 'bg-card',
              )}
            >
              <CardHeader className="pb-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id={checkboxId}
                      checked={isActive}
                      disabled={isLocked}
                      onCheckedChange={(checked) =>
                        toggleStage(stage.id, checked === true)
                      }
                      className="mt-0.5"
                    />
                    <Label
                      htmlFor={checkboxId}
                      className="cursor-pointer space-y-1 text-sm sm:text-base"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="default" className="font-mono">
                          {stage.stageCode || stage.id}
                        </Badge>
                        <span className="font-bold text-foreground">
                          {stage.stageName}
                        </span>
                      </div>
                    </Label>
                  </div>
                  {showRecommendedCore && stage.recommendedCore && (
                    <Badge variant="warning" className="shrink-0">
                      Chốt cốt lõi
                    </Badge>
                  )}
                </div>
                {stage.headline && (
                  <p className="pt-1 text-xs sm:text-sm font-bold text-amber-800">
                    {stage.headline}
                  </p>
                )}
              </CardHeader>

              <CardContent className="space-y-3">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {stage.incident}
                </p>

                {isActive && (
                  <div className="space-y-3 border-t border-border/80 pt-3">
                    <div className="space-y-1.5">
                      <span className="block text-xs font-bold uppercase tracking-wide text-foreground">
                        Người chịu trách nhiệm
                      </span>
                      <div className="flex flex-col gap-1.5">
                        {stage.ownerOptions.map((opt) => {
                          const picked = current[`${stage.id}.role`] === opt;
                          return (
                            <Button
                              key={opt}
                              type="button"
                              size="sm"
                              variant={picked ? 'default' : 'outline'}
                              disabled={isLocked}
                              aria-pressed={picked}
                              onClick={() =>
                                setDraft((prev) => ({
                                  ...prev,
                                  [`${stage.id}.role`]: opt,
                                }))
                              }
                              className="h-auto min-h-10 justify-start whitespace-normal py-2 text-left text-xs sm:text-sm"
                            >
                              {opt}
                            </Button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <span className="block text-xs font-bold uppercase tracking-wide text-foreground">
                        Hậu quả nếu bỏ qua
                      </span>
                      <div className="flex flex-col gap-1.5">
                        {stage.consequenceOptions.map((opt) => {
                          const picked = current[`${stage.id}.effect`] === opt;
                          return (
                            <Button
                              key={opt}
                              type="button"
                              size="sm"
                              variant={picked ? 'default' : 'outline'}
                              disabled={isLocked}
                              aria-pressed={picked}
                              onClick={() =>
                                setDraft((prev) => ({
                                  ...prev,
                                  [`${stage.id}.effect`]: opt,
                                }))
                              }
                              className="h-auto min-h-10 justify-start whitespace-normal py-2 text-left text-xs sm:text-sm"
                            >
                              {opt}
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Button
        type="submit"
        size="touch"
        className="w-full sm:w-auto"
        disabled={isLocked || !allComplete}
      >
        <Send className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        <span>
          Gửi phiếu vòng đời ({activeIds.length}/{minReq}+ chốt)
        </span>
      </Button>
    </form>
  );
}

function MatchRowsForm({
  rows,
  own,
  disabled,
  submit,
}: {
  rows: Array<{ prompt: string; options: string[] }>;
  own?: Answer | null;
  disabled: boolean;
  submit: (v: Answer) => void;
}) {
  const [draft, setDraft] = useState<Record<string, string>>(() =>
    own
      ? Object.fromEntries(Object.entries(own).map(([k, v]) => [k, String(v)]))
      : {},
  );
  const current = own
    ? Object.fromEntries(Object.entries(own).map(([k, v]) => [k, String(v)]))
    : draft;
  const isLocked = disabled || Boolean(own);
  const complete = rows.every((_, idx) => Boolean(current[String(idx)]));

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        submit(draft);
      }}
    >
      {rows.map((row, idx) => (
        <Card key={row.prompt}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm sm:text-base font-bold leading-snug">
              {idx + 1}. {row.prompt}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {row.options.map((opt) => {
              const active = current[String(idx)] === opt;
              return (
                <Button
                  key={opt}
                  type="button"
                  size="sm"
                  variant={active ? 'default' : 'outline'}
                  disabled={isLocked}
                  aria-pressed={active}
                  onClick={() =>
                    setDraft((prev) => ({ ...prev, [String(idx)]: opt }))
                  }
                  className="h-auto min-h-11 flex-1 min-w-[130px] whitespace-normal px-3 py-2 text-center"
                >
                  {opt}
                </Button>
              );
            })}
          </CardContent>
        </Card>
      ))}
      <Button
        type="submit"
        size="touch"
        className="w-full sm:w-auto"
        disabled={isLocked || !complete}
      >
        <Send className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        <span>Gửi bảng ghép</span>
      </Button>
    </form>
  );
}

function LawAndEvidenceTabs({
  cards,
  evidenceEntries,
}: {
  cards: NonNullable<ClientActivity['cards']>;
  evidenceEntries: Array<[string, string]>;
}) {
  if (cards.length === 0 && evidenceEntries.length === 0) {
    return null;
  }

  return (
    <Tabs defaultValue={cards.length > 0 ? 'laws' : 'evidence'}>
      <TabsList>
        {cards.length > 0 && (
          <TabsTrigger value="laws">
            <Scale className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Thẻ luật đối chiếu ({cards.length})</span>
          </TabsTrigger>
        )}
        {evidenceEntries.length > 0 && (
          <TabsTrigger value="evidence">
            <FileText className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Hồ sơ minh chứng E1–E{evidenceEntries.length}</span>
          </TabsTrigger>
        )}
      </TabsList>

      {cards.length > 0 && (
        <TabsContent value="laws" className="space-y-3">
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
            {cards.map((card) => (
              <div
                key={`${card.number}-${card.article || card.title}`}
                className="flex flex-col justify-between rounded-xl border border-border bg-muted/40 p-4 text-sm"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    {card.card && <Badge variant="info">{card.card}</Badge>}
                    <Badge variant="outline" className="font-mono text-xs">
                      {card.number}
                    </Badge>
                  </div>
                  <h4 className="font-bold leading-snug text-foreground">
                    {card.title}
                  </h4>
                  <dl className="space-y-1 text-xs text-muted-foreground">
                    <div>
                      <dt className="inline font-semibold text-foreground">Hiệu lực: </dt>
                      <dd className="inline">{card.effective}</dd>
                    </div>
                    <div>
                      <dt className="inline font-semibold text-foreground">Phạm vi: </dt>
                      <dd className="inline">{card.scope}</dd>
                    </div>
                    {card.article && (
                      <div>
                        <dt className="inline font-semibold text-foreground">Điều khoản: </dt>
                        <dd className="inline">{card.article}</dd>
                      </div>
                    )}
                  </dl>
                  {card.quote && (
                    <blockquote className="rounded-md border border-border bg-white px-3 py-2 text-xs italic text-foreground">
                      “{card.quote}”
                    </blockquote>
                  )}
                  {card.meaning && (
                    <p className="text-xs leading-relaxed text-foreground">
                      {card.meaning}
                    </p>
                  )}
                </div>
                {card.url && (
                  <div className="mt-3 border-t border-border/70 pt-2">
                    <a
                      href={card.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary"
                    >
                      <span>Văn bản tham khảo</span>
                      <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        </TabsContent>
      )}

      {evidenceEntries.length > 0 && (
        <TabsContent value="evidence">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {evidenceEntries.map(([id, text]) => (
              <div
                key={id}
                className="flex items-start gap-2.5 rounded-lg border border-border bg-muted/40 p-3 text-sm"
              >
                <Badge variant="default" className="font-mono shrink-0">
                  {id}
                </Badge>
                <p className="leading-relaxed text-foreground">{text}</p>
              </div>
            ))}
          </div>
        </TabsContent>
      )}
    </Tabs>
  );
}

function CriteriaEvidenceForm({
  activity,
  own,
  disabled,
  submit,
}: {
  activity: ClientActivity;
  own?: Answer | null;
  disabled: boolean;
  submit: (v: Answer) => void;
}) {
  const rows = activity.rows ?? [];
  const statuses = activity.statusOptions ?? ['Đạt', 'Chưa đạt'];
  const evidenceEntries = Object.entries(activity.evidence ?? {});
  const cards = activity.cards ?? [];

  const [draft, setDraft] = useState<Record<string, string>>(() =>
    own
      ? Object.fromEntries(Object.entries(own).map(([k, v]) => [k, String(v)]))
      : {},
  );
  const current = own
    ? Object.fromEntries(Object.entries(own).map(([k, v]) => [k, String(v)]))
    : draft;
  const isLocked = disabled || Boolean(own);
  const complete = rows.every(
    (_, idx) =>
      Boolean(current[`${idx}.status`]) && Boolean(current[`${idx}.evidence`]),
  );

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        submit(draft);
      }}
    >
      {(cards.length > 0 || evidenceEntries.length > 0) && (
        <Card>
          <CardContent className="pt-4">
            <LawAndEvidenceTabs
              cards={cards}
              evidenceEntries={evidenceEntries}
            />
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {rows.map((row, idx) => (
          <Card key={row.prompt}>
            <CardHeader className="pb-2.5">
              <CardTitle className="text-sm sm:text-base font-bold leading-snug">
                {idx + 1}. {row.prompt}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2">
                {statuses.map((st) => {
                  const active = current[`${idx}.status`] === st;
                  const isPass = st === 'Đạt';
                  return (
                    <Button
                      key={st}
                      type="button"
                      size="sm"
                      variant={
                        active
                          ? isPass
                            ? 'success'
                            : 'destructive'
                          : 'outline'
                      }
                      disabled={isLocked}
                      aria-pressed={active}
                      onClick={() =>
                        setDraft((prev) => ({ ...prev, [`${idx}.status`]: st }))
                      }
                      className="min-h-11 px-4"
                    >
                      {isPass ? (
                        <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      ) : (
                        <OctagonX className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      )}
                      <span>{st}</span>
                    </Button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-muted-foreground mr-1">
                  Dấu vết:
                </span>
                {evidenceEntries.map(([evId]) => {
                  const active = current[`${idx}.evidence`] === evId;
                  return (
                    <Button
                      key={evId}
                      type="button"
                      size="sm"
                      variant={active ? 'default' : 'secondary'}
                      disabled={isLocked}
                      aria-pressed={active}
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          [`${idx}.evidence`]: evId,
                        }))
                      }
                      className="min-h-10 min-w-12 font-mono font-bold"
                    >
                      {evId}
                    </Button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Button
        type="submit"
        size="touch"
        className="w-full sm:w-auto"
        disabled={isLocked || !complete}
      >
        <ShieldCheck className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        <span>Nộp bảng thanh tra pháp lý</span>
      </Button>
    </form>
  );
}

function OrderAndShortTextForm({
  activity,
  own,
  disabled,
  submit,
}: {
  activity: ClientActivity;
  own?: Answer | null;
  disabled: boolean;
  submit: (v: Answer) => void;
}) {
  const steps = activity.steps ?? [];
  const [draft, setDraft] = useState<Record<string, string>>(() =>
    own
      ? Object.fromEntries(Object.entries(own).map(([k, v]) => [k, String(v)]))
      : {},
  );
  const current = own
    ? Object.fromEntries(Object.entries(own).map(([k, v]) => [k, String(v)]))
    : draft;
  const isLocked = disabled || Boolean(own);

  const chosenIds = steps.map((_, idx) => current[`step${idx}`]).filter(Boolean);
  const hasDuplicates = new Set(chosenIds).size !== chosenIds.length;
  const complete = chosenIds.length === steps.length && !hasDuplicates;

  function assignPosition(stepId: string, posIdx: number) {
    if (isLocked) {
      return;
    }
    setDraft((prev) => {
      const next = { ...prev };
      // Clear any previous slot holding this stepId so assignments never duplicate
      for (let i = 0; i < steps.length; i += 1) {
        if (next[`step${i}`] === stepId) {
          delete next[`step${i}`];
        }
      }
      next[`step${posIdx}`] = stepId;
      return next;
    });
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        submit(draft);
      }}
    >
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <ListOrdered className="h-5 w-5 text-primary" strokeWidth={1.75} aria-hidden="true" />
            <span>Chọn thứ tự xử lý ({steps.length} bước)</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-muted/50 p-3 text-xs sm:text-sm">
            <span className="font-bold text-foreground">Thứ tự đã xếp:</span>
            {steps.map((_, idx) => {
              const id = current[`step${idx}`];
              const stepObj = steps.find((s) => s.id === id);
              return (
                <div key={idx} className="flex items-center gap-1.5">
                  <Badge variant={stepObj ? 'default' : 'outline'} className="font-mono">
                    {idx + 1}. {stepObj ? stepObj.label.slice(0, 26) + (stepObj.label.length > 26 ? '…' : '') : 'Chưa chọn'}
                  </Badge>
                  {idx < steps.length - 1 && (
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
                  )}
                </div>
              );
            })}
          </div>

          <div className="space-y-2.5">
            {steps.map((step) => {
              const assignedPos = steps.findIndex(
                (_, idx) => current[`step${idx}`] === step.id,
              );
              return (
                <div
                  key={step.id}
                  className={cn(
                    'flex flex-col gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between',
                    assignedPos >= 0
                      ? 'border-primary/60 bg-blue-50/40'
                      : 'border-border bg-card',
                  )}
                >
                  <p className="text-sm font-medium leading-relaxed text-foreground">
                    {step.label}
                  </p>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {steps.map((_, posIdx) => {
                      const isPickedHere = assignedPos === posIdx;
                      return (
                        <Button
                          key={posIdx}
                          type="button"
                          size="sm"
                          variant={isPickedHere ? 'default' : 'outline'}
                          disabled={isLocked}
                          aria-pressed={isPickedHere}
                          onClick={() => assignPosition(step.id, posIdx)}
                          className="min-h-10 min-w-16 font-mono"
                        >
                          Bước {posIdx + 1}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {hasDuplicates && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <AlertDescription>Mỗi bước chỉ được chọn một lần.</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-5 space-y-2">
          <Label htmlFor="audit-log-textarea">
            {activity.shortTextPrompt || 'Ghi chú bổ sung (tùy chọn)'}
          </Label>
          <Textarea
            id="audit-log-textarea"
            rows={3}
            maxLength={500}
            disabled={isLocked}
            value={current.audit || ''}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, audit: e.target.value }))
            }
            placeholder="Nhập thông tin cần tra cứu trong Nhật ký hành động (không bắt buộc)..."
          />
        </CardContent>
      </Card>

      <Button
        type="submit"
        size="touch"
        className="w-full sm:w-auto"
        disabled={isLocked || !complete}
      >
        <Send className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        <span>Gửi thứ tự xử lý</span>
      </Button>
    </form>
  );
}

function MultiSelectForm({
  options,
  own,
  disabled,
  submit,
}: {
  options: string[];
  own?: Answer | null;
  disabled: boolean;
  submit: (v: Answer) => void;
}) {
  const [selected, setSelected] = useState<number[]>(() =>
    Array.isArray(own?.selected) ? (own.selected as number[]) : [],
  );
  const current = Array.isArray(own?.selected)
    ? (own.selected as number[])
    : selected;
  const isLocked = disabled || Boolean(own);

  function toggle(idx: number, checked: boolean) {
    if (isLocked) {
      return;
    }
    setSelected((prev) =>
      checked
        ? [...prev, idx].sort((a, b) => a - b)
        : prev.filter((item) => item !== idx),
    );
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        submit({ selected });
      }}
    >
      <div className="space-y-2.5">
        {options.map((opt, idx) => {
          const checked = current.includes(idx);
          const id = `multi-opt-${idx}`;
          return (
            <label
              key={opt}
              htmlFor={id}
              className={cn(
                'flex min-h-12 cursor-pointer items-center gap-3.5 rounded-xl border p-3.5 transition-colors',
                checked
                  ? 'border-primary bg-blue-50/50'
                  : 'border-border bg-card hover:bg-muted/40',
                isLocked && 'cursor-default',
              )}
            >
              <Checkbox
                id={id}
                checked={checked}
                disabled={isLocked}
                onCheckedChange={(val) => toggle(idx, val === true)}
              />
              <span className="text-sm sm:text-base font-medium leading-snug text-foreground">
                {opt}
              </span>
            </label>
          );
        })}
      </div>

      <Button
        type="submit"
        size="touch"
        className="w-full sm:w-auto"
        disabled={isLocked || current.length === 0}
      >
        <Send className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        <span>Xác nhận ({current.length} lựa chọn)</span>
      </Button>
    </form>
  );
}

function ShortTextForm({
  activity,
  own,
  disabled,
  submit,
}: {
  activity: ClientActivity;
  own?: Answer | null;
  disabled: boolean;
  submit: (v: Answer) => void;
}) {
  const [text, setText] = useState(() =>
    typeof own?.text === 'string' ? own.text : '',
  );
  const maxLen = activity.maxLength ?? 500;
  const isLocked = disabled || Boolean(own);
  const currentText = typeof own?.text === 'string' ? own.text : text;

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        submit({ text: text.trim() });
      }}
    >
      <Card>
        <CardContent className="pt-5 space-y-2">
          <Label htmlFor="short-text-input">
            {activity.shortTextPrompt || 'Câu trả lời ngắn gọn của em'}
          </Label>
          <Textarea
            id="short-text-input"
            rows={4}
            required
            maxLength={maxLen}
            disabled={isLocked}
            value={currentText}
            onChange={(e) => setText(e.target.value)}
            placeholder="Nhập câu trả lời rõ ý..."
          />
          <div className="flex justify-end font-mono text-xs text-muted-foreground tabular-nums">
            {currentText.length}/{maxLen} ký tự
          </div>
        </CardContent>
      </Card>
      <Button
        type="submit"
        size="touch"
        className="w-full sm:w-auto"
        disabled={isLocked || !text.trim()}
      >
        <Send className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        <span>Gửi câu trả lời</span>
      </Button>
    </form>
  );
}

function CardInteractiveForm({
  activity,
  phase,
  own,
  disabled,
  submit,
}: {
  activity: ClientActivity;
  phase: Phase;
  own?: Answer | null;
  disabled: boolean;
  submit: (v: Answer) => void;
}) {
  switch (activity.cardVariant) {
    case 'lifecycle_checkpoints':
      return (
        <LifecycleCheckpointsForm
          activity={activity}
          phase={phase}
          own={own}
          disabled={disabled}
          submit={submit}
        />
      );
    case 'category_match':
      return (
        <MatchRowsForm
          rows={(activity.items ?? []).map((item) => ({
            prompt: item.prompt,
            options: activity.categories ?? [],
          }))}
          own={own}
          disabled={disabled}
          submit={submit}
        />
      );
    case 'role_match':
      return (
        <div className="space-y-4">
          {activity.evidence && (
            <Dialog>
              <DialogTrigger asChild>
                <Button type="button" variant="outline" className="w-full sm:w-auto">
                  <FileText className="h-4 w-4 text-primary" strokeWidth={1.75} aria-hidden="true" />
                  <span>Xem hồ sơ tình huống tham khảo</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" strokeWidth={1.75} aria-hidden="true" />
                    <span>Hồ sơ tình huống tham khảo</span>
                  </DialogTitle>
                  <DialogDescription>
                    Các bằng chứng E1–E{Object.keys(activity.evidence).length} từ tình huống thực hành.
                  </DialogDescription>
                </DialogHeader>
                <ul className="space-y-2.5 max-h-[60vh] overflow-auto">
                  {Object.entries(activity.evidence).map(([id, text]) => (
                    <li
                      key={id}
                      className="flex items-start gap-2.5 rounded-lg border border-border bg-muted/40 p-3 text-sm"
                    >
                      <Badge variant="default" className="font-mono shrink-0">
                        {id}
                      </Badge>
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </DialogContent>
            </Dialog>
          )}
          <MatchRowsForm
            rows={(activity.rows ?? []).map((r) => ({
              prompt: r.prompt,
              options: r.options ?? [],
            }))}
            own={own}
            disabled={disabled}
            submit={submit}
          />
        </div>
      );
    case 'criteria_evidence':
      return (
        <CriteriaEvidenceForm
          activity={activity}
          own={own}
          disabled={disabled}
          submit={submit}
        />
      );
    case 'order_and_short_text':
      return (
        <OrderAndShortTextForm
          activity={activity}
          own={own}
          disabled={disabled}
          submit={submit}
        />
      );
    case 'multi_select':
      return (
        <MultiSelectForm
          options={activity.options ?? []}
          own={own}
          disabled={disabled}
          submit={submit}
        />
      );
    case 'short_text':
      return (
        <ShortTextForm
          activity={activity}
          own={own}
          disabled={disabled}
          submit={submit}
        />
      );
    default:
      return (
        <p className="text-sm text-muted-foreground">
          Biến thể thẻ chưa được hỗ trợ.
        </p>
      );
  }
}

export function QuickDigitalCardHost({
  activity,
  phase,
  stats,
  reveal,
  own,
  interactive,
  disabled,
  submit,
}: HostRendererProps) {
  const showRecommendedCore = phase === 'REVEAL_EXPLANATION';

  return (
    <div className="space-y-5">
      {interactive && submit ? (
        <CardInteractiveForm
          activity={activity}
          phase={phase}
          own={own}
          disabled={Boolean(disabled) || phase !== 'ACTIVE'}
          submit={submit}
        />
      ) : (
        <>
          {(activity.cards?.length || activity.evidence) && (
            <Dialog>
              <DialogTrigger asChild>
                <Button type="button" variant="outline">
                  <Scale className="h-4 w-4 text-primary" strokeWidth={1.75} aria-hidden="true" />
                  <span>Xem Thẻ luật &amp; Hồ sơ minh chứng</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="flex max-h-[85vh] max-w-4xl flex-col overflow-hidden">
                <DialogHeader>
                  <DialogTitle>Tài liệu đối chiếu trực tiếp</DialogTitle>
                  <DialogDescription>
                    Thẻ luật Việt Nam / EU và hồ sơ minh chứng phục vụ thảo luận cả lớp.
                  </DialogDescription>
                </DialogHeader>
                <div className="min-h-0 flex-1 overflow-auto pr-1">
                  <LawAndEvidenceTabs
                    cards={activity.cards ?? []}
                    evidenceEntries={Object.entries(activity.evidence ?? {})}
                  />
                </div>
              </DialogContent>
            </Dialog>
          )}

          {activity.cardVariant === 'lifecycle_checkpoints' &&
            activity.stages && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {activity.stages.map((s) => (
                  <Card key={s.id} className="border-t-4 border-t-primary">
                    <CardHeader className="pb-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge variant="default" className="font-mono">
                          {s.id}
                        </Badge>
                        {showRecommendedCore && s.recommendedCore && (
                          <Badge variant="warning">Cốt lõi</Badge>
                        )}
                      </div>
                      <CardTitle className="pt-1 text-base">
                        {s.stageName}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm text-muted-foreground">
                      {s.headline || s.incident}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

          {stats && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between gap-2 text-base sm:text-lg">
                  <span>Tổng hợp kết quả lớp</span>
                  <Badge variant="secondary" className="font-mono tabular-nums">
                    {stats.count} lượt nộp
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                {stats.stages && (
                  <div className="overflow-x-auto rounded-lg border border-border">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead className="bg-muted text-xs uppercase text-muted-foreground">
                        <tr>
                          <th className="border-b border-border px-3 py-2.5">Giai đoạn</th>
                          <th className="border-b border-border px-3 py-2.5">Tỷ lệ chọn</th>
                          <th className="border-b border-border px-3 py-2.5">Đúng vai</th>
                          <th className="border-b border-border px-3 py-2.5">Đúng hậu quả</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border font-mono tabular-nums">
                        {stats.stages.map((st) => (
                          <tr key={st.id}>
                            <td className="px-3 py-2 font-sans font-semibold">{st.label}</td>
                            <td className="px-3 py-2">
                              {st.selectedCount} ({st.selectedPct}%)
                            </td>
                            <td className="px-3 py-2">{st.ownerCorrectPct}%</td>
                            <td className="px-3 py-2">{st.effectCorrectPct}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {stats.rows && (
                  <div className="space-y-4">
                    {stats.rows.map((row) => (
                      <div
                        key={row.prompt}
                        className="space-y-2.5 rounded-xl border border-border bg-muted/30 p-3.5"
                      >
                        <strong className="block text-sm font-bold text-foreground">
                          {row.prompt}
                        </strong>
                        <OptionBars items={row.breakdown} total={stats.count} />
                        {row.secondaryBreakdown && (
                          <div className="pt-1 space-y-1.5">
                            <span className="block text-xs font-semibold text-muted-foreground">
                              Phân bố dấu vết E1–E4:
                            </span>
                            <OptionBars
                              items={row.secondaryBreakdown}
                              total={stats.count}
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {stats.orderSteps && (
                  <div className="space-y-3">
                    {stats.orderSteps.map((step) => (
                      <div
                        key={step.stepIndex}
                        className="rounded-lg border border-border p-3"
                      >
                        <div className="mb-1.5 flex items-center justify-between text-sm">
                          <span className="font-semibold">
                            Đúng thứ tự Bước {step.stepIndex + 1}
                          </span>
                          <strong className="font-mono tabular-nums">
                            {step.correctPct}%
                          </strong>
                        </div>
                        <Progress value={step.correctPct} className="h-2.5" />
                      </div>
                    ))}
                  </div>
                )}

                {stats.items && (
                  <OptionBars items={stats.items} total={stats.count} />
                )}

                <AnonymousResponses responses={stats.textResponses} />
              </CardContent>
            </Card>
          )}
        </>
      )}

      <RevealBanner reveal={reveal} />
    </div>
  );
}

export function QuickDigitalCardPlayer({
  activity,
  phase,
  own,
  reveal,
  disabled,
  submit,
}: PlayerRendererProps) {
  return (
    <div className="space-y-4">
      <CardInteractiveForm
        activity={activity}
        phase={phase}
        own={own}
        disabled={disabled}
        submit={submit}
      />
      {own && !reveal && (
        <div
          className="flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
          role="status"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" strokeWidth={2} aria-hidden="true" />
          <span>Đã ghi nhận phiếu thực hành.</span>
        </div>
      )}
      <RevealBanner reveal={reveal} showOwnResult />
    </div>
  );
}

export const quickDigitalCardModule = {
  Host: QuickDigitalCardHost,
  Player: QuickDigitalCardPlayer,
};
