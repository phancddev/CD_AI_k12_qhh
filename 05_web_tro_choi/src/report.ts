import type { RoundSummary, SummaryPayload } from './types';

export interface ReportSessionRow {
  id?: string;
  lesson_id: string;
  mode?: string;
  status: string;
  started_at: number;
  ended_at?: number | null;
  participant_count?: number | null;
  summary_json?: string | null;
}

/**
 * Escapes CSV cells and neutralizes spreadsheet formula injection (=, +, -, @)
 * even when preceded by whitespace or tabs.
 */
export function sanitizeCsvCell(value: unknown): string {
  const raw = String(value ?? '');
  const safe = /^[\s\t\r\n]*[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function parseSummaryJson(raw?: string | null): SummaryPayload | null {
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<SummaryPayload>;
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }
    return {
      totalParticipants: Number(parsed.totalParticipants ?? 0),
      averageScore: Number(parsed.averageScore ?? 0),
      quizRanking: Array.isArray(parsed.quizRanking) ? parsed.quizRanking : [],
      overallRanking: Array.isArray(parsed.overallRanking)
        ? parsed.overallRanking
        : [],
      rounds: Array.isArray(parsed.rounds) ? parsed.rounds : [],
    };
  } catch {
    return null;
  }
}

export function formatTallyReadable(tally?: Record<string, number>): string {
  if (!tally) {
    return '';
  }
  const entries = Object.entries(tally);
  if (entries.length === 0) {
    return 'Chưa có dữ liệu';
  }
  return entries.map(([k, v]) => `${k}: ${v}`).join(' | ');
}

export function buildReportCsv(rows: ReportSessionRow[]): string {
  const headers = [
    'Tiết',
    'Hình thức',
    'Trạng thái',
    'Thời gian bắt đầu',
    'Số người tham gia',
    'Hoạt động',
    'Cơ chế',
    'Lượt nộp',
    'Tổng điểm',
    'Phân bố kết quả',
  ];

  const lines: string[] = [headers.map(sanitizeCsvCell).join(',')];

  for (const session of rows) {
    const summary = parseSummaryJson(session.summary_json);
    const rounds: Partial<RoundSummary>[] =
      summary && summary.rounds.length > 0 ? summary.rounds : [{}];
    const started = new Date(session.started_at).toLocaleString('vi-VN');
    const modeLabel =
      session.mode === 'projector_direct' ? 'Máy chiếu trực tiếp' : 'Quét QR';

    for (const round of rounds) {
      const cells = [
        session.lesson_id,
        modeLabel,
        session.status,
        started,
        session.participant_count ?? summary?.totalParticipants ?? 0,
        round.id || 'Tổng quát',
        round.mechanic || '',
        round.count ?? 0,
        round.points ?? 0,
        formatTallyReadable(round.tally),
      ];
      lines.push(cells.map(sanitizeCsvCell).join(','));
    }
  }

  return `\uFEFF${lines.join('\r\n')}`;
}

export function buildReportHtml(
  rows: ReportSessionRow[],
  className = 'Lớp học AI 12',
): string {
  const sections = rows
    .map((session) => {
      const summary = parseSummaryJson(session.summary_json);
      const started = escapeHtml(
        new Date(session.started_at).toLocaleString('vi-VN'),
      );
      const participants =
        session.participant_count ?? summary?.totalParticipants ?? 0;
      const modeLabel =
        session.mode === 'projector_direct' ? 'Máy chiếu trực tiếp' : 'Quét QR';

      const roundRowsHtml = (summary?.rounds ?? [])
        .map(
          (round) => `<tr>
            <td>${escapeHtml(round.id)}</td>
            <td>${escapeHtml(round.prompt || '')}</td>
            <td>${escapeHtml(round.mechanic || '')}</td>
            <td>${escapeHtml(round.count ?? 0)}</td>
            <td>${escapeHtml(round.points ?? 0)}</td>
            <td>${escapeHtml(formatTallyReadable(round.tally))}</td>
          </tr>`,
        )
        .join('');

      const rankingHtml =
        summary && summary.quizRanking.length > 0
          ? `<p><strong>Top Speed Quiz:</strong> ${summary.quizRanking
              .map(
                (entry, idx) =>
                  `${idx + 1}. ${escapeHtml(entry.name)} (${entry.score}đ)`,
              )
              .join(' · ')}</p>`
          : '';

      return `<section class="session-block">
        <h2>${escapeHtml(session.lesson_id)} · ${escapeHtml(modeLabel)} · ${escapeHtml(session.status)}</h2>
        <p>Thời gian: <strong>${started}</strong> · Số người tham gia: <strong>${escapeHtml(participants)}</strong>${
          summary ? ` · Điểm trung bình: <strong>${escapeHtml(summary.averageScore)}</strong>` : ''
        }</p>
        ${rankingHtml}
        <table>
          <thead>
            <tr>
              <th>Mã HĐ</th>
              <th>Nội dung</th>
              <th>Cơ chế</th>
              <th>Lượt nộp</th>
              <th>Tổng điểm</th>
              <th>Phân bố</th>
            </tr>
          </thead>
          <tbody>
            ${
              roundRowsHtml ||
              '<tr><td colspan="6">Chưa có dữ liệu chi tiết từng vòng.</td></tr>'
            }
          </tbody>
        </table>
      </section>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <title>Báo cáo giảng dạy · ${escapeHtml(className)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; margin: 2rem auto; max-width: 1080px; color: #0f172a; background: #f8fafc; padding: 0 1rem; }
    h1 { color: #123e56; border-bottom: 3px solid #3dbca8; padding-bottom: .5rem; }
    h2 { color: #165d74; margin-top: 1.5rem; }
    .session-block { background: #fff; border: 1px solid #cbd5e1; border-left: 5px solid #123e56; border-radius: 6px; padding: 1rem 1.25rem; margin-bottom: 1.25rem; }
    table { width: 100%; border-collapse: collapse; margin-top: .75rem; font-size: 0.92rem; }
    th, td { border: 1px solid #cbd5e1; padding: .5rem .65rem; text-align: left; vertical-align: top; }
    th { background: #e2e8f0; color: #0f172a; }
  </style>
</head>
<body>
  <h1>Báo cáo tổng kết lớp học: ${escapeHtml(className)}</h1>
  <p>Xuất báo cáo ẩn danh lúc: ${escapeHtml(new Date().toLocaleString('vi-VN'))}</p>
  ${sections || '<p>Chưa có buổi dạy nào.</p>'}
</body>
</html>`;
}

export function downloadReport(
  rows: ReportSessionRow[],
  format: 'csv' | 'html',
  className?: string,
): void {
  const content =
    format === 'csv' ? buildReportCsv(rows) : buildReportHtml(rows, className);
  const mime =
    format === 'csv' ? 'text/csv;charset=utf-8' : 'text/html;charset=utf-8';
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `bao-cao-lop.${format}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
