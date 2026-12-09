import { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  OctagonX,
  Scale,
  Search,
  Send,
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import type { Answer, ClientAbEvalCase } from '../types';
import type { HostRendererProps, PlayerRendererProps } from './shared';
import { OptionBars, RevealBanner } from './shared';

function ReferenceDialog({
  catalog,
  rules,
}: {
  catalog?: Array<{
    id: string;
    title: string;
    author: string;
    subject: string;
    available: number;
    shelf: string;
    loanPolicy: string;
    lookupAlias?: string;
  }>;
  rules?: Array<{ id: string; topic: string; text: string }>;
}) {
  const [query, setQuery] = useState('');
  if ((!catalog || catalog.length === 0) && (!rules || rules.length === 0)) {
    return null;
  }

  const q = query.trim().toLowerCase();
  const filteredBooks = (catalog ?? []).filter(
    (b) =>
      !q ||
      b.id.toLowerCase().includes(q) ||
      b.title.toLowerCase().includes(q) ||
      b.subject.toLowerCase().includes(q) ||
      (b.lookupAlias && b.lookupAlias.toLowerCase().includes(q)),
  );

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" className="w-full sm:w-auto">
          <BookOpen className="h-4 w-4 text-primary" strokeWidth={1.75} aria-hidden="true" />
          <span>
            Tra cứu Kho dữ liệu ({catalog?.length ?? 0} đầu sách · {rules?.length ?? 0} nội quy)
          </span>
        </Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[85vh] max-w-4xl flex-col overflow-hidden p-5 sm:p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" strokeWidth={1.75} aria-hidden="true" />
            <span>Kho dữ liệu thư viện đối chiếu</span>
          </DialogTitle>
          <DialogDescription>
            Đối chiếu câu trả lời của Cấu hình A và Cấu hình B với danh mục sách và nội quy chuẩn.
          </DialogDescription>
        </DialogHeader>

        <Tabs
          defaultValue={catalog && catalog.length > 0 ? 'catalog' : 'rules'}
          className="flex min-h-0 flex-1 flex-col"
        >
          <TabsList>
            {catalog && catalog.length > 0 && (
              <TabsTrigger value="catalog">
                Danh mục sách ({catalog.length})
              </TabsTrigger>
            )}
            {rules && rules.length > 0 && (
              <TabsTrigger value="rules">
                Nội quy thư viện ({rules.length})
              </TabsTrigger>
            )}
          </TabsList>

          {catalog && catalog.length > 0 && (
            <TabsContent
              value="catalog"
              className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden"
            >
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  className="pl-9"
                  placeholder="Tìm theo mã (S01, ĐH...), tên sách hoặc môn học..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <div className="min-h-0 flex-1 overflow-auto rounded-lg border border-border">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="sticky top-0 bg-muted text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="border-b border-border px-3 py-2.5 font-semibold">Mã</th>
                      <th className="border-b border-border px-3 py-2.5 font-semibold">Tên sách</th>
                      <th className="border-b border-border px-3 py-2.5 font-semibold">Môn</th>
                      <th className="border-b border-border px-3 py-2.5 font-semibold">Kệ</th>
                      <th className="border-b border-border px-3 py-2.5 font-semibold">Còn</th>
                      <th className="border-b border-border px-3 py-2.5 font-semibold">Chế độ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border bg-card">
                    {filteredBooks.map((book) => (
                      <tr key={book.id} className="hover:bg-muted/40">
                        <td className="whitespace-nowrap px-3 py-2 font-mono font-bold">
                          {book.id}
                          {book.lookupAlias && (
                            <Badge variant="warning" className="ml-1.5 font-mono">
                              {book.lookupAlias}
                            </Badge>
                          )}
                        </td>
                        <td className="px-3 py-2 font-medium">{book.title}</td>
                        <td className="px-3 py-2 text-muted-foreground">{book.subject}</td>
                        <td className="px-3 py-2 font-mono">{book.shelf}</td>
                        <td className="px-3 py-2 font-mono tabular-nums">{book.available}</td>
                        <td className="px-3 py-2">
                          <Badge
                            variant={
                              book.loanPolicy.includes('tại chỗ')
                                ? 'warning'
                                : 'secondary'
                            }
                          >
                            {book.loanPolicy}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                    {filteredBooks.length === 0 && (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-3 py-6 text-center text-muted-foreground"
                        >
                          Không tìm thấy đầu sách phù hợp.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </TabsContent>
          )}

          {rules && rules.length > 0 && (
            <TabsContent value="rules" className="min-h-0 flex-1 overflow-auto">
              <ul className="space-y-2.5">
                {rules.map((rule) => (
                  <li
                    key={rule.id}
                    className="rounded-lg border border-border bg-muted/40 p-3.5"
                  >
                    <div className="mb-1 flex items-center gap-2">
                      <Badge variant="default" className="font-mono">
                        {rule.id}
                      </Badge>
                      <strong className="text-sm font-bold text-foreground">
                        {rule.topic}
                      </strong>
                    </div>
                    <p className="text-sm leading-relaxed text-foreground">
                      {rule.text}
                    </p>
                  </li>
                ))}
              </ul>
            </TabsContent>
          )}
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

function AbMatrixForm({
  cases,
  errorOptions,
  own,
  disabled,
  submit,
}: {
  cases: ClientAbEvalCase[];
  errorOptions: string[];
  own?: Answer | null;
  disabled: boolean;
  submit: (v: Answer) => void;
}) {
  const [draft, setDraft] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    if (own) {
      for (const [k, v] of Object.entries(own)) {
        if (typeof v === 'string') {
          initial[k] = v;
        }
      }
    }
    return initial;
  });

  const current: Record<string, string> = own
    ? Object.fromEntries(
        Object.entries(own).map(([k, v]) => [k, String(v)]),
      )
    : draft;

  const scoreA = cases.filter((c) => current[`${c.id}.A`] === 'Đúng').length;
  const scoreB = cases.filter((c) => current[`${c.id}.B`] === 'Đúng').length;
  const completedCount = cases.reduce(
    (acc, c) =>
      acc +
      (current[`${c.id}.A`] ? 1 : 0) +
      (current[`${c.id}.B`] ? 1 : 0),
    0,
  );
  const totalChecks = cases.length * 2;
  const isLocked = disabled || Boolean(own);

  function setVerdict(caseId: string | number, model: 'A' | 'B', val: string) {
    if (isLocked) {
      return;
    }
    setDraft((prev) => ({ ...prev, [`${caseId}.${model}`]: val }));
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        submit(draft);
      }}
    >
      <Card className="sticky top-16 z-20 border-blue-200 bg-white/95 shadow-sm backdrop-blur">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 font-mono text-sm font-bold tabular-nums">
              <Badge variant="outline" className="px-3 py-1 text-sm">
                A: {scoreA}/{cases.length}
              </Badge>
              <span className="text-xs font-sans text-muted-foreground">vs</span>
              <Badge variant="info" className="px-3 py-1 text-sm">
                B (RAG): {scoreB}/{cases.length}
              </Badge>
            </div>
            <div className="text-xs sm:text-sm font-semibold text-muted-foreground tabular-nums">
              Đã chấm: <strong className="text-foreground">{completedCount}/{totalChecks}</strong>
            </div>
          </div>
          <Progress
            className="mt-2.5 h-2"
            value={totalChecks > 0 ? Math.round((completedCount * 100) / totalChecks) : 0}
          />
        </CardContent>
      </Card>

      <div className="space-y-4">
        {cases.map((c) => (
          <Card key={String(c.id)}>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-start gap-2.5">
                <Badge variant="default" className="font-mono shrink-0">
                  Câu {c.id}
                </Badge>
                <CardTitle className="text-base leading-snug">
                  {c.question}
                </CardTitle>
              </div>
              <div className="mt-2 rounded-lg border border-border bg-muted/60 px-3 py-2 text-xs sm:text-sm text-foreground">
                <strong>Đáp án chuẩn:</strong> {c.reference}{' '}
                {c.sources?.length ? (
                  <span className="ml-1 font-mono text-xs text-muted-foreground">
                    [{c.sources.join(', ')}]
                  </span>
                ) : null}
              </div>
            </CardHeader>

            <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {(['A', 'B'] as const).map((modelKey) => {
                const key = `${c.id}.${modelKey}`;
                const val = current[key] || '';
                const isWrongSelected = val !== '' && val !== 'Đúng';
                const modelAnswer =
                  modelKey === 'A' ? c.A.answer : c.B.answer;
                const retrieved =
                  modelKey === 'B' ? c.B.retrieved : undefined;

                return (
                  <div
                    key={modelKey}
                    className={cn(
                      'flex flex-col justify-between rounded-lg border p-3.5',
                      modelKey === 'B'
                        ? 'border-blue-200 bg-blue-50/40'
                        : 'border-border bg-muted/30',
                    )}
                  >
                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                          {modelKey === 'A'
                            ? 'Cấu hình A (Không kho)'
                            : 'Cấu hình B (Có kho + RAG)'}
                        </span>
                        {val && (
                          <Badge
                            variant={val === 'Đúng' ? 'success' : 'destructive'}
                          >
                            {val}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm font-medium leading-relaxed text-foreground">
                        {modelAnswer}
                      </p>
                      {retrieved && retrieved.length > 0 && (
                        <div className="mt-2 flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
                          <span>Nguồn tra:</span>
                          {retrieved.map((src) => (
                            <Badge key={src} variant="secondary" className="font-mono text-[11px]">
                              {src}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-3 space-y-2 border-t border-border/70 pt-3">
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant={val === 'Đúng' ? 'success' : 'outline'}
                          aria-pressed={val === 'Đúng'}
                          disabled={isLocked}
                          onClick={() => setVerdict(c.id, modelKey, 'Đúng')}
                          className="min-h-11"
                        >
                          <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                          <span>Đúng</span>
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant={isWrongSelected ? 'destructive' : 'outline'}
                          aria-pressed={isWrongSelected}
                          disabled={isLocked}
                          onClick={() =>
                            setVerdict(
                              c.id,
                              modelKey,
                              isWrongSelected ? val : errorOptions[0] || 'Sai',
                            )
                          }
                          className="min-h-11"
                        >
                          <OctagonX className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                          <span>Sai</span>
                        </Button>
                      </div>

                      {isWrongSelected && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {errorOptions.map((errLabel) => (
                            <Button
                              key={errLabel}
                              type="button"
                              size="sm"
                              variant={val === errLabel ? 'default' : 'secondary'}
                              aria-pressed={val === errLabel}
                              disabled={isLocked}
                              onClick={() => setVerdict(c.id, modelKey, errLabel)}
                            >
                              {errLabel}
                            </Button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        ))}
      </div>

      <Button
        type="submit"
        size="touch"
        className="w-full sm:w-auto"
        disabled={isLocked || completedCount < totalChecks}
      >
        <Send className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        <span>
          Nộp bảng chấm A vs B ({completedCount}/{totalChecks})
        </span>
      </Button>
    </form>
  );
}

export function FactCheckEvalHost({
  activity,
  phase,
  stats,
  reveal,
  own,
  interactive,
  disabled,
  submit,
}: HostRendererProps) {
  if (activity.evalVariant === 'single_choice') {
    const options = activity.options ?? [];
    const correctAnswer = reveal?.items[0]?.answer;
    const items =
      stats?.items ?? options.map((label) => ({ label, count: 0, pct: 0 }));
    return (
      <div className="space-y-5">
        {interactive && submit ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {options.map((opt, idx) => (
              <Button
                key={opt}
                type="button"
                size="touch"
                variant={own?.choice === opt ? 'default' : 'outline'}
                disabled={Boolean(disabled) || phase !== 'ACTIVE'}
                aria-pressed={own?.choice === opt}
                onClick={() => submit({ choice: opt })}
                className="justify-start gap-3 text-left"
              >
                <Badge variant="secondary" className="font-mono">
                  {String.fromCharCode(65 + idx)}
                </Badge>
                <span>{opt}</span>
              </Button>
            ))}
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
                      <BarChart3 className="h-5 w-5 text-primary" strokeWidth={1.75} aria-hidden="true" />
                      <span>Thống kê lớp</span>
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

  const cases = (activity.cases ?? []) as ClientAbEvalCase[];
  return (
    <div className="space-y-4">
      {activity.simulation && (
        <Alert variant="info">
          <Scale className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <AlertDescription>{activity.simulation}</AlertDescription>
        </Alert>
      )}

      <ReferenceDialog catalog={activity.catalog} rules={activity.rules} />

      {interactive && submit ? (
        <AbMatrixForm
          cases={cases}
          errorOptions={activity.errorOptions ?? []}
          own={own}
          disabled={Boolean(disabled) || phase !== 'ACTIVE'}
          submit={submit}
        />
      ) : (
        stats?.abMatrix && (
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CardTitle className="text-base sm:text-lg">
                  So sánh điểm trung bình toàn lớp
                </CardTitle>
                <div className="flex flex-wrap items-center gap-2 font-mono text-sm tabular-nums">
                  <Badge variant="outline">
                    A = {stats.abMatrix.avgA}/{cases.length}
                  </Badge>
                  <Badge variant="info">
                    B = {stats.abMatrix.avgB}/{cases.length}
                  </Badge>
                  <Badge variant="secondary">{stats.count} nhóm nộp</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="bg-muted text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="border-b border-border px-3 py-2.5">Câu</th>
                      <th className="border-b border-border px-3 py-2.5">Chấm đúng A</th>
                      <th className="border-b border-border px-3 py-2.5">Chấm đúng B</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border font-mono tabular-nums">
                    {stats.abMatrix.perCase.map((row) => (
                      <tr key={String(row.id)}>
                        <td className="px-3 py-2 font-semibold">Câu {row.id}</td>
                        <td className="px-3 py-2">{row.aCorrectPct}%</td>
                        <td className="px-3 py-2 font-bold text-primary">{row.bCorrectPct}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )
      )}

      <RevealBanner reveal={reveal} />
    </div>
  );
}

export function FactCheckEvalPlayer({
  activity,
  own,
  reveal,
  disabled,
  submit,
}: PlayerRendererProps) {
  if (activity.evalVariant === 'single_choice') {
    const options = activity.options ?? [];
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {options.map((opt, idx) => (
            <Button
              key={opt}
              type="button"
              size="touch"
              variant={own?.choice === opt ? 'default' : 'outline'}
              disabled={disabled || Boolean(own)}
              aria-pressed={own?.choice === opt}
              onClick={() => submit({ choice: opt })}
              className="justify-start gap-3 text-left h-auto py-3.5 whitespace-normal"
            >
              <Badge variant="secondary" className="font-mono shrink-0">
                {String.fromCharCode(65 + idx)}
              </Badge>
              <span>{opt}</span>
            </Button>
          ))}
        </div>
        {own && !reveal && (
          <div
            className="flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
            role="status"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" strokeWidth={2} aria-hidden="true" />
            <span>Đã ghi nhận lựa chọn.</span>
          </div>
        )}
        <RevealBanner reveal={reveal} showOwnResult />
      </div>
    );
  }

  const cases = (activity.cases ?? []) as ClientAbEvalCase[];
  return (
    <div className="space-y-4">
      <ReferenceDialog catalog={activity.catalog} rules={activity.rules} />
      <AbMatrixForm
        cases={cases}
        errorOptions={activity.errorOptions ?? []}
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
          <span>Đã nộp bảng chấm A vs B.</span>
        </div>
      )}
      <RevealBanner reveal={reveal} showOwnResult />
    </div>
  );
}

export const factCheckEvalModule = {
  Host: FactCheckEvalHost,
  Player: FactCheckEvalPlayer,
};
