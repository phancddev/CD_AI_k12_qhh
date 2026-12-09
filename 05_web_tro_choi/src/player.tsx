import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Pencil,
  QrCode,
  RefreshCw,
  Smartphone,
  UserCheck,
  Users,
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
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
import { isInappropriate } from './profanity';
import { Live } from './round';

interface RoomMetaResponse {
  open: boolean;
  mode?: 'group' | 'individual';
  lessonTitle?: string;
}

function parseRoomPath(rawPath: string): { slug: string; code: string } | null {
  const trimmed = rawPath.replace(/\/+$/, '');
  const match = /^\/([a-zA-Z0-9-]{2,32})\/([a-zA-Z0-9]{6})$/.exec(trimmed);
  if (!match) {
    return null;
  }
  const slug = match[1].toLowerCase();
  const code = match[2].toUpperCase();
  if (!/^[a-z0-9-]{2,32}$/.test(slug) || !/^[A-Z2-9]{6}$/.test(code)) {
    return null;
  }
  return { slug, code };
}

function ManualJoinForm() {
  const [slug, setSlug] = useState('');
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');

  return (
    <div className="mx-auto max-w-md pt-2">
      <Card className="shadow-md">
        <CardHeader className="space-y-2 pb-4">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <QrCode className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <CardTitle className="text-xl sm:text-2xl">Vào phòng học AI</CardTitle>
          <CardDescription>
            Quét mã QR trên máy chiếu hoặc nhập mã lớp và mã phòng 6 ký tự bên dưới.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const cleanSlug = slug.trim().toLowerCase();
              const cleanCode = code.trim().toUpperCase();
              if (!/^[a-z0-9-]{2,32}$/.test(cleanSlug)) {
                setErr(
                  'Mã lớp chỉ gồm chữ thường, số và dấu gạch ngang (2–32 ký tự).',
                );
                return;
              }
              if (!/^[A-Z2-9]{6}$/.test(cleanCode)) {
                setErr('Mã phòng gồm 6 ký tự in hoa/số (VD: K8M4P2).');
                return;
              }
              location.assign(`/${cleanSlug}/${cleanCode}`);
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="join-slug">Mã lớp (slug, VD: hoasinh)</Label>
              <Input
                id="join-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="hoasinh"
                autoCapitalize="none"
                autoComplete="off"
                className="min-h-12 font-mono text-base"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="join-code">Mã phòng (6 ký tự)</Label>
              <Input
                id="join-code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="K8M4P2"
                maxLength={6}
                autoCapitalize="characters"
                autoComplete="off"
                className="min-h-12 text-center font-mono text-xl font-bold uppercase tracking-[0.28em]"
                required
              />
            </div>

            {err && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <AlertDescription>{err}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" size="touch" className="w-full">
              <span>Vào phòng</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function Player() {
  const parsed = parseRoomPath(location.pathname);

  if (!parsed) {
    return <ManualJoinForm />;
  }

  const wsPath = `/ws/play/${parsed.slug}/${parsed.code}`;
  const storageKey = `nickname:${wsPath}`;

  const [name, setName] = useState(() => localStorage.getItem(storageKey) || '');
  const [renaming, setRenaming] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [nameError, setNameError] = useState('');
  const [roomMeta, setRoomMeta] = useState<RoomMetaResponse | null>(null);
  const [checking, setChecking] = useState(true);

  async function checkRoom() {
    setChecking(true);
    try {
      const res = await fetch(`/api/rooms/${parsed!.slug}/${parsed!.code}`);
      const data = (await res.json()) as RoomMetaResponse;
      setRoomMeta(data);
    } catch {
      setRoomMeta({ open: false });
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => {
    checkRoom();
  }, [parsed.slug, parsed.code]);

  if (checking && !roomMeta) {
    return (
      <div className="mx-auto max-w-md pt-4">
        <Card>
          <CardContent className="flex items-center gap-3 p-6 text-sm font-medium text-muted-foreground" role="status">
            <RefreshCw
              className="h-5 w-5 animate-spin text-primary motion-reduce:animate-none"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>Đang kiểm tra phòng học <strong className="font-mono text-foreground">{parsed.code}</strong>…</span>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (roomMeta && !roomMeta.open) {
    return (
      <div className="mx-auto max-w-md pt-4">
        <Card className="shadow-md">
          <CardHeader className="pb-3">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              <AlertCircle className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <CardTitle className="text-xl">Phòng chưa mở hoặc đã kết thúc</CardTitle>
            <CardDescription>
              Không tìm thấy phòng đang hoạt động tại lớp{' '}
              <strong className="font-mono text-foreground">{parsed.slug}</strong> với mã{' '}
              <strong className="font-mono text-foreground">{parsed.code}</strong>.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5 sm:flex-row">
            <Button type="button" size="touch" className="flex-1" onClick={checkRoom}>
              <RefreshCw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Kiểm tra lại</span>
            </Button>
            <Button
              type="button"
              size="touch"
              variant="outline"
              className="flex-1"
              onClick={() => location.assign('/')}
            >
              Nhập mã phòng khác
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isIndividual = roomMeta?.mode === 'individual';
  const labelText = isIndividual ? 'Biệt danh của em' : 'Tên nhóm của em';

  function handleNameSubmit(rawInput: string) {
    const clean = rawInput.trim();
    if (!clean || clean.length > 32) {
      setNameError('Tên cần dài từ 1 đến 32 ký tự.');
      return;
    }
    if (isInappropriate(clean)) {
      setNameError('Vui lòng chọn biệt danh / tên nhóm lịch sự hơn.');
      return;
    }
    setNameError('');
    localStorage.setItem(storageKey, clean);
    setName(clean);
    setRenaming(false);
  }

  if (!name) {
    return (
      <div className="mx-auto max-w-md pt-2">
        <Card className="shadow-md">
          <CardHeader className="space-y-2 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default" className="font-mono text-sm tracking-wider">
                Phòng {parsed.code}
              </Badge>
              <Badge variant="secondary">
                {isIndividual ? (
                  <Smartphone className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <Users className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                )}
                <span>{isIndividual ? 'Cá nhân' : 'Theo nhóm'}</span>
              </Badge>
            </div>
            <CardTitle className="text-xl">Tham gia lớp học</CardTitle>
            {roomMeta?.lessonTitle && (
              <CardDescription className="text-sm font-medium text-foreground">
                {roomMeta.lessonTitle}
              </CardDescription>
            )}
          </CardHeader>

          <CardContent>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                const val = String(new FormData(e.currentTarget).get('name') ?? '');
                handleNameSubmit(val);
              }}
            >
              <div className="space-y-1.5">
                <Label htmlFor="player-name-input">{labelText}</Label>
                <Input
                  id="player-name-input"
                  name="name"
                  autoComplete="off"
                  maxLength={32}
                  placeholder={isIndividual ? 'VD: Minh Anh' : 'VD: Nhóm 1'}
                  className="min-h-12 text-base"
                  required
                />
              </div>

              {nameError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  <AlertDescription>{nameError}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" size="touch" className="w-full">
                <span>Vào lớp học</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <Badge variant="default" className="font-mono tracking-wider">
            {parsed.code}
          </Badge>
          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <UserCheck className="h-4 w-4 text-primary shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>{isIndividual ? 'Biệt danh:' : 'Nhóm:'}</span>
            <strong className="truncate text-foreground">{name}</strong>
          </span>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setDraftName(name);
            setNameError('');
            setRenaming(true);
          }}
        >
          <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Đổi biệt danh</span>
        </Button>
      </div>

      <Dialog open={renaming} onOpenChange={setRenaming}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Đổi {isIndividual ? 'biệt danh' : 'tên nhóm'}</DialogTitle>
            <DialogDescription>
              Tên mới sẽ cập nhật trực tiếp lên bảng lớp học.
            </DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              handleNameSubmit(draftName);
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="rename-input">{labelText}</Label>
              <Input
                id="rename-input"
                value={draftName}
                maxLength={32}
                autoComplete="off"
                className="min-h-12 text-base"
                onChange={(e) => setDraftName(e.target.value)}
                required
              />
            </div>

            {nameError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <AlertDescription>{nameError}</AlertDescription>
              </Alert>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRenaming(false)}
              >
                Hủy
              </Button>
              <Button type="submit">Lưu tên mới</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Live name={name} path={wsPath} />
    </div>
  );
}
