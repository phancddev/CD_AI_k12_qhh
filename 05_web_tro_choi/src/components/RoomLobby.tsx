import { useState, type ReactNode } from 'react';
import {
  CheckCircle2,
  Lock,
  Monitor,
  Play,
  Power,
  QrCode,
  Radio,
  Unlock,
  UserX,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { PlayMode, RoomSnapshot, RosterPlayer } from '../types';

const AVATAR_PALETTES = [
  'bg-blue-600 text-white ring-blue-200',
  'bg-indigo-600 text-white ring-indigo-200',
  'bg-violet-600 text-white ring-violet-200',
  'bg-emerald-600 text-white ring-emerald-200',
  'bg-teal-600 text-white ring-teal-200',
  'bg-amber-500 text-slate-950 ring-amber-200',
  'bg-rose-600 text-white ring-rose-200',
  'bg-sky-600 text-white ring-sky-200',
] as const;

function getAvatarTone(seed: string): string {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return AVATAR_PALETTES[(hash >>> 0) % AVATAR_PALETTES.length];
}

function getMonogram(rawName: string): string {
  const words = rawName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) {
    return 'HS';
  }
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }
  return `${words[0][0] ?? ''}${words[words.length - 1][0] ?? ''}`.toUpperCase();
}

const PHASE_PHASE_LABELS: Record<string, string> = {
  warmup: 'Khởi động',
  practice: 'Thực hành',
  assessment: 'Củng cố',
};

export interface RoomLobbyProps {
  host: boolean;
  connected: boolean;
  lessonTitle?: string;
  mode: PlayMode;
  locked: boolean;
  roster: RosterPlayer[];
  selfId?: number;
  playerName: string;
  activitiesMeta?: NonNullable<RoomSnapshot['state']['activitiesMeta']>;
  qrHero?: ReactNode;
  onStart: () => void;
  onJump?: (targetIndex: number) => void;
  onToggleLock?: () => void;
  onKick?: (playerId: number) => void;
  onSwitchOffline?: () => void;
  onRequestClose?: () => void;
}

