import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  Lock,
  Monitor,
  Pause,
  Play,
  Power,
  Trophy,
  Unlock,
  UserX,
  Users,
  Wifi,
  WifiOff,
  AlertCircle,
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { RoomLobby } from './components/RoomLobby';
import { mechanicRegistry } from './mechanics/registry';
import { downloadReport, type ReportSessionRow } from './report';
import type { Answer, RoomSnapshot } from './types';

export const PHASE_LABELS: Record<string, string> = {
  LOBBY: 'Đợi vào lớp',
  ACTIVE: 'Đang trả lời',
  LOCKED: 'Đã khóa câu',
  REVEAL_EXPLANATION: 'Giải thích',
  SUMMARY: 'Tổng kết',
};

const ACTIVITY_PHASE_GROUPS = [
  { key: 'warmup', label: 'Khởi động' },
  { key: 'practice', label: 'Thực hành' },
  { key: 'assessment', label: 'Củng cố' },
] as const;

export function createUuid(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function Timer({
  deadline,
  remaining,
}: {
  deadline: number;
  remaining: number;
}) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    if (!deadline) {
      return;
    }
    const interval = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(interval);
  }, [deadline]);

  if (!deadline && !remaining) {
    return null;
  }

  const seconds = Math.ceil(
    (remaining || Math.max(0, deadline - now)) / 1000,
  );
  const urgent = seconds <= 5 && !remaining;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-mono text-sm font-bold tabular-nums shadow-sm',
        urgent
          ? 'bg-destructive text-destructive-foreground animate-pulse motion-reduce:animate-none'
          : 'bg-slate-900 text-white',
      )}
    >
      <Clock className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
      <span>
        {seconds} giây{remaining ? ' · Tạm dừng' : ''}
      </span>
    </span>
  );
}

