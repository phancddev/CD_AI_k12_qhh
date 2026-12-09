import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateLesson } from '../scripts/lessons';

function loadLesson(filename: string) {
  return JSON.parse(readFileSync(new URL(`../data/${filename}`, import.meta.url), 'utf8'));
}

describe('Zod lesson validator (scripts/lessons.ts)', () => {
  it('validates all canonical lesson files (tiet_01, tiet_02, tiet_09)', () => {
    const t1 = validateLesson(loadLesson('tiet_01.json'), 'tiet_01.json');
    const t2 = validateLesson(loadLesson('tiet_02.json'), 'tiet_02.json');
    const t9 = validateLesson(loadLesson('tiet_09.json'), 'tiet_09.json');

    assert.equal(t1.activities.length, 12);
    assert.equal(t2.activities.length, 11);
    assert.equal(t9.activities.length, 9);
  });

  it('rejects filename mismatch and duplicate activity IDs', () => {
    const t1 = loadLesson('tiet_01.json');
    assert.throws(() => validateLesson(t1, 'tiet_02.json'));

    const dup = structuredClone(t1);
    dup.activities[1].id = dup.activities[0].id;
    assert.throws(() => validateLesson(dup, 'tiet_01.json'));
  });

  it('rejects lifecycle_checkpoints boundary violations', () => {
    const t1 = loadLesson('tiet_01.json');
    const badMin = structuredClone(t1);
    badMin.activities[3].minCheckpoints = 99;
    assert.throws(() => validateLesson(badMin));

    const badOwnerIdx = structuredClone(t1);
    badOwnerIdx.activities[3].stages[0].correctOwnerIndex = 10;
    assert.throws(() => validateLesson(badOwnerIdx));

    const badEffectIdx = structuredClone(t1);
    badEffectIdx.activities[3].stages[0].correctConsequenceIndex = 10;
    assert.throws(() => validateLesson(badEffectIdx));
  });

  it('rejects category_match, criteria_evidence, role_match, multi_select, and order_and_short_text integrity errors', () => {
    const t1 = loadLesson('tiet_01.json');
    const t2 = loadLesson('tiet_02.json');
    const t9 = loadLesson('tiet_09.json');

    // category_match out-of-range
    const badCat = structuredClone(t1);
    badCat.activities[4].items[0].correctCategoryIndex = 5;
    assert.throws(() => validateLesson(badCat));

    // criteria_evidence missing card field (scope) and unknown evidenceId / status
    const badCard = structuredClone(t1);
    delete badCard.activities[5].cards[0].scope;
    assert.throws(() => validateLesson(badCard));

    const badEvRef = structuredClone(t1);
    badEvRef.activities[5].rows[0].evidenceId = 'E99';
    assert.throws(() => validateLesson(badEvRef));

    const badStatus = structuredClone(t1);
    badStatus.activities[5].rows[0].status = 'Khác';
    assert.throws(() => validateLesson(badStatus));

    // role_match empty prompt / out-of-range index
    const badRole = structuredClone(t2);
    badRole.activities[3].rows[0].prompt = '';
    assert.throws(() => validateLesson(badRole));

    // order_and_short_text non-permutation
    const badOrder = structuredClone(t1);
    badOrder.activities[11].correctOrder = ['step_kill', 'step_kill', 'step_fix'];
    assert.throws(() => validateLesson(badOrder));

    // multi_select duplicate or out-of-range index
    const badMultiDup = structuredClone(t9);
    badMultiDup.activities[2].correctIndices = [0, 0];
    assert.throws(() => validateLesson(badMultiDup));

    const badMultiRange = structuredClone(t9);
    badMultiRange.activities[2].correctIndices = [0, 9];
    assert.throws(() => validateLesson(badMultiRange));
  });

  it('rejects ab_matrix invalid error labels and empty M4/M5/M6 structures', () => {
    const t9 = loadLesson('tiet_09.json');
    const badError = structuredClone(t9);
    badError.activities[1].cases[3].A.error = 'Lỗi không tồn tại';
    assert.throws(() => validateLesson(badError));

    const badVariant = structuredClone(t9);
    badVariant.activities[1].evalVariant = 'short_text';
    assert.throws(() => validateLesson(badVariant));

    const baseLesson = {
      lessonId: 'tiet_05',
      title: 'Tiết 5',
      coreCodes: ['12.B2.1'],
      activities: [
        {
          id: 'empty_m4',
          phase: 'practice',
          defaultMode: 'phone_qr',
          mechanic: 'risk_matrix_3x3',
          prompt: 'Đánh giá rủi ro',
          explanation: 'Giải thích',
        },
      ],
    };
    assert.throws(() => validateLesson(baseLesson));

    for (const mechanic of ['council_vote', 'policy_wall', 'red_team_sandbox']) {
      const emptyAct = structuredClone(baseLesson);
      emptyAct.activities[0].mechanic = mechanic;
      assert.throws(() => validateLesson(emptyAct));
    }

    const validM4 = structuredClone(baseLesson) as any;
    validM4.activities[0].correctCells = ['high_severe'];
    validM4.activities[0].legalRef = 'Luật 91/2025/QH15';
    assert.equal(validateLesson(validM4).lessonId, 'tiet_05');
  });
});
