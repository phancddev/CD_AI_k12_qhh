import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  GraduationCap,
  History,
  LogIn,
  LogOut,
  Maximize2,
  Monitor,
  Pause,
  Pencil,
  Play,
  Plus,
  QrCode,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  WifiOff,
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { lessons } from './catalog.generated';
import {
  buildReveal,
  computeStats,
  exercise,
  grade,
  initial,
  jumpTo,
  next,
} from './engine';
import { mechanicRegistry } from './mechanics/registry';
import {
  downloadReport,
  formatTallyReadable,
  parseSummaryJson,
  type ReportSessionRow,
} from './report';
import { Live, PHASE_LABELS, Timer } from './round';
import type { Answer, RoomState, RoundSummary, SummaryPayload } from './types';

interface ClassItem {
  id: string;
  slug: string;
  name: string;
  school_year: string;
  default_play_mode: 'group' | 'individual';
  created_at: number;
}

interface ActiveRoomInfo {
  id: string;
  slug: string;
  code: string;
  mode?: string;
}

interface TeacherProfile {
  id: string;
  email: string;
  displayName: string;
}

const ACTIVE_ROOM_KEY = 'host:activeRoom';

const ACTIVITY_PHASE_GROUPS = [
  { key: 'warmup', label: 'Khởi động' },
  { key: 'practice', label: 'Thực hành' },
  { key: 'assessment', label: 'Củng cố' },
] as const;