export function Live({
  path,
  name,
  host = false,
  qr,
  qrLobby,
  qrCompact,
  leave,
  offline,
}: {
  path: string;
  name: string;
  host?: boolean;
  qr?: ReactNode;
  qrLobby?: ReactNode;
  qrCompact?: ReactNode;
  leave?: () => void;
  offline?: (lesson: string, index: number) => void;
}) {
  const [snapshot, setSnapshot] = useState<RoomSnapshot | null>(null);
  const [connected, setConnected] = useState(false);
  const [status, setStatus] = useState('Đang kết nối');
  const [error, setError] = useState('');
  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false);
  const [rosterOpen, setRosterOpen] = useState(false);

  const socketRef = useRef<WebSocket | null>(null);
  const nameRef = useRef(name);
  const tokenRef = useRef('');

  useEffect(() => {
    const prevName = nameRef.current;
    nameRef.current = name;
    if (
      !host &&
      prevName !== name &&
      socketRef.current?.readyState === WebSocket.OPEN &&
      tokenRef.current
    ) {
      socketRef.current.send(
        JSON.stringify({
          type: 'hello',
          name,
          token: tokenRef.current,
          rename: true,
        }),
      );
    }
  }, [name, host]);

  useEffect(() => {
    const storageKey = `sessionToken:${path}`;
    let token = localStorage.getItem(storageKey);
    if (!token) {
      token = createUuid();
      localStorage.setItem(storageKey, token);
    }
    tokenRef.current = token;

    let stopped = false;
    let delay = 500;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
    let pongTimer: ReturnType<typeof setTimeout> | undefined;
    let pingInterval: ReturnType<typeof setInterval> | undefined;

    function clearHeartbeat() {
      if (pingInterval) {
        clearInterval(pingInterval);
        pingInterval = undefined;
      }
      if (pongTimer) {
        clearTimeout(pongTimer);
        pongTimer = undefined;
      }
    }

    function connect() {
      if (stopped) {
        return;
      }
      clearTimeout(reconnectTimer);
      clearHeartbeat();

      const protocol = location.protocol === 'https:' ? 'wss://' : 'ws://';
      const ws = new WebSocket(`${protocol}${location.host}${path}`);
      socketRef.current = ws;

      ws.onopen = () => {
        ws.send(
          JSON.stringify({
            type: 'hello',
            name: nameRef.current,
            token,
          }),
        );
        pingInterval = setInterval(() => {
          if (ws.readyState !== WebSocket.OPEN) {
            return;
          }
          ws.send('ping');
          clearTimeout(pongTimer);
          pongTimer = setTimeout(() => {
            try {
              ws.close(4000, 'Heartbeat timeout');
            } catch {
              // Ignore.
            }
          }, 5000);
        }, 10000);
      };

      ws.onmessage = (event) => {
        if (event.data === 'pong') {
          clearTimeout(pongTimer);
          pongTimer = undefined;
          return;
        }
        const msg = JSON.parse(String(event.data)) as RoomSnapshot & {
          error?: string;
        };
        if (msg.error) {
          setError(msg.error);
          return;
        }
        delay = 500;
        setError('');
        setStatus('Đã kết nối');
        setConnected(true);
        setSnapshot(msg);
      };

      ws.onclose = (event) => {
        clearHeartbeat();
        setConnected(false);
        if (socketRef.current === ws) {
          socketRef.current = null;
        }
        setStatus(event.reason || 'Đang nối lại…');
        if (!stopped && event.code !== 1000 && event.code !== 1008) {
          reconnectTimer = setTimeout(connect, delay);
          delay = Math.min(delay * 2, 15000);
        }
      };
    }

    function handleOnline() {
      if (stopped) {
        return;
      }
      const ws = socketRef.current;
      if (
        !ws ||
        ws.readyState === WebSocket.CLOSED ||
        ws.readyState === WebSocket.CLOSING
      ) {
        delay = 500;
        setStatus('Mạng đã phục hồi, đang nối lại…');
        connect();
      }
    }

    window.addEventListener('online', handleOnline);
    connect();

    return () => {
      stopped = true;
      window.removeEventListener('online', handleOnline);
      clearTimeout(reconnectTimer);
      clearHeartbeat();
      if (socketRef.current) {
        try {
          socketRef.current.close(1000, 'Rời trang');
        } catch {
          // Ignore.
        }
      }
    };
  }, [path]);

  const s = snapshot?.state;

  function send(type: string, extra: Record<string, unknown> = {}) {
    const ws = socketRef.current;
    if (ws?.readyState !== WebSocket.OPEN || !s) {
      return;
    }
    ws.send(
      JSON.stringify({
        type,
        index: s.index,
        phase: s.phase,
        ...extra,
      }),
    );
  }

  const nextLabels: Record<string, string> = {
    LOBBY: 'Bắt đầu bài học',
    ACTIVE: 'Khóa câu trả lời',
    LOCKED: 'Mở giải thích',
    REVEAL_EXPLANATION: 'Câu tiếp theo',
  };
  const nextLabel = s ? nextLabels[s.phase] ?? 'Tiếp tục' : 'Bắt đầu';

  const activity = snapshot?.activity ?? null;
  const renderer = activity ? mechanicRegistry[activity.mechanic] : null;
  const summary = snapshot?.summary;

  const summaryRowsForExport: ReportSessionRow[] =
    summary && s
      ? [
          {
            id: s.id,
            lesson_id: s.lesson,
            mode: 'phone_qr',
            status: 'completed',
            started_at: Date.now(),
            participant_count: summary.totalParticipants,
            summary_json: JSON.stringify(summary),
          },
        ]
      : [];

  return (
    <div className="space-y-4">
      <div
        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5 shadow-sm"
        role="status"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={connected ? 'success' : 'warning'}>
            {connected ? (
              <Wifi className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            ) : (
              <WifiOff className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            )}
            <span>{status}</span>
          </Badge>

          {s && (
            <>
              <Badge variant="info">{PHASE_LABELS[s.phase] || s.phase}</Badge>
              <Badge variant="secondary">
                <Users className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>{s.mode === 'group' ? 'Theo nhóm' : 'Cá nhân'}</span>
              </Badge>
              {s.totalActivities && s.phase !== 'LOBBY' && s.phase !== 'SUMMARY' && (
                <Badge variant="outline" className="font-mono tabular-nums">
                  Câu {s.index + 1}/{s.totalActivities}
                </Badge>
              )}
              {s.lessonTitle && (
                <span className="text-xs sm:text-sm font-medium text-muted-foreground">
                  {s.lessonTitle}
                </span>
              )}
            </>
          )}
        </div>

        {leave && (
          <Button type="button" variant="outline" size="sm" onClick={leave}>
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Về bảng điều khiển lớp</span>
          </Button>
        )}
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <AlertDescription className="font-semibold">{error}</AlertDescription>
        </Alert>
      )}

      {s && s.phase === 'LOBBY' && (
        <RoomLobby
          host={host}
          connected={connected}
          lessonTitle={s.lessonTitle}
          mode={s.mode}
          locked={s.locked}
          roster={snapshot?.roster ?? []}
          selfId={snapshot?.selfId}
          playerName={name}
          activitiesMeta={s.activitiesMeta}
          qrHero={qrLobby ?? qr}
          onStart={() => send('next')}
          onJump={(targetIndex) => send('jump', { targetIndex })}
          onToggleLock={() => send('lock')}
          onKick={(id) => send('kick', { id })}
          onSwitchOffline={offline ? () => offline(s.lesson, s.index) : undefined}
          onRequestClose={() => setConfirmCloseOpen(true)}
        />
      )}

      {s && s.phase !== 'LOBBY' && (
        <>
          <Card className="overflow-hidden border-border shadow-sm">
            <CardContent className="p-4 sm:p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Timer deadline={s.deadline} remaining={s.remaining} />
                  {activity?.requirementCode && (
                    <Badge variant="secondary" className="font-mono">
                      YCCĐ {activity.requirementCode}
                    </Badge>
                  )}
                </div>
                {host && (qrCompact ?? qr) && s.phase !== 'SUMMARY' && (
                  <div>{qrCompact ?? qr}</div>
                )}
              </div>

              <h1
                className={cn(
                  'font-bold tracking-tight text-foreground leading-snug',
                  host
                    ? 'text-xl sm:text-2xl lg:text-3xl'
                    : 'text-lg sm:text-xl',
                )}
              >
                {s.phase === 'SUMMARY'
                  ? 'Tổng kết buổi học'
                  : activity?.prompt || 'Đang tải hoạt động…'}
              </h1>

              {host && s.phase !== 'SUMMARY' && (
                <div className="flex flex-wrap items-center gap-2 pt-1" role="toolbar" aria-label="Điều khiển lớp">
                  <Button
                    type="button"
                    size="lg"
                    disabled={!connected}
                    onClick={() => send('next')}
                  >
                    <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    <span>{nextLabel}</span>
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => send('lock')}
                  >
                    {s.locked ? (
                      <Unlock className="h-4 w-4 text-emerald-700" strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <Lock className="h-4 w-4 text-amber-700" strokeWidth={1.75} aria-hidden="true" />
                    )}
                    <span>{s.locked ? 'Mở cho vào trễ' : 'Khóa phòng'}</span>
                  </Button>

                  <Button
                    type="button"
                    variant={s.ranking ? 'secondary' : 'outline'}
                    onClick={() => send('ranking')}
                  >
                    <Trophy className="h-4 w-4 text-amber-600" strokeWidth={1.75} aria-hidden="true" />
                    <span>{s.ranking ? 'Ẩn xếp hạng' : 'Hiện xếp hạng'}</span>
                  </Button>

                  {(s.deadline > 0 || s.remaining > 0) && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => send('pause')}
                    >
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

                  {offline && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => offline(s.lesson, s.index)}
                    >
                      <Monitor className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      <span>Chuyển sang Máy chiếu</span>
                    </Button>
                  )}

                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => setConfirmCloseOpen(true)}
                  >
                    <Power className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    <span>Đóng phiên</span>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {host &&
            s.phase !== 'SUMMARY' &&
            s.activitiesMeta &&
            s.activitiesMeta.length > 0 && (
              <Card>
                <CardContent className="flex flex-wrap items-center gap-3 p-3.5">
                  {ACTIVITY_PHASE_GROUPS.map((grp) => {
                    const items = s.activitiesMeta!.filter(
                      (m) => m.phase === grp.key,
                    );
                    if (items.length === 0) {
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
                        {items.map((item) => {
                          const isCurrent = s.index === item.index;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              title={item.prompt}
                              aria-current={isCurrent ? 'step' : undefined}
                              onClick={() =>
                                send('jump', { targetIndex: item.index })
                              }
                              className={cn(
                                'inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 font-mono text-xs font-bold tabular-nums transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                isCurrent
                                  ? 'bg-primary text-primary-foreground shadow-sm'
                                  : 'bg-card text-foreground border border-border hover:bg-accent',
                              )}
                            >
                              {item.index + 1}
                            </button>
                          );
                        })}
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            )}

          {activity && renderer && s.phase !== 'SUMMARY' && (
            <div>
              {host ? (
                <renderer.Host
                  activity={activity}
                  phase={s.phase}
                  stats={snapshot?.stats}
                  reveal={snapshot?.reveal}
                  interactive={false}
                />
              ) : (
                <renderer.Player
                  key={activity.id}
                  activity={activity}
                  phase={s.phase}
                  own={snapshot?.own}
                  stats={snapshot?.stats}
                  reveal={snapshot?.reveal}
                  disabled={!connected || s.phase !== 'ACTIVE' || s.remaining > 0}
                  submit={(value: Answer) => send('answer', { value })}
                  onVoteCard={(targetId, remove) =>
                    send('vote_card', { targetId, remove })
                  }
                />
              )}
            </div>
          )}

          {s.phase === 'SUMMARY' && summary && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Card>
                  <CardContent className="p-5">
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Số người / nhóm tham gia
                    </span>
                    <div className="mt-1 font-mono text-3xl font-extrabold text-primary tabular-nums">
                      {summary.totalParticipants}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5">
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Điểm trung bình lớp
                    </span>
                    <div className="mt-1 font-mono text-3xl font-extrabold text-foreground tabular-nums">
                      {summary.averageScore}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5">
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Số vòng đã thực hiện
                    </span>
                    <div className="mt-1 font-mono text-3xl font-extrabold text-emerald-700 tabular-nums">
                      {summary.rounds.length}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {summary.quizRanking.length > 0 && (
                <Card className="border-amber-300 bg-amber-50/40">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                      <Trophy className="h-5 w-5 text-amber-600" strokeWidth={1.75} aria-hidden="true" />
                      <span>Bảng xếp hạng Speed Quiz</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ol className="space-y-2">
                      {summary.quizRanking.map((entry, idx) => (
                        <li
                          key={idx}
                          className="flex items-center justify-between rounded-lg border border-amber-200 bg-white px-4 py-2.5 text-sm sm:text-base"
                        >
                          <div className="flex items-center gap-3">
                            <Badge
                              variant={idx === 0 ? 'warning' : 'secondary'}
                              className="w-7 justify-center font-mono"
                            >
                              {idx + 1}
                            </Badge>
                            <span className="font-semibold">{entry.name}</span>
                          </div>
                          <strong className="font-mono text-primary tabular-nums">
                            {entry.score} điểm
                          </strong>
                        </li>
                      ))}
                    </ol>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <CardTitle className="text-base sm:text-lg">
                      Chi tiết các hoạt động trong tiết
                    </CardTitle>
                    {host && (
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            downloadReport(
                              summaryRowsForExport,
                              'csv',
                              s.lessonTitle,
                            )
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
                            downloadReport(
                              summaryRowsForExport,
                              'html',
                              s.lessonTitle,
                            )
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
                  <div className="overflow-x-auto rounded-lg border border-border">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead className="bg-muted text-xs uppercase text-muted-foreground">
                        <tr>
                          <th className="border-b border-border px-3 py-2.5">Hoạt động</th>
                          <th className="border-b border-border px-3 py-2.5">Cơ chế</th>
                          <th className="border-b border-border px-3 py-2.5">Lượt nộp</th>
                          <th className="border-b border-border px-3 py-2.5">Tổng điểm</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {summary.rounds.map((r) => (
                          <tr key={r.id}>
                            <td className="px-3 py-2.5 font-medium">{r.prompt}</td>
                            <td className="px-3 py-2.5">
                              <Badge variant="secondary" className="font-mono text-xs">
                                {r.mechanic}
                              </Badge>
                            </td>
                            <td className="px-3 py-2.5 font-mono tabular-nums">
                              {r.count}
                            </td>
                            <td className="px-3 py-2.5 font-mono font-bold tabular-nums">
                              {r.points}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {snapshot?.ranking && s.phase !== 'SUMMARY' && (
            <Card className="border-amber-300 bg-amber-50/40">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                  <Trophy className="h-5 w-5 text-amber-600" strokeWidth={1.75} aria-hidden="true" />
                  <span>Bảng xếp hạng trực tiếp</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="space-y-2">
                  {snapshot.ranking.map((entry, idx) => (
                    <li
                      key={idx}
                      className="flex items-center justify-between rounded-lg border border-amber-200 bg-white px-4 py-2 text-sm sm:text-base"
                    >
                      <div className="flex items-center gap-3">
                        <Badge
                          variant={idx === 0 ? 'warning' : 'secondary'}
                          className="w-7 justify-center font-mono"
                        >
                          {idx + 1}
                        </Badge>
                        <span className="font-semibold">{entry.name}</span>
                      </div>
                      <strong className="font-mono text-primary tabular-nums">
                        {entry.score} điểm
                      </strong>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          )}

          {host && snapshot?.roster && (
            <Card>
              <CardHeader className="py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    aria-expanded={rosterOpen}
                    onClick={() => setRosterOpen(!rosterOpen)}
                    className="flex flex-1 items-center justify-between text-left font-bold text-sm sm:text-base cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md px-1"
                  >
                    <span className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-primary" strokeWidth={1.75} aria-hidden="true" />
                      <span>Danh sách lớp đang tham gia</span>
                      <Badge variant="secondary" className="font-mono tabular-nums">
                        {snapshot.roster.length}
                      </Badge>
                    </span>
                    {rosterOpen ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </CardHeader>
              {rosterOpen && (
                <CardContent className="pt-0">
                  {snapshot.roster.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-border py-4 text-center text-sm text-muted-foreground">
                      Chưa có học sinh hoặc nhóm nào vào phòng.
                    </p>
                  ) : (
                    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {snapshot.roster.map((player) => (
                        <li
                          key={player.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm"
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span
                              className={cn(
                                'h-2 w-2 shrink-0 rounded-full',
                                player.online !== false ? 'bg-emerald-500' : 'bg-slate-400',
                              )}
                              aria-hidden="true"
                            />
                            <span className="truncate font-semibold text-foreground">
                              {player.name}
                            </span>
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => send('kick', { id: player.id })}
                            className="h-8 px-2 text-destructive hover:bg-rose-50 hover:text-destructive"
                          >
                            <UserX className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                            <span>Mời ra</span>
                          </Button>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              )}
            </Card>
          )}
        </>
      )}

      <Dialog open={confirmCloseOpen} onOpenChange={setConfirmCloseOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Đóng phiên dạy học?</DialogTitle>
            <DialogDescription>
              Đóng phòng học hiện tại và lưu báo cáo tổng kết lên lịch sử của lớp. Học sinh sẽ không thể tiếp tục nộp bài.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmCloseOpen(false)}
            >
              Tiếp tục dạy
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                setConfirmCloseOpen(false);
                send('close');
              }}
            >
              Xác nhận đóng phiên
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