export function RoomLobby({
  host,
  connected,
  lessonTitle,
  mode,
  locked,
  roster,
  selfId,
  playerName,
  activitiesMeta = [],
  qrHero,
  onStart,
  onJump,
  onToggleLock,
  onKick,
  onSwitchOffline,
  onRequestClose,
}: RoomLobbyProps) {
  const [startIndex, setStartIndex] = useState(0);

  const unitLabel = mode === 'group' ? 'nhóm' : 'học sinh';
  const onlineCount = roster.filter((p) => p.online !== false).length;

  if (!host) {
    const selfPlayer =
      roster.find((p) => p.id === selfId) ??
      roster.find((p) => p.name === playerName);
    const displayName = selfPlayer?.name || playerName;

    return (
      <div className="space-y-4">
        <Card className="overflow-hidden border-primary/25 bg-gradient-to-br from-blue-50/90 via-white to-indigo-50/70 shadow-sm">
          <CardContent className="p-5 sm:p-6">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className={cn(
                    'flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-mono text-lg font-extrabold shadow-sm ring-4',
                    getAvatarTone(displayName),
                  )}
                  aria-hidden="true"
                >
                  {getMonogram(displayName)}
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="success">
                      <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                      <span>Bạn đã vào phòng</span>
                    </Badge>
                    <Badge variant="secondary">
                      {mode === 'group' ? 'Theo nhóm' : 'Cá nhân'}
                    </Badge>
                  </div>
                  <h1 className="truncate text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
                    {displayName}
                  </h1>
                  {lessonTitle && (
                    <p className="text-sm font-medium text-muted-foreground">
                      {lessonTitle}
                    </p>
                  )}
                </div>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-emerald-900">
                <Radio
                  className="h-4 w-4 shrink-0 text-emerald-600 animate-pulse motion-reduce:animate-none"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>Đang chờ giáo viên bấm Bắt đầu…</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" strokeWidth={1.75} aria-hidden="true" />
                <span
                  role="status"
                  aria-atomic="true"
                  className="text-sm sm:text-base font-bold text-foreground tabular-nums"
                >
                  {roster.length} {unitLabel} đang trong phòng chờ
                </span>
              </div>
              <Badge variant="outline" className="font-mono text-xs tabular-nums">
                {onlineCount} trực tuyến
              </Badge>
            </div>

            {roster.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border py-6 text-center text-sm text-muted-foreground">
                Đang đồng bộ danh sách lớp…
              </p>
            ) : (
              <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {roster.map((player) => {
                  const isMe =
                    selfId !== undefined
                      ? player.id === selfId
                      : player.name === displayName;
                  const isOnline = player.online !== false;

                  return (
                    <li
                      key={player.id}
                      className={cn(
                        'flex items-center gap-2.5 rounded-xl border p-2.5 transition-colors animate-in fade-in zoom-in-95 duration-200 motion-reduce:animate-none',
                        isMe
                          ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                          : 'border-border bg-white',
                        !isOnline && 'opacity-65',
                      )}
                    >
                      <div
                        className={cn(
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-extrabold ring-2',
                          getAvatarTone(player.name),
                        )}
                        aria-hidden="true"
                      >
                        {getMonogram(player.name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-sm font-bold text-foreground">
                            {player.name}
                          </span>
                          {isMe && (
                            <Badge variant="default" className="px-1.5 py-0 text-[10px]">
                              Bạn
                            </Badge>
                          )}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                          <span
                            className={cn(
                              'h-1.5 w-1.5 rounded-full',
                              isOnline ? 'bg-emerald-500' : 'bg-slate-400',
                            )}
                            aria-hidden="true"
                          />
                          <span>{isOnline ? 'Sẵn sàng' : 'Tạm mất mạng'}</span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  function handleLaunchClick() {
    if (startIndex > 0 && onJump) {
      onJump(startIndex);
    } else {
      onStart();
    }
  }

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden border-border shadow-sm">
        <CardContent className="grid grid-cols-1 gap-6 p-5 sm:p-6 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="space-y-4 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="info">Phòng chờ lớp học</Badge>
              <Badge variant="secondary">
                <Users className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>{mode === 'group' ? 'Chế độ Theo nhóm' : 'Chế độ Cá nhân'}</span>
              </Badge>
              <Badge variant={locked ? 'warning' : 'success'}>
                {locked ? (
                  <Lock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <Radio
                    className="h-3.5 w-3.5 animate-pulse motion-reduce:animate-none"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                )}
                <span>{locked ? 'Đã khóa vào mới' : 'Đang mở cửa đón lớp'}</span>
              </Badge>
            </div>

            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-foreground leading-tight">
                {lessonTitle || 'Phòng chờ bài học AI'}
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground">
                Chiếu màn hình này để học sinh quét mã QR hoặc nhập mã phòng 6 ký tự trên điện thoại (không cần tài khoản).
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-muted/40 px-3.5 py-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Bước 1 · Kết nối điện thoại
                </div>
                <div className="mt-0.5 text-sm font-semibold text-foreground">
                  Quét mã QR bên cạnh hoặc truy cập đường dẫn
                </div>
              </div>
              <div className="rounded-xl border border-border bg-muted/40 px-3.5 py-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Bước 2 · Vào danh sách chờ
                </div>
                <div className="mt-0.5 text-sm font-semibold text-foreground">
                  Nhập {mode === 'group' ? 'tên nhóm' : 'biệt danh'} và chờ bắt đầu
                </div>
              </div>
            </div>
          </div>

          {qrHero && <div className="w-full lg:w-[270px] shrink-0">{qrHero}</div>}
        </CardContent>
      </Card>

      <Card className="border-border shadow-sm">
        <CardContent className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Users className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </div>
              <div>
                <div
                  role="status"
                  aria-atomic="true"
                  className="text-lg sm:text-2xl font-extrabold tracking-tight text-foreground tabular-nums"
                >
                  {roster.length} {unitLabel} đã vào phòng
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground tabular-nums">
                  {onlineCount} đang trực tuyến sẵn sàng nhận câu hỏi
                </div>
              </div>
            </div>

            {roster.length > 0 && (
              <Badge variant="success" className="px-3 py-1 text-xs sm:text-sm tabular-nums">
                Cập nhật trực tiếp
              </Badge>
            )}
          </div>

          {roster.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed border-border bg-muted/20 px-4 py-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <QrCode className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <p className="text-base font-bold text-foreground">
                Chưa có {unitLabel} nào tham gia phòng chờ
              </p>
              <p className="max-w-md text-xs sm:text-sm text-muted-foreground">
                Hãy bấm &ldquo;Phóng to toàn màn hình&rdquo; ở khung QR phía trên để các bàn cuối dễ quét mã hơn.
              </p>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {roster.map((player) => {
                const isOnline = player.online !== false;
                return (
                  <li
                    key={player.id}
                    className={cn(
                      'group relative flex items-center gap-2.5 rounded-xl border bg-white p-3 shadow-sm transition-all animate-in fade-in zoom-in-95 duration-200 motion-reduce:animate-none',
                      isOnline
                        ? 'border-emerald-200 hover:border-primary/50 hover:shadow-md'
                        : 'border-slate-200 bg-slate-50/70 opacity-70',
                    )}
                  >
                    <div
                      className={cn(
                        'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-extrabold ring-2',
                        getAvatarTone(player.name),
                      )}
                      aria-hidden="true"
                    >
                      {getMonogram(player.name)}
                    </div>

                    <div className="min-w-0 flex-1 pr-6">
                      <div className="truncate text-sm font-bold text-foreground">
                        {player.name}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                        <span
                          className={cn(
                            'h-2 w-2 rounded-full',
                            isOnline ? 'bg-emerald-500' : 'bg-slate-400',
                          )}
                          aria-hidden="true"
                        />
                        <span>{isOnline ? 'Sẵn sàng' : 'Tạm rớt mạng'}</span>
                      </div>
                    </div>

                    {onKick && (
                      <button
                        type="button"
                        onClick={() => onKick(player.id)}
                        aria-label={`Mời ${player.name} ra khỏi phòng`}
                        title={`Mời ${player.name} ra khỏi phòng`}
                        className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground opacity-80 sm:opacity-0 transition-all hover:bg-rose-50 hover:text-destructive group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                      >
                        <UserX className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card className="border-border bg-white shadow-sm">
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {activitiesMeta.length > 0 && (
              <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-foreground">
                <span className="shrink-0 text-muted-foreground">Bắt đầu từ:</span>
                <select
                  aria-label="Chọn hoạt động bắt đầu"
                  value={startIndex}
                  onChange={(e) => setStartIndex(Number(e.target.value))}
                  className="h-10 max-w-[260px] rounded-lg border border-input bg-white px-2.5 text-xs sm:text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {activitiesMeta.map((act) => (
                    <option key={act.id} value={act.index}>
                      Câu {act.index + 1} · {PHASE_PHASE_LABELS[act.phase] || act.phase}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {onToggleLock && (
              <Button type="button" variant="outline" onClick={onToggleLock}>
                {locked ? (
                  <Unlock className="h-4 w-4 text-emerald-700" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <Lock className="h-4 w-4 text-amber-700" strokeWidth={1.75} aria-hidden="true" />
                )}
                <span>{locked ? 'Mở khóa phòng' : 'Khóa phòng'}</span>
              </Button>
            )}

            {onSwitchOffline && (
              <Button type="button" variant="outline" onClick={onSwitchOffline}>
                <Monitor className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Máy chiếu Offline</span>
              </Button>
            )}

            {onRequestClose && (
              <Button type="button" variant="ghost" className="text-destructive hover:bg-rose-50 hover:text-destructive" onClick={onRequestClose}>
                <Power className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Đóng phiên</span>
              </Button>
            )}
          </div>

          <Button
            type="button"
            size="lg"
            disabled={!connected}
            onClick={handleLaunchClick}
            className="w-full sm:w-auto font-bold shadow-md"
          >
            <Play className="h-4 w-4 fill-current" strokeWidth={1.75} aria-hidden="true" />
            <span>
              {startIndex > 0
                ? `Bắt đầu từ câu ${startIndex + 1} (${roster.length} ${unitLabel})`
                : `Bắt đầu bài học (${roster.length} ${unitLabel})`}
            </span>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
