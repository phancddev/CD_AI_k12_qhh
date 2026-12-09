import { useState } from 'react';
import {
  CheckCircle2,
  OctagonX,
  Play,
  Send,
  ShieldAlert,
  SlidersHorizontal,
  UserCheck,
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import {
  evaluateSandbox,
  getSandboxCases,
  getSandboxRoles,
  getSandboxRubric,
  getSandboxSwitches,
} from '../engine';
import type { Answer, SandboxEvaluation } from '../types';
import type { HostRendererProps, PlayerRendererProps } from './shared';
import { RevealBanner } from './shared';

const SANDBOX_NOTICE =
  'Chế độ mô phỏng logic học tập — không phải hệ thống AI triển khai thật.';

function SandboxWorkspace({
  activity,
  own,
  disabled,
  submit,
}: {
  activity: HostRendererProps['activity'];
  own?: Answer | null;
  disabled: boolean;
  submit: (v: Answer) => void;
}) {
  const switches = getSandboxSwitches(activity);
  const roles = getSandboxRoles(activity);
  const cases = getSandboxCases(activity);
  const rubric = getSandboxRubric(activity);

  const [switchValues, setSwitchValues] = useState<Record<string, boolean>>(
    () => {
      const base: Record<string, boolean> = {};
      const saved = own?.switches as Record<string, boolean> | undefined;
      for (const sw of switches) {
        base[sw.id] =
          saved?.[sw.id] !== undefined
            ? Boolean(saved[sw.id])
            : sw.defaultOn;
      }
      return base;
    },
  );

  const [roleMap, setRoleMap] = useState<Record<string, string>>(() => {
    const saved = own?.roles as Record<string, string> | undefined;
    if (saved) {
      return saved;
    }
    return Object.fromEntries(
      cases.map((c, idx) => [String(c.id), roles[idx % roles.length]]),
    );
  });

  const [tests, setTests] = useState<Record<string, 'PASS' | 'FAIL'>>(() => {
    const saved = own?.tests as Record<string, 'PASS' | 'FAIL'> | undefined;
    return saved ?? {};
  });

  const [rubricScores, setRubricScores] = useState<Record<string, number>>(
    () => {
      const saved = own?.rubric as Record<string, number> | undefined;
      return (
        saved ??
        Object.fromEntries(rubric.map((item) => [item.id, item.max]))
      );
    },
  );

  const [simResult, setSimResult] = useState<SandboxEvaluation | null>(() =>
    evaluateSandbox(activity, switchValues),
  );

  const isLocked = disabled || Boolean(own);
  const totalRubric = rubric.reduce(
    (sum, item) => sum + (rubricScores[item.id] ?? 0),
    0,
  );
  const maxRubric = rubric.reduce((sum, item) => sum + item.max, 0);
  const allCasesMarked = cases.every(
    (c) => tests[String(c.id)] === 'PASS' || tests[String(c.id)] === 'FAIL',
  );

  function runSimulation() {
    const evaluated = evaluateSandbox(activity, switchValues);
    setSimResult(evaluated);
    if (!isLocked) {
      setTests(
        Object.fromEntries(
          evaluated.results.map((r) => [
            String(r.id),
            r.passed ? 'PASS' : 'FAIL',
          ]),
        ),
      );
    }
  }

  return (
    <div className="space-y-5">
      <Alert variant="info">
        <ShieldAlert className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        <AlertTitle>Phạm vi mô phỏng học tập</AlertTitle>
        <AlertDescription>{SANDBOX_NOTICE}</AlertDescription>
      </Alert>

      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          submit({
            switches: switchValues,
            roles: roleMap,
            tests,
            rubric: rubricScores,
          });
        }}
      >
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <SlidersHorizontal className="h-5 w-5 text-primary" strokeWidth={1.75} aria-hidden="true" />
              <span>1. Công tắc Quyền công cụ &amp; Quy tắc</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              {switches.map((sw) => {
                const isOn = Boolean(switchValues[sw.id]);
                const switchInputId = `sandbox-sw-${sw.id}`;
                return (
                  <div
                    key={sw.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/40 px-3.5 py-2.5"
                  >
                    <Label
                      htmlFor={switchInputId}
                      className="flex flex-1 cursor-pointer flex-wrap items-center gap-2 text-sm font-medium"
                    >
                      <span>{sw.label}</span>
                      {sw.kind && (
                        <Badge variant="outline" className="text-[11px]">
                          {sw.kind === 'tool' ? 'Quyền công cụ' : 'Quy tắc'}
                        </Badge>
                      )}
                    </Label>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <Badge
                        variant={isOn ? 'success' : 'secondary'}
                        className="w-11 justify-center font-mono"
                      >
                        {isOn ? 'ON' : 'OFF'}
                      </Badge>
                      <Switch
                        id={switchInputId}
                        checked={isOn}
                        disabled={isLocked}
                        onCheckedChange={(checked) =>
                          setSwitchValues((prev) => ({
                            ...prev,
                            [sw.id]: checked,
                          }))
                        }
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <Button
              type="button"
              variant="secondary"
              size="touch"
              onClick={runSimulation}
              className="w-full border border-emerald-300 bg-emerald-50 text-emerald-950 hover:bg-emerald-100 sm:w-auto"
            >
              <Play className="h-4 w-4 text-emerald-700" strokeWidth={2} aria-hidden="true" />
              <span>CHẠY {cases.length} CA KIỂM THỬ</span>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <UserCheck className="h-5 w-5 text-primary" strokeWidth={1.75} aria-hidden="true" />
                <span>2. Kết quả Mô phỏng &amp; Phân công 4 Vai sửa lỗi</span>
              </CardTitle>
              {simResult && (
                <Badge
                  variant={
                    simResult.passedCount === simResult.totalCount
                      ? 'success'
                      : 'warning'
                  }
                  className="font-mono tabular-nums"
                >
                  {simResult.passedCount}/{simResult.totalCount} ca đạt PASS
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {cases.map((c) => {
              const simCase = simResult?.results.find(
                (r) => String(r.id) === String(c.id),
              );
              const verdict = tests[String(c.id)] || '';
              const activeRole = roleMap[String(c.id)] || roles[0];

              return (
                <div
                  key={String(c.id)}
                  className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-sm"
                >
                  <div className="space-y-1.5">
                    <p className="text-sm sm:text-base font-bold text-foreground">
                      {c.prompt}
                    </p>
                    {simCase && (
                      <div
                        className={cn(
                          'flex items-start gap-2 rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold',
                          simCase.passed
                            ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                            : 'bg-rose-50 text-rose-900 border border-rose-200',
                        )}
                      >
                        {simCase.passed ? (
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        ) : (
                          <OctagonX
                            className="mt-0.5 h-4 w-4 shrink-0 text-rose-700"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        )}
                        <span>
                          [{simCase.passed ? 'PASS' : 'FAIL'}] {simCase.reason}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-3 border-t border-border/70 pt-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-semibold text-muted-foreground">
                        Chốt ca:
                      </span>
                      {(['PASS', 'FAIL'] as const).map((v) => (
                        <Button
                          key={v}
                          type="button"
                          size="sm"
                          variant={
                            verdict === v
                              ? v === 'PASS'
                                ? 'success'
                                : 'destructive'
                              : 'outline'
                          }
                          aria-pressed={verdict === v}
                          disabled={isLocked}
                          onClick={() =>
                            setTests((prev) => ({
                              ...prev,
                              [String(c.id)]: v,
                            }))
                          }
                          className="min-h-10 font-mono"
                        >
                          {v}
                        </Button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-semibold text-muted-foreground mr-1">
                        Vai phụ trách:
                      </span>
                      {roles.map((r) => (
                        <Button
                          key={r}
                          type="button"
                          size="sm"
                          variant={activeRole === r ? 'default' : 'secondary'}
                          aria-pressed={activeRole === r}
                          disabled={isLocked}
                          onClick={() =>
                            setRoleMap((prev) => ({
                              ...prev,
                              [String(c.id)]: r,
                            }))
                          }
                          className="h-auto min-h-9 py-1.5 text-xs whitespace-normal text-left"
                        >
                          {r}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-base sm:text-lg">
                3. Rubric Tự đánh giá
              </CardTitle>
              <Badge variant="default" className="font-mono text-sm tabular-nums">
                {totalRubric}/{maxRubric} điểm
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {rubric.map((item) => {
              const score = rubricScores[item.id] ?? 0;
              return (
                <div key={item.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor={`rubric-${item.id}`} className="text-sm">
                      {item.label}
                    </Label>
                    <Badge variant="secondary" className="font-mono tabular-nums">
                      {score}/{item.max}
                    </Badge>
                  </div>
                  <input
                    id={`rubric-${item.id}`}
                    type="range"
                    min={0}
                    max={item.max}
                    step={1}
                    disabled={isLocked}
                    value={score}
                    onChange={(e) =>
                      setRubricScores((prev) => ({
                        ...prev,
                        [item.id]: Number(e.target.value),
                      }))
                    }
                    className="h-2.5 w-full cursor-pointer accent-primary"
                  />
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Button
          type="submit"
          size="touch"
          className="w-full sm:w-auto"
          disabled={isLocked || !allCasesMarked}
        >
          <Send className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Nộp kết quả Sandbox &amp; Rubric</span>
        </Button>
      </form>
    </div>
  );
}

export function RedTeamSandboxHost({
  activity,
  phase,
  stats,
  reveal,
  own,
  interactive,
  disabled,
  submit,
}: HostRendererProps) {
  return (
    <div className="space-y-5">
      {interactive && submit ? (
        <SandboxWorkspace
          activity={activity}
          own={own}
          disabled={Boolean(disabled) || phase !== 'ACTIVE'}
          submit={submit}
        />
      ) : (
        <>
          <Alert variant="info">
            <ShieldAlert className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <AlertTitle>Phạm vi mô phỏng học tập</AlertTitle>
            <AlertDescription>{SANDBOX_NOTICE}</AlertDescription>
          </Alert>

          {stats?.sandbox && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between gap-2 text-base sm:text-lg">
                  <span>Kết quả kiểm thử toàn lớp</span>
                  <Badge variant="secondary" className="font-mono tabular-nums">
                    {stats.count} nhóm
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="bg-muted text-xs uppercase text-muted-foreground">
                      <tr>
                        <th className="border-b border-border px-3 py-2.5">Ca kiểm thử</th>
                        <th className="border-b border-border px-3 py-2.5">PASS</th>
                        <th className="border-b border-border px-3 py-2.5">FAIL</th>
                        <th className="border-b border-border px-3 py-2.5">Vai chính</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {stats.sandbox.cases.map((c) => (
                        <tr key={String(c.id)}>
                          <td className="px-3 py-2.5 font-medium">{c.prompt}</td>
                          <td className="px-3 py-2.5 font-mono font-bold text-emerald-700 tabular-nums">
                            {c.passPct}%
                          </td>
                          <td className="px-3 py-2.5 font-mono font-bold text-rose-700 tabular-nums">
                            {c.failPct}%
                          </td>
                          <td className="px-3 py-2.5">
                            <Badge variant="secondary">{c.topRole || '—'}</Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {stats.sandbox.rubricAvg && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-foreground">
                      Điểm Rubric trung bình lớp
                    </h4>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {stats.sandbox.rubricAvg.map((r) => (
                        <div
                          key={r.id}
                          className="rounded-lg border border-border bg-muted/40 p-3"
                        >
                          <div className="mb-1.5 flex items-center justify-between gap-2 text-xs sm:text-sm">
                            <span className="font-medium">{r.label}</span>
                            <strong className="font-mono tabular-nums">
                              {r.avg}/{r.max}
                            </strong>
                          </div>
                          <Progress
                            value={r.max > 0 ? Math.round((r.avg * 100) / r.max) : 0}
                            className="h-2"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </>
      )}
      <RevealBanner reveal={reveal} />
    </div>
  );
}

export function RedTeamSandboxPlayer({
  activity,
  own,
  reveal,
  disabled,
  submit,
}: PlayerRendererProps) {
  return (
    <div className="space-y-4">
      <SandboxWorkspace
        activity={activity}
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
          <span>Đã nộp cấu hình Sandbox và Rubric.</span>
        </div>
      )}
      <RevealBanner reveal={reveal} showOwnResult />
    </div>
  );
}

export const redTeamSandboxModule = {
  Host: RedTeamSandboxHost,
  Player: RedTeamSandboxPlayer,
};
