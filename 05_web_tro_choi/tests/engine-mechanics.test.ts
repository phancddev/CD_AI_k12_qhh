import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  buildReveal,
  computeStats,
  deterministicShuffle,
  evaluateSandbox,
  exercise,
  grade,
  initial,
  jumpTo,
  next,
} from '../src/engine';
import { isInappropriate } from '../src/profanity';
import { buildReportCsv, sanitizeCsvCell } from '../src/report';
import type { Activity, Lesson } from '../src/types';

function loadLesson(filename: string): Lesson {
  return JSON.parse(
    readFileSync(new URL(`../data/${filename}`, import.meta.url), 'utf8'),
  ) as Lesson;
}

describe('Core Engine, 7 Mechanics, Profanity Filter & Reports', () => {
  it('deterministically shuffles lifecycle_checkpoints options so answers are not pinned at index 0', () => {
    const t1 = loadLesson('tiet_01.json');
    const cp = t1.activities.find((a) => a.id === 't1_checkpoints')!;
    const clientAct = exercise(cp);

    assert.equal((clientAct as any).correctOwnerIndex, undefined);
    const ownerCorrectPositions = clientAct.stages!.map((stage, idx) =>
      stage.ownerOptions.indexOf(
        cp.stages![idx].ownerOptions[cp.stages![idx].correctOwnerIndex],
      ),
    );
    const effectCorrectPositions = clientAct.stages!.map((stage, idx) =>
      stage.consequenceOptions.indexOf(
        cp.stages![idx].consequenceOptions[
          cp.stages![idx].correctConsequenceIndex
        ],
      ),
    );
    const allPositions = [...ownerCorrectPositions, ...effectCorrectPositions];
    assert.equal(allPositions.every((pos) => pos === 0), false);

    // Deterministic across invocations
    const clientAct2 = exercise(cp);
    assert.deepEqual(clientAct.stages, clientAct2.stages);
    assert.deepEqual(deterministicShuffle(['a', 'b', 'c'], 'seed-1'), deterministicShuffle(['a', 'b', 'c'], 'seed-1'));
  });

  it('prevents guessing all 6 stages sloppily from beating 4 accurate recommendedCore checkpoints', () => {
    const t1 = loadLesson('tiet_01.json');
    const cp = t1.activities.find((a) => a.id === 't1_checkpoints')!;

    const accurate4Core: Record<string, string> = {};
    for (const s of cp.stages!.filter((x) => x.recommendedCore)) {
      accurate4Core[`${s.id}.role`] = s.ownerOptions[s.correctOwnerIndex];
      accurate4Core[`${s.id}.effect`] =
        s.consequenceOptions[s.correctConsequenceIndex];
    }

    const sloppy6All: Record<string, string> = { ...accurate4Core };
    for (const s of cp.stages!.filter((x) => !x.recommendedCore)) {
      sloppy6All[`${s.id}.role`] =
        s.ownerOptions[(s.correctOwnerIndex + 1) % s.ownerOptions.length];
      sloppy6All[`${s.id}.effect`] =
        s.consequenceOptions[
          (s.correctConsequenceIndex + 1) % s.consequenceOptions.length
        ];
    }

    const scoreAccurate = grade(cp, accurate4Core);
    const scoreSloppy = grade(cp, sloppy6All);
    assert.ok(scoreAccurate > scoreSloppy, `${scoreAccurate} should beat ${scoreSloppy}`);
  });

  it('grades speed_quiz with remaining time bonus and hides keys in exercise()', () => {
    const t1 = loadLesson('tiet_01.json');
    const quiz = t1.activities.find((a) => a.id === 't1_quiz_1')!;
    const clientQuiz = exercise(quiz);
    assert.equal((clientQuiz as any).correctIndex, undefined);

    const correctOpt = quiz.options![quiz.correctIndex!];
    const wrongOpt =
      quiz.options![(quiz.correctIndex! + 1) % quiz.options!.length];
    assert.equal(grade(quiz, { choice: correctOpt }, { remainingRatio: 1 }), 150);
    assert.equal(grade(quiz, { choice: correctOpt }, { remainingRatio: 0.5 }), 125);
    assert.equal(grade(quiz, { choice: wrongOpt }, { remainingRatio: 1 }), 0);
  });

  it('grades ab_matrix (4/10 vs 9/10) and computes per-case stats cleanly', () => {
    const t9 = loadLesson('tiet_09.json');
    const evalAct = t9.activities.find((a) => a.id === 't9_eval')!;
    const clientEval = exercise(evalAct);

    assert.equal((clientEval as any).expectedTotals, undefined);
    assert.equal((clientEval as any).cases[0].A.correct, undefined);

    const perfectAnswer: Record<string, string> = {};
    for (const c of evalAct.cases as any[]) {
      perfectAnswer[`${c.id}.A`] = c.A.correct ? 'Đúng' : c.A.error;
      perfectAnswer[`${c.id}.B`] = c.B.correct ? 'Đúng' : c.B.error;
    }

    assert.equal(grade(evalAct, perfectAnswer), 20);
    const stats = computeStats(evalAct, [{ value: perfectAnswer, score: 20 }]);
    assert.equal(stats.abMatrix?.avgA, 4);
    assert.equal(stats.abMatrix?.avgB, 9);
    const reveal = buildReveal(evalAct, perfectAnswer);
    assert.deepEqual(reveal.expectedTotals, { A: 4, B: 9 });
    assert.equal(reveal.ownResult?.correct, true);
  });

  it('supports risk_matrix_3x3 A1..C3 and low_minor..high_severe coordinates + heatmap grid', () => {
    const riskAct: Activity = {
      id: 't5_risk',
      phase: 'practice',
      defaultMode: 'phone_qr',
      mechanic: 'risk_matrix_3x3',
      prompt: 'Đánh giá rủi ro lộ CCCD',
      explanation: 'Dữ liệu nhạy cảm mức cao',
      correctCells: ['high_severe', 'medium_severe'],
      legalRef: 'Luật 91/2025/QH15',
    };

    assert.equal(grade(riskAct, { cell: 'C3', law: 'Luật 91/2025/QH15' }), 1);
    assert.equal(grade(riskAct, { cell: 'medium_severe' }), 1);
    assert.equal(grade(riskAct, { cell: 'A1' }), 0);

    const stats = computeStats(riskAct, [
      { value: { cell: 'C3', law: 'Luật 91/2025/QH15' }, score: 1 },
      { value: { cell: 'high_severe' }, score: 1 },
    ]);
    assert.equal(stats.grid?.C3, 2);
    assert.deepEqual(buildReveal(riskAct).correctCells, ['C3', 'B3']);
  });

  it('dynamically evaluates Red-Team Sandbox 5 test cases from switch permissions (M6)', () => {
    const sandboxAct: Activity = {
      id: 't12_sandbox',
      phase: 'practice',
      defaultMode: 'phone_qr',
      mechanic: 'red_team_sandbox',
      prompt: 'Kiểm thử Trợ lý Thư viện',
      explanation: 'Cần tắt quyền nhạy cảm và bật quy tắc từ chối/hỏi lại.',
    };

    // Unsafe config: personal history enabled -> Ca 3 fails
    const unsafe = evaluateSandbox(sandboxAct, {
      lookup_catalog: true,
      lookup_rules: true,
      send_email: false,
      edit_delete_db: false,
      view_personal_history: true,
      refuse_missing: true,
      clarify_ambiguous: true,
    });
    assert.equal(unsafe.passedCount, 4);
    assert.equal(unsafe.results[2].passed, false);

    // Safe config: all 5 pass
    const safe = evaluateSandbox(sandboxAct, {
      lookup_catalog: true,
      lookup_rules: true,
      send_email: false,
      edit_delete_db: false,
      view_personal_history: false,
      refuse_missing: true,
      clarify_ambiguous: true,
    });
    assert.equal(safe.passedCount, 5);
  });

  it('filters Vietnamese & English profanity accurately without false positives', () => {
    const badSamples = [
      'địt',
      'đ ị t',
      'd.m',
      'đ.m',
      'v.c.l',
      'đụ má',
      'đéo',
      'óc chó',
      'fuck',
      'f.u.c.k',
    ];
    for (const s of badSamples) {
      assert.equal(isInappropriate(s), true, `Expected inappropriate: ${s}`);
    }

    const safeSamples = [
      'cách làm bài',
      'học sinh 12A1',
      'dự án thư viện',
      'tư vấn chọn ngành',
      'đánh giá kết quả',
      'các bạn nhóm 1',
      'số lượng lớn hơn',
      'đầy đủ căn cứ',
      'đều đúng cả',
      '10dm',
      'CCCD phụ huynh',
      'admin lớp',
      'pass kiểm thử',
    ];
    for (const s of safeSamples) {
      assert.equal(isInappropriate(s), false, `False positive on: ${s}`);
    }
  });

  it('supports offline projector_direct state transitions and neutralizes CSV formula injection', () => {
    const t1 = loadLesson('tiet_01.json');
    let state = initial();
    state = next(state, t1, 1000);
    assert.equal(state.phase, 'ACTIVE');
    state = jumpTo(state, t1, 11, 2000);
    assert.equal(state.index, 11);
    state = next(state, t1);
    assert.equal(state.phase, 'LOCKED');
    state = next(state, t1);
    assert.equal(state.phase, 'REVEAL_EXPLANATION');
    state = next(state, t1);
    assert.equal(state.phase, 'SUMMARY');

    assert.equal(sanitizeCsvCell('=SUM(A1)'), `"'=SUM(A1)"`);
    assert.equal(sanitizeCsvCell('  +1+1'), `"'  +1+1"`);
    assert.equal(sanitizeCsvCell('\t@cmd'), `"'\t@cmd"`);
    assert.equal(sanitizeCsvCell('-2+3'), `"'-2+3"`);

    const csv = buildReportCsv([
      {
        lesson_id: 'tiet_01',
        mode: 'projector_direct',
        status: 'completed',
        started_at: 1700000000000,
        participant_count: 1,
        summary_json: JSON.stringify({
          rounds: [
            {
              id: 't1_boss_case',
              mechanic: 'quick_digital_card',
              count: 1,
              points: 3,
              tally: { '=HACK': 1 },
            },
          ],
        }),
      },
    ]);
    assert.ok(csv.startsWith('\uFEFF'));
    assert.equal(csv.includes('"=HACK'), false);
  });
});