async function api<T = any>(
  path: string,
  options?: { method?: string; body?: unknown },
): Promise<T> {
  const method =
    options?.method ?? (options?.body !== undefined ? 'POST' : 'GET');
  const res = await fetch(`/api/${path}`, {
    method,
    headers:
      options?.body !== undefined
        ? { 'Content-Type': 'application/json' }
        : undefined,
    body:
      options?.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Yêu cầu thất bại');
  }
  return data;
}

function buildProjectorSummary(
  lessonId: string,
  answers: Record<string, Answer>,
): SummaryPayload {
  const lesson = lessons[lessonId];
  const rounds: RoundSummary[] = lesson.activities.map((activity) => {
    const ans = answers[activity.id];
    const submissions = ans
      ? [{ playerId: 1, value: ans, score: safeGrade(activity, ans) }]
      : [];
    const stats = computeStats(activity, submissions);
    const points = submissions[0]?.score ?? 0;
    return {
      id: activity.id,
      prompt: activity.prompt,
      mechanic: activity.mechanic,
      count: stats.count,
      points,
      tally: stats.tally,
      stats,
    };
  });
  const totalScore = rounds.reduce((sum, r) => sum + r.points, 0);
  return {
    totalParticipants: 1,
    averageScore: totalScore,
    quizRanking: [],
    overallRanking: [{ name: 'Cả lớp (Máy chiếu)', score: totalScore }],
    rounds,
  };
}

function safeGrade(
  activity: Parameters<typeof grade>[0],
  ans: Answer,
): number {
  try {
    return grade(activity, ans);
  } catch {
    return 0;
  }
}

function Projector({
  id,
  start,
  startActive = false,
  classId,
  online,
  leave,
}: {
  id: string;
  start: number;
  startActive?: boolean;
  classId: string;
  online: boolean;
  leave: () => void;
}) {
  const lesson = lessons[id];
  const storageKey = `projector:${id}`;

  const [stateObj, setStateObj] = useState<{
    s: RoomState;
    answers: Record<string, Answer>;
    startedAt: number;
    resetEpoch: number;
  }>(() => {
    if (startActive) {
      return {
        s: jumpTo(
          initial(),
          lesson,
          Math.min(start, lesson.activities.length - 1),
        ),
        answers: {},
        startedAt: Date.now(),
        resetEpoch: 0,
      };
    }
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed?.s) {
          return {
            s: parsed.s,
            answers: parsed.answers || {},
            startedAt: parsed.startedAt || Date.now(),
            resetEpoch: parsed.resetEpoch || 0,
          };
        }
      } catch {
        // Ignore corrupted cache.
      }
    }
    return {
      s: { ...initial(), index: Math.min(start, lesson.activities.length - 1) },
      answers: {},
      startedAt: Date.now(),
      resetEpoch: 0,
    };
  });

  const [err, setErr] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  const { s, answers, startedAt, resetEpoch } = stateObj;
  const safeIndex = Math.min(
    Math.max(0, s.index),
    lesson.activities.length - 1,
  );
  const activity = lesson.activities[safeIndex];
  const renderer = mechanicRegistry[activity.mechanic];

  function persist(
    nextState: RoomState,
    nextAnswers = answers,
    nextEpoch = resetEpoch,
  ) {
    const payload = {
      s: nextState,
      answers: nextAnswers,
      startedAt,
      resetEpoch: nextEpoch,
    };
    localStorage.setItem(storageKey, JSON.stringify(payload));
    setStateObj(payload);
    setErr('');
  }

  useEffect(() => {
    if (s.deadline > 0 && s.phase === 'ACTIVE' && !s.remaining) {
      const timer = setTimeout(
        () => persist(next(s, lesson)),
        Math.max(0, s.deadline - Date.now()),
      );
      return () => clearTimeout(timer);
    }
  }, [s]);

  function togglePause() {
    if (s.remaining > 0) {
      persist({ ...s, deadline: Date.now() + s.remaining, remaining: 0 });
    } else if (s.deadline > 0) {
      persist({
        ...s,
        remaining: Math.max(1, s.deadline - Date.now()),
        deadline: 0,
      });
    }
  }

  async function saveSessionToClass() {
    if (!classId || !online) {
      return;
    }
    try {
      const summary = buildProjectorSummary(id, answers);
      await api(`classes/${classId}/projector-sessions`, {
        body: {
          lesson: id,
          participantCount: 1,
          startedAt,
          summary,
        },
      });
      setSavedMsg('Đã lưu kết quả buổi máy chiếu vào lịch sử lớp.');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Không lưu được buổi học');
    }
  }

  const reveal =
    s.phase === 'REVEAL_EXPLANATION'
      ? buildReveal(activity, answers[activity.id])
      : null;

  const projectorSummary =
    s.phase === 'SUMMARY' ? buildProjectorSummary(id, answers) : null;

  const exportRows: ReportSessionRow[] = projectorSummary
    ? [
        {
          lesson_id: id,
          mode: 'projector_direct',
          status: 'completed',
          started_at: startedAt,
          participant_count: 1,
          summary_json: JSON.stringify(projectorSummary),
        },
      ]
    : [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="default">
            <Monitor className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Máy chiếu trực tiếp</span>
          </Badge>
          <Badge variant="info">{PHASE_LABELS[s.phase]}</Badge>
          <Badge variant="outline" className="font-mono tabular-nums">
            Câu {safeIndex + 1}/{lesson.activities.length}
          </Badge>
          <span className="text-xs sm:text-sm font-medium text-muted-foreground">
            {lesson.title}
          </span>
        </div>

        <Button type="button" variant="outline" size="sm" onClick={leave}>
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Về danh sách tiết</span>
        </Button>
      </div>

      <Card>
        <CardContent className="space-y-4 p-4 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <Timer deadline={s.deadline} remaining={s.remaining} />
            {activity.requirementCode && s.phase !== 'LOBBY' && s.phase !== 'SUMMARY' && (
              <Badge variant="secondary" className="font-mono">
                YCCĐ {activity.requirementCode}
              </Badge>
            )}
          </div>

          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-foreground leading-snug">
            {s.phase === 'LOBBY'
              ? lesson.title
              : s.phase === 'SUMMARY'
                ? `Hoàn thành: ${lesson.title}`
                : activity.prompt}
          </h1>

          <div className="flex flex-wrap items-center gap-2 pt-1" role="toolbar">
            {s.phase !== 'SUMMARY' && (
              <Button
                type="button"
                size="lg"
                onClick={() => persist(next(s, lesson))}
              >
                <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                <span>
                  {{
                    LOBBY: 'Bắt đầu bài học',
                    ACTIVE: 'Khóa đáp án',
                    LOCKED: 'Mở giải thích',
                    REVEAL_EXPLANATION: 'Câu tiếp theo',
                  }[s.phase] || 'Tiếp tục'}
                </span>
              </Button>
            )}

            {(s.deadline > 0 || s.remaining > 0) && s.phase === 'ACTIVE' && (
              <Button type="button" variant="outline" onClick={togglePause}>
                {s.remaining > 0 ? (
                  <Play className="h-4 w-4 text-emerald-700" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <Pause className="h-4 w-4 text-amber-700" strokeWidth={1.75} aria-hidden="true" />
                )}
                <span>
                  {s.remaining > 0 ? 'Tiếp tục đồng hồ' : 'Tạm dừng đồng hồ'}
                </span>
              </Button>
            )}

            {safeIndex > 0 && (
              <Button
                type="button"
                variant="outline"
                onClick={() => persist(jumpTo(s, lesson, safeIndex - 1))}
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Câu trước</span>
              </Button>
            )}

            {safeIndex < lesson.activities.length - 1 && (
              <Button
                type="button"
                variant="outline"
                onClick={() => persist(jumpTo(s, lesson, safeIndex + 1))}
              >
                <span>Câu kế</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </Button>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={() => setResetDialogOpen(true)}
            >
              <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Dạy lại từ đầu</span>
            </Button>

            {classId && online && (
              <Button
                type="button"
                variant="secondary"
                onClick={saveSessionToClass}
              >
                <Save className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Lưu lên lớp</span>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-wrap items-center gap-3 p-3.5">
          {ACTIVITY_PHASE_GROUPS.map((grp) => {
            const indexedItems = lesson.activities
              .map((act, idx) => ({ act, idx }))
              .filter(({ act }) => act.phase === grp.key);
            if (indexedItems.length === 0) {
              return null;
            }
            return (
              <div
                key={grp.key}
                className="flex flex-wrap items-center gap-1.5 rounded-lg border border-border bg-muted/40 px-2.5 py-1.5"
              >
                <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground mr-1">
                  {grp.label}
                </span>
                {indexedItems.map(({ act, idx }) => {
                  const isCurrent =
                    s.phase !== 'LOBBY' &&
                    s.phase !== 'SUMMARY' &&
                    safeIndex === idx;
                  return (
                    <button
                      key={act.id}
                      type="button"
                      title={act.prompt}
                      aria-current={isCurrent ? 'step' : undefined}
                      onClick={() => persist(jumpTo(s, lesson, idx))}
                      className={cn(
                        'inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 font-mono text-xs font-bold tabular-nums transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        isCurrent
                          ? 'bg-primary text-primary-foreground shadow-sm'
                          : 'bg-card text-foreground border border-border hover:bg-accent',
                      )}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </CardContent>
      </Card>

      {err && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <AlertDescription>{err}</AlertDescription>
        </Alert>
      )}
      {savedMsg && (
        <Alert variant="success">
          <AlertDescription className="font-semibold">{savedMsg}</AlertDescription>
        </Alert>
      )}

      {s.phase !== 'LOBBY' && s.phase !== 'SUMMARY' && (
        <renderer.Host
          key={`${resetEpoch}:${activity.id}`}
          activity={exercise(activity)}
          phase={s.phase}
          own={answers[activity.id]}
          reveal={reveal}
          interactive
          disabled={s.phase !== 'ACTIVE' || s.remaining > 0}
          submit={(value) => {
            try {
              grade(activity, value);
              persist(s, { ...answers, [activity.id]: value });
            } catch (e) {
              setErr(
                e instanceof Error ? e.message : 'Kiểm tra lại lựa chọn',
              );
            }
          }}
        />
      )}

      {s.phase === 'SUMMARY' && projectorSummary && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="text-lg sm:text-xl">
                  Tổng kết Tiết học (Máy chiếu trực tiếp)
                </CardTitle>
                <CardDescription>
                  Đã thực hiện {Object.keys(answers).length}/
                  {lesson.activities.length} hoạt động tương tác.
                </CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => downloadReport(exportRows, 'csv', lesson.title)}
                >
                  <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Xuất CSV</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => downloadReport(exportRows, 'html', lesson.title)}
                >
                  <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Xuất HTML</span>
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-muted text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="border-b border-border px-3 py-2.5">Hoạt động</th>
                    <th className="border-b border-border px-3 py-2.5">Trạng thái</th>
                    <th className="border-b border-border px-3 py-2.5">Điểm ghi nhận</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {projectorSummary.rounds.map((r) => (
                    <tr key={r.id}>
                      <td className="px-3 py-2 font-medium">{r.prompt}</td>
                      <td className="px-3 py-2">
                        <Badge variant={r.count > 0 ? 'success' : 'secondary'}>
                          {r.count > 0 ? 'Đã thực hiện' : 'Chưa làm'}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 font-mono font-bold tabular-nums">
                        {r.points}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Dạy lại tiết này từ đầu?</DialogTitle>
            <DialogDescription>
              Toàn bộ lựa chọn tạm thời trên máy chiếu cho tiết học này sẽ được đặt lại về màn hình chờ.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setResetDialogOpen(false)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                setResetDialogOpen(false);
                setSavedMsg('');
                persist(initial(), {}, resetEpoch + 1);
              }}
            >
              Xác nhận dạy lại
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function QR({
  room,
  variant = 'compact',
}: {
  room: ActiveRoomInfo;
  variant?: 'hero' | 'compact';
}) {
  let baseUrl = location.origin;
  if (location.hostname === 'gvcd.pcd.lol') {
    baseUrl = 'https://cdk12.pcd.lol';
  } else if (location.hostname === 'gv.localhost') {
    const portSuffix = location.port ? `:${location.port}` : '';
    baseUrl = `${location.protocol}//hs.localhost${portSuffix}`;
  }
  const url = `${baseUrl}/${room.slug}/${room.code}`;

  const [img, setImg] = useState('');
  const [zoomOpen, setZoomOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    QRCode.toDataURL(url, { width: 380, margin: 1 })
      .then(setImg)
      .catch(console.error);
  }, [url]);

  function copyJoinUrl() {
    navigator.clipboard
      ?.writeText(url)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      })
      .catch(() => {
        // Clipboard API unavailable.
      });
  }

  return (
    <>
      {variant === 'hero' ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-primary/20 bg-gradient-to-b from-blue-50/80 to-white p-4 text-center shadow-sm">
          {img && (
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              className="group relative overflow-hidden rounded-xl border-2 border-border bg-white p-2 shadow-sm transition-shadow hover:shadow-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              title="Nhấn để phóng to toàn màn hình"
            >
              <img
                src={img}
                width={200}
                height={200}
                alt={`QR phòng ${room.code}`}
                className="block h-auto w-44 sm:w-48 rounded"
              />
            </button>
          )}

          <div className="space-y-1 w-full">
            <div className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
              Mã phòng tham gia
            </div>
            <div className="font-mono text-3xl sm:text-4xl font-black tracking-[0.22em] text-primary tabular-nums">
              {room.code}
            </div>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex max-w-full items-center justify-center gap-1 truncate text-xs font-semibold text-primary"
            >
              <span className="truncate">{url}</span>
              <ExternalLink className="h-3 w-3 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>

          <div className="flex w-full gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => setZoomOpen(true)}
            >
              <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Phóng to toàn màn hình</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={copyJoinUrl}
              aria-label="Sao chép liên kết phòng"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-700" strokeWidth={2} aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>
      ) : (
        <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-border bg-muted/50 px-3 py-1.5">
          <QrCode className="h-4 w-4 text-primary shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span className="text-xs font-semibold text-muted-foreground">Mã phòng</span>
          <strong className="font-mono text-base font-extrabold tracking-[0.16em] text-primary tabular-nums">
            {room.code}
          </strong>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 px-2.5"
            onClick={() => setZoomOpen(true)}
          >
            <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Hiện QR</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 px-2"
            onClick={copyJoinUrl}
            aria-label="Sao chép liên kết phòng"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-700" strokeWidth={2} aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            )}
          </Button>
        </div>
      )}

      <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
        <DialogContent className="max-w-md text-center">
          <DialogHeader className="text-center sm:text-center">
            <DialogTitle className="flex items-center justify-center gap-2 text-xl">
              <QrCode className="h-5 w-5 text-primary" strokeWidth={1.75} aria-hidden="true" />
              <span>Quét mã QR để vào phòng học</span>
            </DialogTitle>
            <DialogDescription>
              Hoặc truy cập đường dẫn và nhập mã phòng bên dưới.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col items-center gap-4 py-2">
            {img && (
              <div className="rounded-2xl border-2 border-border bg-white p-3 shadow-sm">
                <img
                  src={img}
                  width={300}
                  height={300}
                  alt={`QR phòng ${room.code}`}
                  className="block h-auto w-64 sm:w-72"
                />
              </div>
            )}
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Mã phòng 6 ký tự
              </div>
              <div className="font-mono text-4xl sm:text-5xl font-black tracking-[0.25em] text-primary tabular-nums">
                {room.code}
              </div>
            </div>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="break-all font-mono text-sm font-semibold text-primary"
            >
              {url}
            </a>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Login({
  online,
  done,
}: {
  online: boolean;
  done: () => void;
}) {
  const [reg, setReg] = useState(false);
  const [err, setErr] = useState('');
  const [siteKey, setSiteKey] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!online) {
      return;
    }
    api<{ siteKey: string }>('config')
      .then((d) => setSiteKey(d.siteKey))
      .catch(() => {
        // Ignore transient network errors when offline.
      });
  }, [online]);

  useEffect(() => {
    if (!reg || !siteKey || !online) {
      return;
    }
    const script = document.createElement('script');
    script.src =
      'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    let widgetId: string | undefined;
    script.onload = () => {
      if (ref.current && (window as any).turnstile) {
        widgetId = (window as any).turnstile.render(ref.current, {
          sitekey: siteKey,
        });
      }
    };
    document.head.append(script);
    return () => {
      if (widgetId && (window as any).turnstile) {
        (window as any).turnstile.remove(widgetId);
      }
      script.remove();
    };
  }, [reg, siteKey, online]);

  if (!online) {
    return null;
  }

  return (
    <Card className="mx-auto max-w-lg shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
          {reg ? (
            <UserPlus className="h-5 w-5 text-primary" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <LogIn className="h-5 w-5 text-primary" strokeWidth={1.75} aria-hidden="true" />
          )}
          <span>
            {reg ? 'Đăng ký tài khoản giáo viên' : 'Đăng nhập cổng giáo viên'}
          </span>
        </CardTitle>
        <CardDescription>
          Đăng nhập để quản lý lớp học, mở phòng QR thời gian thực và lưu lịch sử giảng dạy.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = Object.fromEntries(new FormData(e.currentTarget));
            try {
              await api(reg ? 'register' : 'login', {
                body: {
                  ...form,
                  challenge: form['cf-turnstile-response'],
                },
              });
              setErr('');
              done();
            } catch (error) {
              setErr(error instanceof Error ? error.message : 'Lỗi đăng nhập');
              (window as any).turnstile?.reset();
            }
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="auth-email">Email giáo viên</Label>
            <Input id="auth-email" name="email" type="email" required />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="auth-password">
              Mật khẩu {reg ? '(tối thiểu 10 ký tự)' : ''}
            </Label>
            <Input
              id="auth-password"
              name="password"
              type="password"
              required
              minLength={reg ? 10 : 1}
            />
          </div>

          {reg && (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="auth-name">Tên hiển thị</Label>
                <Input id="auth-name" name="name" required maxLength={80} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="auth-invite">Mã mời giáo viên</Label>
                <Input id="auth-invite" name="invite" />
              </div>
              <div ref={ref} />
            </>
          )}

          {err && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <AlertDescription>{err}</AlertDescription>
            </Alert>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Button type="submit">
              {reg ? 'Tạo tài khoản' : 'Đăng nhập'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setErr('');
                setReg(!reg);
              }}
            >
              {reg ? 'Đã có tài khoản' : 'Đăng ký mới'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export default function Host() {
  const [online, setOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [me, setMe] = useState<TeacherProfile | null>(null);
  const [classes, setClasses] = useState<ClassItem[] | null>(null);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [history, setHistory] = useState<ReportSessionRow[]>([]);
  const [mode, setMode] = useState<'group' | 'individual'>('group');
  const [err, setErr] = useState('');

  // Dialog states (replaces window.confirm & raw <details>)
  const [createClassOpen, setCreateClassOpen] = useState(false);
  const [editClassOpen, setEditClassOpen] = useState(false);
  const [deleteClassOpen, setDeleteClassOpen] = useState(false);
  const [detailSession, setDetailSession] = useState<ReportSessionRow | null>(
    null,
  );

  const [room, setRoom] = useState<ActiveRoomInfo | null>(() => {
    try {
      const saved = sessionStorage.getItem(ACTIVE_ROOM_KEY);
      return saved ? (JSON.parse(saved) as ActiveRoomInfo) : null;
    } catch {
      return null;
    }
  });

  const [projection, setProjection] = useState<{
    id: string;
    start: number;
    startActive?: boolean;
  } | null>(null);

  const launchLesson =
    typeof location !== 'undefined'
      ? new URLSearchParams(location.search).get('lesson')
      : null;

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  function updateRoom(nextRoom: ActiveRoomInfo | null) {
    setRoom(nextRoom);
    try {
      if (nextRoom) {
        sessionStorage.setItem(ACTIVE_ROOM_KEY, JSON.stringify(nextRoom));
      } else {
        sessionStorage.removeItem(ACTIVE_ROOM_KEY);
      }
    } catch {
      // Ignore storage error.
    }
  }

  async function reload() {
    if (!navigator.onLine) {
      return;
    }
    try {
      const [profile, list] = await Promise.all([
        api<TeacherProfile>('me'),
        api<ClassItem[]>('classes'),
      ]);
      setMe(profile);
      setClasses(list);
      setSelectedClassId((prev) => {
        const matched = list.find((c) => c.id === prev) ?? list[0];
        if (matched) {
          setMode(matched.default_play_mode);
          return matched.id;
        }
        return '';
      });
      setErr('');
    } catch {
      setMe(null);
      setClasses(null);
    }
  }

  useEffect(() => {
    if (online) {
      reload();
    }
  }, [online]);

  useEffect(() => {
    let active = true;
    setHistory([]);
    if (selectedClassId && !room && online) {
      api<ReportSessionRow[]>(`classes/${selectedClassId}/history`)
        .then((rows) => {
          if (active) {
            setHistory(rows);
          }
        })
        .catch((e) => {
          if (active && online && navigator.onLine) {
            setErr(e instanceof Error ? e.message : 'Lỗi tải lịch sử');
          }
        });
    }
    return () => {
      active = false;
    };
  }, [selectedClassId, room, online]);

  const currentClass = classes?.find((c) => c.id === selectedClassId);

  function openProjector(id: string, start = 0, fromLive = false) {
    setProjection({ id, start, startActive: fromLive });
  }

  if (projection) {
    return (
      <Projector
        id={projection.id}
        start={projection.start}
        startActive={projection.startActive}
        classId={selectedClassId}
        online={online}
        leave={() => setProjection(null)}
      />
    );
  }

  if (room) {
    return (
      <Live
        host
        name={me?.displayName || 'GV'}
        path={`/ws/host/${room.id}`}
        qrLobby={<QR room={room} variant="hero" />}
        qrCompact={<QR room={room} variant="compact" />}
        offline={(lessonId, idx) => openProjector(lessonId, idx, true)}
        leave={() => updateRoom(null)}
      />
    );
  }

  const lessonIds = Array.from(
    { length: 12 },
    (_, i) => `tiet_${String(i + 1).padStart(2, '0')}`,
  );

  const orderedLessonIds =
    launchLesson && lessonIds.includes(launchLesson)
      ? [launchLesson, ...lessonIds.filter((id) => id !== launchLesson)]
      : lessonIds;

  const lessonsGrid = (
    <div className="space-y-4">
      {launchLesson && lessons[launchLesson] && (
        <Alert variant="info">
          <Sparkles className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <AlertTitle>Đang mở từ liên kết bài giảng</AlertTitle>
          <AlertDescription>
            <strong>{lessons[launchLesson].title}</strong> được ưu tiên lên đầu danh sách.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {orderedLessonIds.map((id) => {
          const lesson = lessons[id];
          const isHighlighted = launchLesson === id;
          const tietNum = Number(id.slice(5));

          return (
            <Card
              key={id}
              className={cn(
                'flex flex-col justify-between transition-shadow hover:shadow-md',
                isHighlighted && 'border-primary ring-2 ring-primary/30 bg-blue-50/30',
                !lesson && 'bg-muted/40 opacity-85',
              )}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="outline" className="font-mono font-bold">
                    Tiết {String(tietNum).padStart(2, '0')}
                  </Badge>
                  {lesson ? (
                    <Badge variant="success">Sẵn sàng</Badge>
                  ) : (
                    <Badge variant="secondary">Chờ nạp dữ liệu</Badge>
                  )}
                </div>

                <CardTitle className="pt-2 text-base leading-snug">
                  {lesson?.title || `Tiết ${tietNum}`}
                </CardTitle>

                {isHighlighted && (
                  <div className="pt-1">
                    <Badge variant="info">Đang chọn từ liên kết</Badge>
                  </div>
                )}
              </CardHeader>

              <CardContent className="space-y-3 pb-4">
                {lesson ? (
                  <>
                    <div className="text-xs font-medium text-muted-foreground tabular-nums">
                      {lesson.activities.length} hoạt động tương tác
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {lesson.coreCodes.map((code) => (
                        <Badge
                          key={code}
                          variant="secondary"
                          className="font-mono text-[11px]"
                        >
                          {code}
                        </Badge>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Nội dung tiết học đang được biên soạn và sẽ cập nhật sau.
                  </p>
                )}
              </CardContent>

              {lesson && (
                <CardFooter className="border-t border-border/70 pt-3 flex-wrap">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => openProjector(id)}
                  >
                    <Monitor className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    <span>Máy chiếu</span>
                  </Button>
                  {selectedClassId && online && (
                    <Button
                      type="button"
                      size="sm"
                      className="flex-1"
                      onClick={async () => {
                        try {
                          const created = await api<ActiveRoomInfo>(
                            `classes/${selectedClassId}/sessions`,
                            { body: { lesson: id, mode } },
                          );
                          updateRoom(created);
                        } catch (e) {
                          setErr(
                            e instanceof Error
                              ? e.message
                              : 'Không mở được phòng QR',
                          );
                        }
                      }}
                    >
                      <QrCode className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      <span>Mở phòng QR</span>
                    </Button>
                  )}
                </CardFooter>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );

  const detailSummary = detailSession
    ? parseSummaryJson(detailSession.summary_json)
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Phòng dạy học AI · Lớp 12
          </h1>
          <p className="text-sm text-muted-foreground">
            Bảng điều khiển giáo viên · Máy chiếu 16:9 &amp; Phòng QR tương tác trực tiếp
          </p>
        </div>

        {me && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card px-3.5 py-2 shadow-sm">
            <div className="flex items-center gap-2 text-sm">
              <UserCheck className="h-4 w-4 text-primary" strokeWidth={1.75} aria-hidden="true" />
              <span>
                GV: <strong className="text-foreground">{me.displayName}</strong>{' '}
                <span className="hidden sm:inline text-muted-foreground">
                  ({me.email})
                </span>
              </span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={async () => {
                await api('logout', { body: {} });
                setMe(null);
                setClasses(null);
                setSelectedClassId('');
                setHistory([]);
              }}
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Đăng xuất</span>
            </Button>
          </div>
        )}
      </div>

      {!online && (
        <Alert variant="warning" role="status">
          <WifiOff className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <AlertTitle>Chế độ Ngoại tuyến (Offline PWA)</AlertTitle>
          <AlertDescription>
            Thiết bị đang mất kết nối mạng. Tất cả 12 tiết ở chế độ{' '}
            <strong>Máy chiếu trực tiếp</strong> được đưa lên đầu để dạy học ngay mà không cần đăng nhập.
          </AlertDescription>
        </Alert>
      )}

      {err && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <AlertDescription>{err}</AlertDescription>
        </Alert>
      )}

      {!online && (
        <section className="space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
            <BookOpen className="h-5 w-5 text-primary" strokeWidth={1.75} aria-hidden="true" />
            <span>Chương trình 12 tiết (Máy chiếu Offline)</span>
          </h2>
          {lessonsGrid}
        </section>
      )}

      {classes === null ? (
        online && (
          <div className="space-y-8">
            <Login online={online} done={reload} />
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
                  <BookOpen className="h-5 w-5 text-primary" strokeWidth={1.75} aria-hidden="true" />
                  <span>Chương trình 12 tiết (Dùng nhanh Máy chiếu)</span>
                </h2>
              </div>
              {lessonsGrid}
            </section>
          </div>
        )
      ) : (
        <div className="space-y-5">
          {classes.length > 0 ? (
            <Card className="border-blue-200 bg-white/95">
              <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2.5">
                  <GraduationCap className="h-5 w-5 text-primary shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <Label htmlFor="active-class-select" className="text-sm">
                    Lớp đang dạy:
                  </Label>
                  <select
                    id="active-class-select"
                    value={selectedClassId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setSelectedClassId(id);
                      const cls = classes.find((c) => c.id === id);
                      if (cls) {
                        setMode(cls.default_play_mode);
                      }
                    }}
                    className="min-h-10 rounded-md border border-input bg-card px-3 py-1.5 text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.school_year}) — /{c.slug}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-muted-foreground">
                    Chế độ phòng QR:
                  </span>
                  <div className="inline-flex rounded-lg border border-border bg-muted p-0.5">
                    <button
                      type="button"
                      onClick={() => setMode('group')}
                      className={cn(
                        'rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                        mode === 'group'
                          ? 'bg-card text-foreground shadow-sm'
                          : 'text-muted-foreground hover:text-foreground',
                      )}
                    >
                      Theo nhóm
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('individual')}
                      className={cn(
                        'rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                        mode === 'individual'
                          ? 'bg-card text-foreground shadow-sm'
                          : 'text-muted-foreground hover:text-foreground',
                      )}
                    >
                      Cá nhân
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Alert variant="info">
              <GraduationCap className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <AlertTitle>Chưa có lớp học nào</AlertTitle>
              <AlertDescription className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span>Hãy tạo lớp học đầu tiên để mở phòng QR và lưu lịch sử giảng dạy.</span>
                <Button size="sm" onClick={() => setCreateClassOpen(true)}>
                  <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  <span>Tạo lớp học mới</span>
                </Button>
              </AlertDescription>
            </Alert>
          )}

          <Tabs defaultValue="lessons">
            <TabsList>
              <TabsTrigger value="lessons">
                <BookOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Chương trình 12 tiết</span>
              </TabsTrigger>
              <TabsTrigger value="classes">
                <Users className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Quản lý lớp học</span>
              </TabsTrigger>
              <TabsTrigger value="history">
                <History className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Lịch sử buổi dạy</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="lessons">{lessonsGrid}</TabsContent>

            <TabsContent value="classes" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-foreground">
                    Danh sách lớp giảng dạy ({classes.length})
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Chọn lớp mặc định, cấu hình chế độ Nhóm/Cá nhân hoặc tạo lớp mới.
                  </p>
                </div>
                <Button type="button" onClick={() => setCreateClassOpen(true)}>
                  <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  <span>Tạo lớp học mới</span>
                </Button>
              </div>

              {classes.length > 0 && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {classes.map((cls) => {
                    const isSelected = cls.id === selectedClassId;
                    return (
                      <Card
                        key={cls.id}
                        className={cn(
                          'transition-shadow',
                          isSelected && 'border-primary ring-2 ring-primary/25',
                        )}
                      >
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <CardTitle className="text-base sm:text-lg">
                                {cls.name}
                              </CardTitle>
                              <CardDescription className="font-mono text-xs pt-0.5">
                                /{cls.slug} · Năm học {cls.school_year}
                              </CardDescription>
                            </div>
                            <Badge variant={isSelected ? 'default' : 'secondary'}>
                              {cls.default_play_mode === 'group'
                                ? 'Theo nhóm'
                                : 'Cá nhân'}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardFooter className="flex-wrap gap-2 border-t border-border/70 pt-3">
                          {!isSelected ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedClassId(cls.id);
                                setMode(cls.default_play_mode);
                              }}
                            >
                              Chọn lớp này
                            </Button>
                          ) : (
                            <Badge variant="success">Đang chọn</Badge>
                          )}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedClassId(cls.id);
                              setMode(cls.default_play_mode);
                              setEditClassOpen(true);
                            }}
                          >
                            <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                            <span>Sửa</span>
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:bg-rose-50 hover:text-destructive"
                            onClick={() => {
                              setSelectedClassId(cls.id);
                              setDeleteClassOpen(true);
                            }}
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                            <span>Xóa</span>
                          </Button>
                        </CardFooter>
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>

            <TabsContent value="history" className="space-y-4">
              {!selectedClassId ? (
                <Card>
                  <CardContent className="py-8 text-center text-sm text-muted-foreground">
                    Vui lòng tạo hoặc chọn một lớp học để xem lịch sử buổi dạy.
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <CardTitle className="text-base sm:text-lg">
                          Lịch sử buổi dạy · {currentClass?.name}
                        </CardTitle>
                        <CardDescription>
                          {history.length} buổi học đã được lưu cho lớp này.
                        </CardDescription>
                      </div>
                      {history.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              downloadReport(history, 'csv', currentClass?.name)
                            }
                          >
                            <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                            <span>Xuất báo cáo CSV</span>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              downloadReport(history, 'html', currentClass?.name)
                            }
                          >
                            <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                            <span>Xuất báo cáo HTML</span>
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    {history.length === 0 ? (
                      <p className="rounded-lg border border-dashed border-border py-8 text-center text-sm text-muted-foreground">
                        Chưa có buổi dạy nào được lưu cho lớp này.
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {history.map((session) => {
                          const lessonTitle =
                            lessons[session.lesson_id]?.title || session.lesson_id;
                          return (
                            <div
                              key={session.id}
                              className="flex flex-col gap-3 rounded-xl border border-border bg-muted/30 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div className="space-y-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <Badge variant="outline" className="font-mono">
                                    {session.lesson_id}
                                  </Badge>
                                  <Badge
                                    variant={
                                      session.mode === 'projector_direct'
                                        ? 'secondary'
                                        : 'info'
                                    }
                                  >
                                    {session.mode === 'projector_direct'
                                      ? 'Máy chiếu'
                                      : 'Quét QR'}
                                  </Badge>
                                  <Badge
                                    variant={
                                      session.status === 'active'
                                        ? 'success'
                                        : 'secondary'
                                    }
                                  >
                                    {session.status}
                                  </Badge>
                                </div>
                                <div className="font-semibold text-sm text-foreground truncate">
                                  {lessonTitle}
                                </div>
                                <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground tabular-nums">
                                  <span className="inline-flex items-center gap-1">
                                    <Clock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                                    {new Date(session.started_at).toLocaleString(
                                      'vi-VN',
                                    )}
                                  </span>
                                  <span className="inline-flex items-center gap-1">
                                    <Users className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                                    {session.participant_count ?? 0} người
                                  </span>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                {session.status === 'active' && currentClass && (
                                  <Button
                                    type="button"
                                    size="sm"
                                    onClick={() =>
                                      updateRoom({
                                        id: session.id!,
                                        slug: currentClass.slug,
                                        code: (session as any).room_code,
                                      })
                                    }
                                  >
                                    Trở lại phòng đang mở
                                  </Button>
                                )}
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setDetailSession(session)}
                                >
                                  <Eye className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                                  <span>Xem chi tiết</span>
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      )}

      {/* Create Class Dialog */}
      <Dialog open={createClassOpen} onOpenChange={setCreateClassOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Tạo lớp học mới</DialogTitle>
            <DialogDescription>
              Mã đường dẫn (slug) dùng làm đường dẫn rút gọn khi học sinh tham gia phòng QR.
            </DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              const formEl = e.currentTarget;
              const form = Object.fromEntries(new FormData(formEl));
              try {
                const list = await api<ClassItem[]>('classes', {
                  body: form,
                });
                setClasses(list);
                const created = list.find(
                  (c) => c.slug === String(form.slug).trim().toLowerCase(),
                );
                if (created) {
                  setSelectedClassId(created.id);
                  setMode(created.default_play_mode);
                }
                formEl.reset();
                setErr('');
                setCreateClassOpen(false);
              } catch (error) {
                setErr(
                  error instanceof Error
                    ? error.message
                    : 'Không tạo được lớp',
                );
              }
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="create-name">Tên lớp (VD: Lớp 12 Hóa Sinh)</Label>
              <Input id="create-name" name="name" required maxLength={100} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="create-slug">Mã lớp trên đường dẫn (slug)</Label>
              <Input
                id="create-slug"
                name="slug"
                pattern="[a-z0-9-]{2,32}"
                placeholder="hoasinh"
                className="font-mono"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="create-year">Năm học</Label>
              <Input
                id="create-year"
                name="school_year"
                defaultValue="2026-2027"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="create-mode">Chế độ mặc định</Label>
              <select
                id="create-mode"
                name="default_play_mode"
                defaultValue="group"
                className="flex min-h-11 w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="group">Theo nhóm</option>
                <option value="individual">Cá nhân</option>
              </select>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateClassOpen(false)}
              >
                Hủy
              </Button>
              <Button type="submit">Tạo lớp học</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Class Dialog */}
      <Dialog open={editClassOpen} onOpenChange={setEditClassOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Chỉnh sửa thông tin lớp</DialogTitle>
            <DialogDescription>
              Cập nhật tên lớp, năm học và chế độ tham gia QR mặc định.
            </DialogDescription>
          </DialogHeader>
          {currentClass && (
            <form
              key={currentClass.id}
              className="space-y-4"
              onSubmit={async (e) => {
                e.preventDefault();
                const form = Object.fromEntries(new FormData(e.currentTarget));
                try {
                  await api(`classes/${currentClass.id}`, {
                    method: 'PATCH',
                    body: form,
                  });
                  setEditClassOpen(false);
                  await reload();
                } catch (error) {
                  setErr(
                    error instanceof Error
                      ? error.message
                      : 'Không cập nhật được lớp',
                  );
                }
              }}
            >
              <div className="space-y-1.5">
                <Label htmlFor="edit-name">Tên lớp</Label>
                <Input
                  id="edit-name"
                  name="name"
                  defaultValue={currentClass.name}
                  required
                  maxLength={100}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-year">Năm học</Label>
                <Input
                  id="edit-year"
                  name="school_year"
                  defaultValue={currentClass.school_year}
                  required
                  maxLength={32}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-mode">Hình thức mặc định</Label>
                <select
                  id="edit-mode"
                  name="default_play_mode"
                  defaultValue={currentClass.default_play_mode}
                  className="flex min-h-11 w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="group">Theo nhóm</option>
                  <option value="individual">Cá nhân</option>
                </select>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditClassOpen(false)}
                >
                  Hủy
                </Button>
                <Button type="submit">Lưu thay đổi</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Class Confirmation Dialog */}
      <Dialog open={deleteClassOpen} onOpenChange={setDeleteClassOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Xóa lớp học?</DialogTitle>
            <DialogDescription>
              Xóa lớp <strong>{currentClass?.name}</strong> và toàn bộ lịch sử buổi dạy của lớp này? Thao tác không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteClassOpen(false)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={async () => {
                if (!currentClass) return;
                setDeleteClassOpen(false);
                try {
                  await api(`classes/${currentClass.id}`, {
                    method: 'DELETE',
                  });
                  await reload();
                } catch (e) {
                  setErr(
                    e instanceof Error ? e.message : 'Không xóa được lớp',
                  );
                }
              }}
            >
              Xác nhận xóa lớp
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Session History Detail Dialog */}
      <Dialog
        open={Boolean(detailSession)}
        onOpenChange={(open) => {
          if (!open) setDetailSession(null);
        }}
      >
        <DialogContent className="flex max-h-[85vh] max-w-3xl flex-col overflow-hidden">
          <DialogHeader>
            <DialogTitle>
              Chi tiết buổi dạy · {detailSession?.lesson_id}
            </DialogTitle>
            <DialogDescription>
              {detailSession &&
                `${new Date(detailSession.started_at).toLocaleString('vi-VN')} · ${
                  detailSession.mode === 'projector_direct'
                    ? 'Máy chiếu trực tiếp'
                    : 'Quét QR'
                } · ${detailSession.participant_count ?? 0} người tham gia`}
            </DialogDescription>
          </DialogHeader>

          {detailSummary ? (
            <div className="min-h-0 flex-1 space-y-4 overflow-auto pr-1">
              <div className="flex flex-wrap gap-3">
                <Badge variant="info" className="px-3 py-1 font-mono text-sm tabular-nums">
                  Điểm trung bình: {detailSummary.averageScore}
                </Badge>
                <Badge variant="secondary" className="px-3 py-1 font-mono text-sm tabular-nums">
                  Số vòng: {detailSummary.rounds.length}
                </Badge>
              </div>
              <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="bg-muted text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="border-b border-border px-3 py-2.5">Hoạt động</th>
                      <th className="border-b border-border px-3 py-2.5">Lượt nộp</th>
                      <th className="border-b border-border px-3 py-2.5">Tổng điểm</th>
                      <th className="border-b border-border px-3 py-2.5">Phân bố</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {detailSummary.rounds.map((r) => (
                      <tr key={r.id}>
                        <td className="px-3 py-2 font-mono text-xs font-semibold">
                          {r.id}
                        </td>
                        <td className="px-3 py-2 font-mono tabular-nums">
                          {r.count}
                        </td>
                        <td className="px-3 py-2 font-mono font-bold tabular-nums">
                          {r.points}
                        </td>
                        <td className="px-3 py-2 text-xs text-muted-foreground">
                          {formatTallyReadable(r.tally)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <p className="py-4 text-sm text-muted-foreground">
              Chưa có dữ liệu tổng kết chi tiết cho phiên này.
            </p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
