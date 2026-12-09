import { useState } from 'react';
import { CheckCircle2, Grid3X3, MapPin, Scale } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { toRiskCoord } from '../engine';
import type { Answer } from '../types';
import type { HostRendererProps, PlayerRendererProps } from './shared';
import { OptionBars, RevealBanner } from './shared';

const MATRIX_ROWS = [
  { rowLetter: 'C', label: 'Xác suất Cao', short: 'Cao' },
  { rowLetter: 'B', label: 'Xác suất TB', short: 'Trung bình' },
  { rowLetter: 'A', label: 'Xác suất Thấp', short: 'Thấp' },
] as const;

const MATRIX_COLS = [
  { colNum: '1', label: 'Tác động Nhẹ', short: 'Nhẹ' },
  { colNum: '2', label: 'Tác động TB', short: 'Trung bình' },
  { colNum: '3', label: 'Nghiêm trọng', short: 'Nghiêm trọng' },
] as const;

function baseZoneClasses(coord: string): string {
  if (coord === 'C3' || coord === 'C2' || coord === 'B3') {
    return 'bg-rose-50 border-rose-300 text-rose-950 hover:bg-rose-100';
  }
  if (coord === 'A1' || coord === 'A2' || coord === 'B1') {
    return 'bg-emerald-50 border-emerald-300 text-emerald-950 hover:bg-emerald-100';
  }
  return 'bg-amber-50 border-amber-300 text-amber-950 hover:bg-amber-100';
}

function heatStyle(count: number, maxCount: number): {
  bg: string;
  darkText: boolean;
} {
  if (count <= 0) {
    return { bg: 'rgb(248 250 252)', darkText: true };
  }
  const ratio = count / Math.max(1, maxCount);
  if (ratio >= 0.75) {
    return { bg: 'rgb(185 28 28)', darkText: false };
  }
  if (ratio >= 0.5) {
    return { bg: 'rgb(220 38 38)', darkText: false };
  }
  if (ratio >= 0.25) {
    return { bg: 'rgb(251 146 60)', darkText: true };
  }
  return { bg: 'rgb(254 226 226)', darkText: true };
}

function RiskMatrixGrid({
  selectedCoord,
  gridCounts,
  correctCells,
  disabled,
  onPick,
}: {
  selectedCoord?: string | null;
  gridCounts?: Record<string, number>;
  correctCells?: string[];
  disabled: boolean;
  onPick?: (coord: string) => void;
}) {
  const maxCount = gridCounts
    ? Math.max(1, ...Object.values(gridCounts))
    : 1;
  const isHeatmapMode = gridCounts !== undefined;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex flex-wrap items-center justify-between gap-2 text-base">
          <span className="flex items-center gap-2">
            <Grid3X3 className="h-5 w-5 text-primary" strokeWidth={1.75} aria-hidden="true" />
            <span>Ma trận Rủi ro 3×3</span>
          </span>
          {isHeatmapMode && (
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <span>Thấp</span>
              <span className="inline-flex h-3 w-16 rounded-full bg-gradient-to-r from-slate-100 via-orange-400 to-red-700 border border-border" />
              <span>Cao</span>
            </div>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="grid grid-cols-[74px_repeat(3,1fr)] gap-2 sm:grid-cols-[132px_repeat(3,1fr)]">
          <div className="flex items-center justify-center rounded-lg bg-muted p-2 text-center text-[11px] sm:text-xs font-bold text-muted-foreground">
            Xác suất ↓ / Tác động →
          </div>
          {MATRIX_COLS.map((col) => (
            <div
              key={col.colNum}
              className="flex items-center justify-center rounded-lg bg-muted p-2 text-center text-xs sm:text-sm font-bold text-foreground"
            >
              <span className="sm:hidden">{col.short}</span>
              <span className="hidden sm:inline">{col.label}</span>
            </div>
          ))}
        </div>

        {MATRIX_ROWS.map((row) => (
          <div
            key={row.rowLetter}
            className="grid grid-cols-[74px_repeat(3,1fr)] gap-2 sm:grid-cols-[132px_repeat(3,1fr)]"
          >
            <div className="flex items-center justify-center rounded-lg bg-muted p-2 text-center text-xs sm:text-sm font-bold text-foreground">
              <span className="sm:hidden">{row.short}</span>
              <span className="hidden sm:inline">{row.label}</span>
            </div>
            {MATRIX_COLS.map((col) => {
              const coord = `${row.rowLetter}${col.colNum}`;
              const count = gridCounts ? gridCounts[coord] || 0 : undefined;
              const isSelected = selectedCoord === coord;
              const isCorrect = correctCells?.includes(coord);
              const heat =
                count !== undefined ? heatStyle(count, maxCount) : null;

              return (
                <button
                  key={coord}
                  type="button"
                  disabled={disabled || !onPick}
                  aria-pressed={isSelected}
                  onClick={() => onPick?.(coord)}
                  style={heat ? { backgroundColor: heat.bg } : undefined}
                  className={cn(
                    'relative flex min-h-[82px] sm:min-h-[92px] flex-col items-center justify-center gap-1 rounded-xl border-2 p-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-default',
                    !heat && baseZoneClasses(coord),
                    heat &&
                      (heat.darkText
                        ? 'border-border text-slate-950'
                        : 'border-red-800 text-white'),
                    onPick && !disabled && 'cursor-pointer',
                    isSelected &&
                      'border-primary ring-4 ring-primary/40 shadow-sm',
                    isCorrect &&
                      'border-emerald-600 ring-4 ring-emerald-500 shadow-[0_0_16px_rgba(16,185,129,0.45)]',
                  )}
                >
                  <span className="font-mono text-lg sm:text-xl font-extrabold tracking-tight">
                    {coord}
                  </span>
                  {count !== undefined && (
                    <span className="font-mono text-xs sm:text-sm font-bold tabular-nums">
                      {count} ghim
                    </span>
                  )}
                  {isCorrect && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700 px-2 py-0.5 text-[11px] font-bold text-white shadow-sm">
                      <CheckCircle2 className="h-3 w-3" strokeWidth={2.25} aria-hidden="true" />
                      <span>Chuẩn</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function LegalOptionsSelector({
  options,
  value,
  disabled,
  onChange,
}: {
  options: string[];
  value: string;
  disabled: boolean;
  onChange: (val: string) => void;
}) {
  return (
    <Card>
      <CardHeader className="pb-2.5">
        <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
          <Scale className="h-4 w-4 text-primary" strokeWidth={1.75} aria-hidden="true" />
          <span>Chọn căn cứ pháp lý phù hợp</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {options.map((opt) => {
          const active = value === opt;
          return (
            <Button
              key={opt}
              type="button"
              variant={active ? 'default' : 'outline'}
              disabled={disabled}
              aria-pressed={active}
              onClick={() => onChange(opt)}
              className="h-auto min-h-11 justify-start whitespace-normal px-3.5 py-2.5 text-left text-sm"
            >
              {opt}
            </Button>
          );
        })}
      </CardContent>
    </Card>
  );
}

export function RiskMatrixHost({
  activity,
  phase,
  stats,
  reveal,
  own,
  interactive,
  disabled,
  submit,
}: HostRendererProps) {
  const [law, setLaw] = useState(
    () =>
      typeof own?.law === 'string'
        ? own.law
        : activity.legalOptions?.[0] || activity.legalRef || '',
  );
  const selectedCoord = own?.cell ? toRiskCoord(String(own.cell)) : null;

  const lawItems = Object.entries(stats?.lawTally ?? {}).map(
    ([label, count]) => ({
      label,
      count,
      pct: stats?.count ? Math.round((count * 100) / stats.count) : 0,
    }),
  );

  return (
    <div className="space-y-4">
      {interactive && submit ? (
        <>
          {activity.legalOptions && activity.legalOptions.length > 0 && (
            <LegalOptionsSelector
              options={activity.legalOptions}
              value={law}
              disabled={Boolean(disabled) || phase !== 'ACTIVE'}
              onChange={setLaw}
            />
          )}
          <RiskMatrixGrid
            selectedCoord={selectedCoord}
            correctCells={reveal?.correctCells}
            disabled={Boolean(disabled) || phase !== 'ACTIVE'}
            onPick={(coord) => submit({ cell: coord, law })}
          />
        </>
      ) : (
        <>
          <RiskMatrixGrid
            gridCounts={stats?.grid}
            correctCells={reveal?.correctCells}
            disabled
          />
          {lawItems.length > 0 && stats && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between text-base">
                  <span className="flex items-center gap-2">
                    <Scale className="h-5 w-5 text-primary" strokeWidth={1.75} aria-hidden="true" />
                    <span>Căn cứ pháp lý lớp đã chọn</span>
                  </span>
                  <Badge variant="secondary" className="font-mono tabular-nums">
                    {stats.count} nhóm
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <OptionBars items={lawItems} total={stats.count} />
              </CardContent>
            </Card>
          )}
        </>
      )}
      <RevealBanner reveal={reveal} />
    </div>
  );
}

export function RiskMatrixPlayer({
  activity,
  own,
  reveal,
  disabled,
  submit,
}: PlayerRendererProps) {
  const [cell, setCell] = useState<string>(() =>
    own?.cell ? toRiskCoord(String(own.cell)) || '' : '',
  );
  const [law, setLaw] = useState<string>(() =>
    typeof own?.law === 'string'
      ? own.law
      : activity.legalOptions?.[0] || activity.legalRef || '',
  );

  const selectedCoord = own?.cell ? toRiskCoord(String(own.cell)) : cell;
  const isLocked = disabled || Boolean(own);

  return (
    <div className="space-y-4">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (selectedCoord) {
            submit({ cell: selectedCoord, law });
          }
        }}
      >
        <RiskMatrixGrid
          selectedCoord={selectedCoord}
          correctCells={reveal?.correctCells}
          disabled={isLocked}
          onPick={(coord) => setCell(coord)}
        />

        {activity.legalOptions && activity.legalOptions.length > 0 ? (
          <LegalOptionsSelector
            options={activity.legalOptions}
            value={law}
            disabled={isLocked}
            onChange={setLaw}
          />
        ) : activity.legalRef ? (
          <div className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-950">
            <Scale className="h-4 w-4 shrink-0 text-blue-700" strokeWidth={1.75} aria-hidden="true" />
            <span>
              <strong>Căn cứ tham khảo:</strong> {activity.legalRef}
            </span>
          </div>
        ) : null}

        <Button
          type="submit"
          size="touch"
          className="w-full sm:w-auto"
          disabled={isLocked || !selectedCoord}
        >
          <MapPin className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Ghim tọa độ {selectedCoord || '…'}</span>
        </Button>
      </form>
      {own && !reveal && (
        <div
          className="flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
          role="status"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" strokeWidth={2} aria-hidden="true" />
          <span>Đã ghim tọa độ lên Heatmap lớp.</span>
        </div>
      )}
      <RevealBanner reveal={reveal} showOwnResult />
    </div>
  );
}

export const riskMatrixModule = {
  Host: RiskMatrixHost,
  Player: RiskMatrixPlayer,
};
