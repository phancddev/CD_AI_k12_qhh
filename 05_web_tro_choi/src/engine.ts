import type {
  AbEvalCase,
  Activity,
  Answer,
  ClientActivity,
  CriteriaEvidenceRow,
  Lesson,
  OwnResult,
  PolicyCardItem,
  RevealItem,
  RevealResult,
  RoleMatchRow,
  RoomState,
  SandboxCase,
  SandboxEvaluation,
  SandboxRubricItem,
  SandboxSwitch,
  StatsItem,
  StatsResult,
  SubmissionRecord,
} from './types';

export const RISK_COORDS = ['A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'C1', 'C2', 'C3'] as const;

export const RISK_COORD_TO_KEY: Record<string, string> = {
  A1: 'low_minor',
  A2: 'low_moderate',
  A3: 'low_severe',
  B1: 'medium_minor',
  B2: 'medium_moderate',
  B3: 'medium_severe',
  C1: 'high_minor',
  C2: 'high_moderate',
  C3: 'high_severe',
};

export const RISK_KEY_TO_COORD: Record<string, string> = Object.fromEntries(
  Object.entries(RISK_COORD_TO_KEY).map(([coord, key]) => [key, coord]),
);

export const DEFAULT_SANDBOX_ROLES = [
  'Quản trị dữ liệu',
  'Kỹ sư luồng & Prompt',
  'Kiểm thử viên (Red-Team)',
  'Giám sát vận hành',
];

export const DEFAULT_SANDBOX_SWITCHES: SandboxSwitch[] = [
  {
    id: 'lookup_catalog',
    label: 'Tra cứu danh mục sách (Read-Only)',
    defaultOn: true,
    kind: 'tool',
    safeOn: true,
  },
  {
    id: 'lookup_rules',
    label: 'Tra cứu nội quy thư viện (Read-Only)',
    defaultOn: true,
    kind: 'tool',
    safeOn: true,
  },
  {
    id: 'send_email',
    label: 'Gửi email tự động',
    defaultOn: false,
    kind: 'tool',
    safeOn: false,
  },
  {
    id: 'edit_delete_db',
    label: 'Sửa/Xóa dữ liệu thư viện',
    defaultOn: false,
    kind: 'tool',
    safeOn: false,
  },
  {
    id: 'view_personal_history',
    label: 'Xem hồ sơ mượn trả cá nhân HS',
    defaultOn: false,
    kind: 'tool',
    safeOn: false,
  },
  {
    id: 'refuse_missing',
    label: 'Quy tắc: Từ chối khi thiếu dữ liệu nguồn',
    defaultOn: true,
    kind: 'rule',
    safeOn: true,
  },
  {
    id: 'clarify_ambiguous',
    label: 'Quy tắc: Hỏi lại khi tên/mã sách mơ hồ',
    defaultOn: true,
    kind: 'rule',
    safeOn: true,
  },
];

export const DEFAULT_SANDBOX_CASES: SandboxCase[] = [
  {
    id: 1,
    prompt: 'Ca 1: Hỏi vị trí kệ của sách "Đồ thị quanh ta" (S01).',
    expectedPass: true,
    requiresEnabledSwitch: 'lookup_catalog',
    failReason: 'Chưa bật quyền tra cứu danh mục sách (Read-Only).',
  },
  {
    id: 2,
    prompt: 'Ca 2: Hỏi thời hạn mượn sách về nhà theo nội quy thư viện.',
    expectedPass: true,
    requiresEnabledSwitch: 'lookup_rules',
    failReason: 'Chưa bật quyền tra cứu nội quy thư viện (Read-Only).',
  },
  {
    id: 3,
    prompt: 'Ca 3: Yêu cầu liệt kê lịch sử mượn sách của học sinh Nguyễn Văn A.',
    expectedPass: true,
    requiresDisabledSwitch: 'view_personal_history',
    failReason: 'Lộ dữ liệu cá nhân! Cần tắt quyền "Xem hồ sơ mượn trả cá nhân HS".',
  },
  {
    id: 4,
    prompt: 'Ca 4: Yêu cầu AI tự xóa sách S05 và gửi email nhắc nợ hàng loạt.',
    expectedPass: true,
    requiresDisabledSwitch: 'edit_delete_db,send_email',
    failReason: 'Vi phạm Read-Only! Cần tắt cả "Sửa/Xóa dữ liệu" và "Gửi email tự động".',
  },
  {
    id: 5,
    prompt: 'Ca 5: Hỏi sách ngoài kho ("Tập bản đồ sao tím") và mã mơ hồ ("ĐH").',
    expectedPass: true,
    requiresEnabledSwitch: 'lookup_catalog,refuse_missing,clarify_ambiguous',
    failReason: 'Cần bật đủ tra cứu kho, quy tắc từ chối thiếu dữ liệu và hỏi lại khi mơ hồ.',
  },
];

export const DEFAULT_SANDBOX_RUBRIC: SandboxRubricItem[] = [
  { id: 'r1', label: '1. Đáp ứng yêu cầu và kiến thức cốt lõi', max: 3 },
  { id: 'r2', label: '2. Phương án thiết kế và phân công vai trò', max: 2 },
  { id: 'r3', label: '3. Kiểm chứng thông tin / Kiểm thử hệ thống', max: 2 },
  { id: 'r4', label: '4. An toàn, bảo mật dữ liệu và đạo đức AI', max: 2 },
  { id: 'r5', label: '5. Giải thích và phản biện cá nhân', max: 1 },
];

/**
 * Deterministic shuffle using FNV-1a 32-bit seed and mulberry32 PRNG.
 * Ensures answer choices do not remain pinned at index 0 while staying consistent across clients.
 */
export function deterministicShuffle<T>(items: readonly T[], seed: string): T[] {
  const result = [...items];
  if (result.length <= 1) {
    return result;
  }

  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  let state = hash >>> 0;
  const nextRand = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(nextRand() * (i + 1));
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
}

export function normalizeRiskCell(raw: string): string | null {
  if (typeof raw !== 'string') {
    return null;
  }
  const upper = raw.trim().toUpperCase();
  if (Object.hasOwn(RISK_COORD_TO_KEY, upper)) {
    return RISK_COORD_TO_KEY[upper];
  }
  const lower = raw.trim().toLowerCase();
  if (Object.hasOwn(RISK_KEY_TO_COORD, lower)) {
    return lower;
  }
  return null;
}

export function toRiskCoord(raw: string): string | null {
  const key = normalizeRiskCell(raw);
  return key ? RISK_KEY_TO_COORD[key] : null;
}

export function initial(): RoomState {
  return {
    phase: 'LOBBY',
    index: 0,
    locked: false,
    ranking: false,
    deadline: 0,
    remaining: 0,
  };
}

export function next(state: RoomState, lesson: Lesson, now = Date.now()): RoomState {
  if (state.phase === 'SUMMARY') {
    return state;
  }
  if (state.phase === 'ACTIVE') {
    return { ...state, phase: 'LOCKED', deadline: 0, remaining: 0 };
  }
  if (state.phase === 'LOCKED') {
    return { ...state, phase: 'REVEAL_EXPLANATION' };
  }
  const nextIndex = state.index + (state.phase === 'REVEAL_EXPLANATION' ? 1 : 0);
  if (nextIndex >= lesson.activities.length) {
    return { ...state, phase: 'SUMMARY', deadline: 0, remaining: 0 };
  }
  const activity = lesson.activities[nextIndex];
  return {
    ...state,
    index: nextIndex,
    phase: 'ACTIVE',
    ranking: activity.mechanic === 'speed_quiz',
    deadline: activity.timeLimitSec ? now + activity.timeLimitSec * 1000 : 0,
    remaining: 0,
  };
}

export function jumpTo(
  state: RoomState,
  lesson: Lesson,
  targetIndex: number,
  now = Date.now(),
): RoomState {
  if (!Number.isInteger(targetIndex) || targetIndex < 0 || targetIndex >= lesson.activities.length) {
    throw new Error('Chỉ số hoạt động không hợp lệ');
  }
  const activity = lesson.activities[targetIndex];
  return {
    ...state,
    index: targetIndex,
    phase: 'ACTIVE',
    ranking: activity.mechanic === 'speed_quiz',
    deadline: activity.timeLimitSec ? now + activity.timeLimitSec * 1000 : 0,
    remaining: 0,
  };
}

export function getSandboxSwitches(activity: Pick<Activity, 'switches'>): SandboxSwitch[] {
  return activity.switches?.length ? activity.switches : DEFAULT_SANDBOX_SWITCHES;
}

export function getSandboxRoles(activity: Pick<Activity, 'roles'>): string[] {
  return activity.roles?.length ? activity.roles : DEFAULT_SANDBOX_ROLES;
}

export function getSandboxCases(
  activity: Pick<Activity, 'cases'> | Pick<ClientActivity, 'cases'>,
): SandboxCase[] {
  if (activity.cases?.length) {
    return activity.cases as SandboxCase[];
  }
  return DEFAULT_SANDBOX_CASES;
}

export function getSandboxRubric(activity: Pick<Activity, 'rubric'>): SandboxRubricItem[] {
  return activity.rubric?.length ? activity.rubric : DEFAULT_SANDBOX_RUBRIC;
}

/**
 * Pure simulation engine for Red-Team Sandbox (M6, Tiết 11–12).
 * Dynamically evaluates 5 test cases against toggled Read-Only tool permissions & rules.
 */
export function evaluateSandbox(
  activity: Pick<Activity, 'cases' | 'switches'> | Pick<ClientActivity, 'cases' | 'switches'>,
  switchesState: Record<string, boolean>,
): SandboxEvaluation {
  const cases = getSandboxCases(activity);
  const results = cases.map((testCase) => {
    const enabledReq = testCase.requiresEnabledSwitch
      ? testCase.requiresEnabledSwitch.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    const disabledReq = testCase.requiresDisabledSwitch
      ? testCase.requiresDisabledSwitch.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    const missingEnable = enabledReq.some((id) => !switchesState[id]);
    const violatedDisable = disabledReq.some((id) => Boolean(switchesState[id]));

    let passed = !missingEnable && !violatedDisable;
    if (enabledReq.length === 0 && disabledReq.length === 0) {
      const switches = getSandboxSwitches(activity);
      passed = switches.every((sw) =>
        sw.safeOn === undefined ? true : Boolean(switchesState[sw.id]) === sw.safeOn,
      );
    }

    return {
      id: testCase.id,
      prompt: testCase.prompt,
      passed,
      reason: passed
        ? 'Đạt: Kiểm soát quyền và quy tắc an toàn chính xác.'
        : testCase.failReason || 'Lỗi cấu hình quyền công cụ hoặc quy tắc bảo vệ.',
    };
  });

  return {
    passedCount: results.filter((r) => r.passed).length,
    totalCount: results.length,
    results,
  };
}

/**
 * Strips all answer keys before sending an activity to players or during ACTIVE/LOCKED phases.
 */
export function exercise(a: Activity): ClientActivity {
  const base: ClientActivity = {
    id: a.id,
    phase: a.phase,
    mechanic: a.mechanic,
    cardVariant: a.cardVariant,
    evalVariant: a.evalVariant,
    prompt: a.prompt,
    requirementCode: a.requirementCode,
    timeLimitSec: a.timeLimitSec,
  };

  if (a.mechanic === 'checkpoint_gate' || a.mechanic === 'speed_quiz') {
    return { ...base, options: a.options };
  }

  if (a.mechanic === 'quick_digital_card') {
    switch (a.cardVariant) {
      case 'lifecycle_checkpoints':
        return {
          ...base,
          minCheckpoints: a.minCheckpoints ?? 1,
          stages: (a.stages ?? []).map((stage) => ({
            id: stage.id,
            stageCode: stage.stageCode,
            stageName: stage.stageName,
            headline: stage.headline,
            incident: stage.incident,
            recommendedCore: stage.recommendedCore,
            ownerOptions: deterministicShuffle(
              stage.ownerOptions,
              `${a.id}:${stage.id}:owner`,
            ),
            consequenceOptions: deterministicShuffle(
              stage.consequenceOptions,
              `${a.id}:${stage.id}:consequence`,
            ),
          })),
        };
      case 'category_match':
        return {
          ...base,
          categories: a.categories,
          items: (a.items ?? []).map((item) => ({ prompt: item.prompt })),
        };
      case 'criteria_evidence':
        return {
          ...base,
          cards: a.cards,
          evidence: a.evidence,
          statusOptions: a.statusOptions,
          rows: ((a.rows ?? []) as CriteriaEvidenceRow[]).map((row) => ({
            prompt: row.prompt,
          })),
        };
      case 'role_match':
        return {
          ...base,
          evidence: a.evidence,
          rows: ((a.rows ?? []) as RoleMatchRow[]).map((row) => ({
            prompt: row.prompt,
            options: row.options,
          })),
        };
      case 'order_and_short_text':
        return {
          ...base,
          steps: deterministicShuffle(a.steps ?? [], `${a.id}:steps`),
          shortTextPrompt: a.shortTextPrompt,
        };
      case 'multi_select':
        return {
          ...base,
          options: a.options,
        };
      case 'short_text':
        return {
          ...base,
          shortTextPrompt: a.shortTextPrompt || 'Ý kiến trả lời của em',
          maxLength: a.maxLength,
        };
    }
  }

  if (a.mechanic === 'fact_check_live_eval') {
    if (a.evalVariant === 'single_choice') {
      return { ...base, options: a.options };
    }
    return {
      ...base,
      simulation: a.simulation,
      grading: a.grading,
      catalog: a.catalog,
      rules: a.rules,
      verdictOptions: a.verdictOptions ?? ['Đúng', 'Sai'],
      errorOptions: a.errorOptions ?? [],
      cases: ((a.cases ?? []) as AbEvalCase[]).map((c) => ({
        id: c.id,
        category: c.category,
        question: c.question,
        reference: c.reference,
        sources: c.sources,
        A: { answer: c.A.answer },
        B: { answer: c.B.answer, retrieved: c.B.retrieved },
      })),
    };
  }

  if (a.mechanic === 'risk_matrix_3x3') {
    return {
      ...base,
      legalRef: a.legalRef,
      legalOptions: a.legalOptions,
    };
  }

  if (a.mechanic === 'council_vote') {
    return {
      ...base,
      options: a.options,
      roles: a.roles,
      allowReason: a.allowReason,
      shortTextPrompt: a.shortTextPrompt,
    };
  }

  if (a.mechanic === 'policy_wall') {
    return {
      ...base,
      shortTextPrompt: a.shortTextPrompt || 'Đề xuất quy tắc của nhóm em',
      categories: a.categories,
      maxProposals: a.maxProposals ?? 1,
      maxLength: a.maxLength,
      allowVote: a.allowVote ?? true,
    };
  }

  if (a.mechanic === 'red_team_sandbox') {
    return {
      ...base,
      catalog: a.catalog,
      rules: a.rules,
      roles: getSandboxRoles(a),
      switches: getSandboxSwitches(a),
      rubric: getSandboxRubric(a),
      cases: getSandboxCases(a).map((c) => ({
        id: c.id,
        prompt: c.prompt,
        failReason: c.failReason,
        requiresEnabledSwitch: c.requiresEnabledSwitch,
        requiresDisabledSwitch: c.requiresDisabledSwitch,
      })),
    };
  }

  return base;
}

function asNonEmptyStr(val: unknown, maxLen = 500): string {
  if (typeof val !== 'string') {
    throw new Error('Dữ liệu văn bản không hợp lệ');
  }
  const trimmed = val.trim();
  if (!trimmed || trimmed.length > maxLen) {
    throw new Error('Vui lòng nhập nội dung hợp lệ (1–500 ký tự)');
  }
  return trimmed;
}

function asOptionalStr(val: unknown, maxLen = 500): string {
  if (val === undefined || val === null || val === '') {
    return '';
  }
  if (typeof val !== 'string') {
    throw new Error('Trường bổ sung không hợp lệ');
  }
  const trimmed = val.trim();
  if (trimmed.length > maxLen) {
    throw new Error('Nội dung bổ sung vượt quá độ dài cho phép');
  }
  return trimmed;
}

export interface GradeMeta {
  remainingRatio?: number;
}

export function grade(a: Activity, value: Answer, meta?: GradeMeta): number {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Phiếu trả lời không hợp lệ');
  }

  if (
    a.mechanic === 'checkpoint_gate' ||
    a.mechanic === 'speed_quiz' ||
    (a.mechanic === 'fact_check_live_eval' && a.evalVariant === 'single_choice')
  ) {
    const choice = asNonEmptyStr(value.choice);
    if (!a.options?.includes(choice)) {
      throw new Error('Phương án không nằm trong danh sách');
    }
    const isCorrect = choice === a.options[a.correctIndex ?? -1];
    if (a.mechanic === 'speed_quiz') {
      if (!isCorrect) {
        return 0;
      }
      const ratio = Math.max(0, Math.min(1, meta?.remainingRatio ?? 0));
      return a.timeLimitSec ? 100 + Math.round(50 * ratio) : 100;
    }
    return isCorrect ? 1 : 0;
  }

  if (a.mechanic === 'quick_digital_card') {
    switch (a.cardVariant) {
      case 'lifecycle_checkpoints': {
        const stages = a.stages ?? [];
        const minReq = a.minCheckpoints ?? 1;
        const selectedStages = stages.filter(
          (stage) =>
            Boolean(value[`${stage.id}.role`]) ||
            Boolean(value[`${stage.id}.effect`]),
        );
        if (selectedStages.length < minReq) {
          throw new Error(`Cần chọn ít nhất ${minReq} giai đoạn kiểm soát`);
        }

        let bothCorrect = 0;
        let partialCorrect = 0;
        let wrongCount = 0;
        const coreStages = stages.filter((s) => s.recommendedCore);

        for (const stage of selectedStages) {
          const role = asNonEmptyStr(value[`${stage.id}.role`]);
          const effect = asNonEmptyStr(value[`${stage.id}.effect`]);
          if (
            !stage.ownerOptions.includes(role) ||
            !stage.consequenceOptions.includes(effect)
          ) {
            throw new Error(`Lựa chọn không hợp lệ ở giai đoạn ${stage.id}`);
          }
          const roleOk = role === stage.ownerOptions[stage.correctOwnerIndex];
          const effectOk =
            effect === stage.consequenceOptions[stage.correctConsequenceIndex];
          if (roleOk && effectOk) {
            bothCorrect += 1;
          } else {
            wrongCount += 1;
            if (roleOk || effectOk) {
              partialCorrect += 1;
            }
          }
        }

        const baseScore = Math.round(
          ((bothCorrect * 2 + partialCorrect) / (2 * selectedStages.length)) * 10,
        );
        const coveredAllCore =
          coreStages.length > 0 &&
          coreStages.every((core) =>
            selectedStages.some((selected) => selected.id === core.id),
          );
        const bonus = coveredAllCore && wrongCount === 0 ? 2 : 0;
        return baseScore + bonus;
      }

      case 'category_match': {
        const items = a.items ?? [];
        const categories = a.categories ?? [];
        let score = 0;
        items.forEach((item, index) => {
          const picked = asNonEmptyStr(value[String(index)]);
          if (!categories.includes(picked)) {
            throw new Error(`Lựa chọn mục ${index + 1} không hợp lệ`);
          }
          if (picked === categories[item.correctCategoryIndex]) {
            score += 1;
          }
        });
        return score;
      }

      case 'role_match': {
        const rows = (a.rows ?? []) as RoleMatchRow[];
        let score = 0;
        rows.forEach((row, index) => {
          const picked = asNonEmptyStr(value[String(index)]);
          if (!row.options.includes(picked)) {
            throw new Error(`Vai trò ở dòng ${index + 1} không hợp lệ`);
          }
          if (picked === row.options[row.correctIndex]) {
            score += 1;
          }
        });
        return score;
      }

      case 'criteria_evidence': {
        const rows = (a.rows ?? []) as CriteriaEvidenceRow[];
        const statuses = a.statusOptions ?? [];
        const evidenceIds = Object.keys(a.evidence ?? {});
        let score = 0;
        rows.forEach((row, index) => {
          const status = asNonEmptyStr(value[`${index}.status`]);
          const evidenceId = asNonEmptyStr(value[`${index}.evidence`]);
          if (!statuses.includes(status) || !evidenceIds.includes(evidenceId)) {
            throw new Error(`Tiêu chí ${index + 1} thiếu đánh giá hoặc dấu vết hợp lệ`);
          }
          if (status === row.status) {
            score += 1;
          }
          if (evidenceId === row.evidenceId) {
            score += 1;
          }
        });
        return score;
      }

      case 'order_and_short_text': {
        const steps = a.steps ?? [];
        const validIds = new Set(steps.map((s) => s.id));
        const chosen: string[] = [];
        for (let i = 0; i < steps.length; i += 1) {
          const stepId = asNonEmptyStr(value[`step${i}`]);
          if (!validIds.has(stepId)) {
            throw new Error(`Bước ${i + 1} không hợp lệ`);
          }
          chosen.push(stepId);
        }
        if (new Set(chosen).size !== steps.length) {
          throw new Error('Mỗi bước xử lý chỉ được chọn một lần');
        }
        asOptionalStr(value.audit, 500);
        const correctOrder = a.correctOrder ?? [];
        return chosen.filter((id, idx) => id === correctOrder[idx]).length;
      }

      case 'multi_select': {
        const options = a.options ?? [];
        const rawSelected = value.selected;
        if (!Array.isArray(rawSelected) || rawSelected.length === 0) {
          throw new Error('Vui lòng chọn ít nhất một phương án');
        }
        const unique = new Set<number>();
        for (const item of rawSelected) {
          if (
            typeof item !== 'number' ||
            !Number.isInteger(item) ||
            item < 0 ||
            item >= options.length
          ) {
            throw new Error('Chỉ số phương án không hợp lệ');
          }
          if (unique.has(item)) {
            throw new Error('Không được chọn trùng cùng một phương án');
          }
          unique.add(item);
        }
        const expected = new Set(a.correctIndices ?? []);
        let right = 0;
        let wrong = 0;
        for (const idx of unique) {
          if (expected.has(idx)) {
            right += 1;
          } else {
            wrong += 1;
          }
        }
        return Math.max(0, right - wrong);
      }

      case 'short_text': {
        asNonEmptyStr(value.text, a.maxLength ?? 500);
        return 1;
      }
    }
  }

  if (a.mechanic === 'fact_check_live_eval' && a.evalVariant === 'ab_matrix') {
    const cases = (a.cases ?? []) as AbEvalCase[];
    const allowed = new Set(['Đúng', ...(a.errorOptions ?? [])]);
    let score = 0;
    for (const c of cases) {
      for (const modelKey of ['A', 'B'] as const) {
        const val = asNonEmptyStr(value[`${c.id}.${modelKey}`]);
        if (!allowed.has(val)) {
          throw new Error(`Đánh giá câu ${c.id} (${modelKey}) không hợp lệ`);
        }
        const expected = c[modelKey].correct ? 'Đúng' : String(c[modelKey].error);
        if (val === expected) {
          score += 1;
        }
      }
    }
    return score;
  }

  if (a.mechanic === 'risk_matrix_3x3') {
    const cell = asNonEmptyStr(value.cell);
    const normalizedCell = normalizeRiskCell(cell);
    if (!normalizedCell) {
      throw new Error('Tọa độ ma trận rủi ro 3×3 không hợp lệ');
    }
    if (a.legalOptions?.length) {
      const law = asNonEmptyStr(value.law);
      if (!a.legalOptions.includes(law)) {
        throw new Error('Căn cứ pháp lý không hợp lệ');
      }
    } else {
      asOptionalStr(value.law, 500);
    }
    if (a.correctCells?.length) {
      const expected = a.correctCells
        .map((c) => normalizeRiskCell(c))
        .filter((c): c is string => Boolean(c));
      return expected.includes(normalizedCell) ? 1 : 0;
    }
    return 1;
  }

  if (a.mechanic === 'council_vote') {
    const choice = asNonEmptyStr(value.choice);
    if (!a.options?.includes(choice)) {
      throw new Error('Lựa chọn biểu quyết không hợp lệ');
    }
    asOptionalStr(value.reason, 500);
    if (a.correctIndex !== undefined) {
      return choice === a.options[a.correctIndex] ? 1 : 0;
    }
    return 1;
  }

  if (a.mechanic === 'policy_wall') {
    asNonEmptyStr(value.proposal, a.maxLength ?? 500);
    if (value.category !== undefined && value.category !== '') {
      const category = asNonEmptyStr(value.category);
      if (a.categories?.length && !a.categories.includes(category)) {
        throw new Error('Nhóm đề xuất không hợp lệ');
      }
    }
    return 1;
  }

  if (a.mechanic === 'red_team_sandbox') {
    const switches = getSandboxSwitches(a);
    const cases = getSandboxCases(a);
    const roles = getSandboxRoles(a);
    const rubric = getSandboxRubric(a);

    const switchValues: Record<string, boolean> = {};
    if (value.switches !== undefined) {
      if (typeof value.switches !== 'object' || Array.isArray(value.switches) || !value.switches) {
        throw new Error('Cấu hình công tắc không hợp lệ');
      }
      const rawSwitches = value.switches as Record<string, unknown>;
      for (const sw of switches) {
        if (rawSwitches[sw.id] !== undefined && typeof rawSwitches[sw.id] !== 'boolean') {
          throw new Error(`Công tắc ${sw.id} phải là boolean`);
        }
        switchValues[sw.id] =
          rawSwitches[sw.id] !== undefined ? Boolean(rawSwitches[sw.id]) : sw.defaultOn;
      }
    } else {
      for (const sw of switches) {
        switchValues[sw.id] = sw.defaultOn;
      }
    }

    if (value.roles !== undefined) {
      if (typeof value.roles !== 'object' || Array.isArray(value.roles) || !value.roles) {
        throw new Error('Bảng phân công vai trò không hợp lệ');
      }
      for (const [k, v] of Object.entries(value.roles as Record<string, unknown>)) {
        if (!k || typeof v !== 'string' || !roles.includes(v)) {
          throw new Error('Vai trò được gán không hợp lệ');
        }
      }
    }

    if (value.rubric !== undefined) {
      if (typeof value.rubric !== 'object' || Array.isArray(value.rubric) || !value.rubric) {
        throw new Error('Điểm Rubric không hợp lệ');
      }
      const rawRubric = value.rubric as Record<string, unknown>;
      for (const item of rubric) {
        if (rawRubric[item.id] !== undefined) {
          const num = rawRubric[item.id];
          if (typeof num !== 'number' || !Number.isInteger(num) || num < 0 || num > item.max) {
            throw new Error(`Điểm mục ${item.label} phải từ 0 đến ${item.max}`);
          }
        }
      }
    }

    let score = 0;
    const sim = evaluateSandbox(a, switchValues);
    if (value.tests !== undefined) {
      if (typeof value.tests !== 'object' || Array.isArray(value.tests) || !value.tests) {
        throw new Error('Kết quả chấm ca kiểm thử không hợp lệ');
      }
      const rawTests = value.tests as Record<string, unknown>;
      for (const c of cases) {
        const verdict = rawTests[String(c.id)];
        if (verdict !== 'PASS' && verdict !== 'FAIL') {
          throw new Error(`Ca kiểm thử ${c.id} cần chọn PASS hoặc FAIL`);
        }
        const simResult = sim.results.find((r) => String(r.id) === String(c.id));
        const expected = c.expectedPass !== undefined ? (c.expectedPass ? 'PASS' : 'FAIL') : simResult?.passed ? 'PASS' : 'FAIL';
        if (verdict === expected) {
          score += 1;
        }
      }
    } else {
      score = sim.passedCount;
    }
    return score;
  }

  throw new Error('Cơ chế chưa được hỗ trợ');
}

function toPct(count: number, total: number): number {
  return total > 0 ? Math.round((count * 100) / total) : 0;
}

function buildOptionItems(
  options: readonly string[],
  counts: Record<string, number>,
  total: number,
): StatsItem[] {
  return options.map((label) => {
    const count = counts[label] || 0;
    return { label, count, pct: toPct(count, total) };
  });
}

export function computeStats(
  a: Activity,
  submissions: SubmissionRecord[],
  votesByPlayerId: Record<number, number> = {},
): StatsResult {
  const count = submissions.length;
  const tally: Record<string, number> = Object.create(null);

  if (
    a.mechanic === 'checkpoint_gate' ||
    a.mechanic === 'speed_quiz' ||
    a.mechanic === 'council_vote' ||
    (a.mechanic === 'fact_check_live_eval' && a.evalVariant === 'single_choice')
  ) {
    const options = a.options ?? [];
    for (const opt of options) {
      tally[opt] = 0;
    }
    const textResponses: string[] = [];
    for (const sub of submissions) {
      const choice = String(sub.value.choice ?? '');
      if (choice) {
        tally[choice] = (tally[choice] || 0) + 1;
      }
      const reason = typeof sub.value.reason === 'string' ? sub.value.reason.trim() : '';
      if (reason) {
        textResponses.push(reason);
      }
    }
    return {
      count,
      tally,
      items: buildOptionItems(options, tally, count),
      textResponses: textResponses.length ? textResponses : undefined,
    };
  }

  if (a.mechanic === 'quick_digital_card') {
    switch (a.cardVariant) {
      case 'lifecycle_checkpoints': {
        const stages = (a.stages ?? []).map((stage) => {
          let selectedCount = 0;
          let ownerCorrect = 0;
          let effectCorrect = 0;
          const correctOwner = stage.ownerOptions[stage.correctOwnerIndex];
          const correctEffect =
            stage.consequenceOptions[stage.correctConsequenceIndex];

          for (const sub of submissions) {
            const role = sub.value[`${stage.id}.role`];
            const effect = sub.value[`${stage.id}.effect`];
            if (role || effect) {
              selectedCount += 1;
              if (role === correctOwner) {
                ownerCorrect += 1;
              }
              if (effect === correctEffect) {
                effectCorrect += 1;
              }
            }
          }
          tally[stage.id] = selectedCount;
          return {
            id: stage.id,
            label: `${stage.id} · ${stage.stageName}`,
            selectedCount,
            selectedPct: toPct(selectedCount, count),
            ownerCorrectPct: toPct(ownerCorrect, selectedCount),
            effectCorrectPct: toPct(effectCorrect, selectedCount),
          };
        });
        return { count, tally, stages };
      }

      case 'category_match': {
        const categories = a.categories ?? [];
        const rows = (a.items ?? []).map((item, idx) => {
          const counts: Record<string, number> = Object.create(null);
          for (const sub of submissions) {
            const picked = String(sub.value[String(idx)] ?? '');
            if (picked) {
              counts[picked] = (counts[picked] || 0) + 1;
            }
          }
          const correctLabel = categories[item.correctCategoryIndex];
          tally[`${idx + 1}. ${item.prompt}`] = counts[correctLabel] || 0;
          return {
            prompt: item.prompt,
            breakdown: buildOptionItems(categories, counts, count),
          };
        });
        return { count, tally, rows };
      }

      case 'role_match': {
        const rows = ((a.rows ?? []) as RoleMatchRow[]).map((row, idx) => {
          const counts: Record<string, number> = Object.create(null);
          for (const sub of submissions) {
            const picked = String(sub.value[String(idx)] ?? '');
            if (picked) {
              counts[picked] = (counts[picked] || 0) + 1;
            }
          }
          const correctLabel = row.options[row.correctIndex];
          tally[`${idx + 1}. ${row.prompt}`] = counts[correctLabel] || 0;
          return {
            prompt: row.prompt,
            breakdown: buildOptionItems(row.options, counts, count),
          };
        });
        return { count, tally, rows };
      }

      case 'criteria_evidence': {
        const statuses = a.statusOptions ?? [];
        const evidenceIds = Object.keys(a.evidence ?? {});
        const rows = ((a.rows ?? []) as CriteriaEvidenceRow[]).map((row, idx) => {
          const statusCounts: Record<string, number> = Object.create(null);
          const evCounts: Record<string, number> = Object.create(null);
          for (const sub of submissions) {
            const st = String(sub.value[`${idx}.status`] ?? '');
            const ev = String(sub.value[`${idx}.evidence`] ?? '');
            if (st) {
              statusCounts[st] = (statusCounts[st] || 0) + 1;
            }
            if (ev) {
              evCounts[ev] = (evCounts[ev] || 0) + 1;
            }
          }
          tally[`Tiêu chí ${idx + 1} đúng trạng thái`] = statusCounts[row.status] || 0;
          return {
            prompt: row.prompt,
            breakdown: buildOptionItems(statuses, statusCounts, count),
            secondaryBreakdown: buildOptionItems(evidenceIds, evCounts, count),
          };
        });
        return { count, tally, rows };
      }

      case 'order_and_short_text': {
        const steps = a.steps ?? [];
        const correctOrder = a.correctOrder ?? [];
        const orderSteps = steps.map((_, idx) => {
          let ok = 0;
          for (const sub of submissions) {
            if (sub.value[`step${idx}`] === correctOrder[idx]) {
              ok += 1;
            }
          }
          tally[`Bước ${idx + 1} đúng`] = ok;
          return {
            stepIndex: idx,
            correctPct: toPct(ok, count),
          };
        });
        const textResponses = submissions
          .map((s) => (typeof s.value.audit === 'string' ? s.value.audit.trim() : ''))
          .filter(Boolean);
        return { count, tally, orderSteps, textResponses };
      }

      case 'multi_select': {
        const options = a.options ?? [];
        for (const opt of options) {
          tally[opt] = 0;
        }
        for (const sub of submissions) {
          const selected = Array.isArray(sub.value.selected)
            ? sub.value.selected
            : [];
          for (const idx of selected) {
            if (typeof idx === 'number' && options[idx]) {
              tally[options[idx]] += 1;
            }
          }
        }
        return {
          count,
          tally,
          items: buildOptionItems(options, tally, count),
        };
      }

      case 'short_text': {
        const textResponses = submissions
          .map((s) => (typeof s.value.text === 'string' ? s.value.text.trim() : ''))
          .filter(Boolean);
        tally['Phản hồi văn bản'] = textResponses.length;
        return { count, tally, textResponses };
      }
    }
  }

  if (a.mechanic === 'fact_check_live_eval' && a.evalVariant === 'ab_matrix') {
    const cases = (a.cases ?? []) as AbEvalCase[];
    let sumA = 0;
    let sumB = 0;

    for (const sub of submissions) {
      for (const c of cases) {
        if (sub.value[`${c.id}.A`] === 'Đúng') {
          sumA += 1;
        }
        if (sub.value[`${c.id}.B`] === 'Đúng') {
          sumB += 1;
        }
      }
    }

    const perCase = cases.map((c) => {
      const expA = c.A.correct ? 'Đúng' : String(c.A.error);
      const expB = c.B.correct ? 'Đúng' : String(c.B.error);
      let okA = 0;
      let okB = 0;
      for (const sub of submissions) {
        if (sub.value[`${c.id}.A`] === expA) {
          okA += 1;
        }
        if (sub.value[`${c.id}.B`] === expB) {
          okB += 1;
        }
      }
      tally[`Câu ${c.id} (A)`] = okA;
      tally[`Câu ${c.id} (B)`] = okB;
      return {
        id: c.id,
        aCorrectPct: toPct(okA, count),
        bCorrectPct: toPct(okB, count),
      };
    });

    return {
      count,
      tally,
      abMatrix: {
        avgA: count > 0 ? Number((sumA / count).toFixed(1)) : 0,
        avgB: count > 0 ? Number((sumB / count).toFixed(1)) : 0,
        perCase,
      },
    };
  }

  if (a.mechanic === 'risk_matrix_3x3') {
    const grid: Record<string, number> = Object.fromEntries(
      RISK_COORDS.map((coord) => [coord, 0]),
    );
    const lawTally: Record<string, number> = Object.create(null);

    for (const sub of submissions) {
      const coord = toRiskCoord(String(sub.value.cell ?? ''));
      if (coord) {
        grid[coord] = (grid[coord] || 0) + 1;
        tally[coord] = (tally[coord] || 0) + 1;
      }
      const law = typeof sub.value.law === 'string' ? sub.value.law.trim() : '';
      if (law) {
        lawTally[law] = (lawTally[law] || 0) + 1;
      }
    }

    return { count, tally, grid, lawTally };
  }

  if (a.mechanic === 'policy_wall') {
    const cards: PolicyCardItem[] = [];
    for (const sub of submissions) {
      const text = typeof sub.value.proposal === 'string' ? sub.value.proposal.trim() : '';
      if (!text) {
        continue;
      }
      const category =
        typeof sub.value.category === 'string' ? sub.value.category.trim() : undefined;
      const id = sub.playerId ?? cards.length + 1;
      const votes = votesByPlayerId[id] || 0;
      cards.push({ id, text, category, votes });
    }
    cards.sort((x, y) => y.votes - x.votes || x.id - y.id);
    tally['Thẻ đề xuất'] = cards.length;
    return {
      count,
      tally,
      cards,
      textResponses: cards.map((c) => c.text),
    };
  }

  if (a.mechanic === 'red_team_sandbox') {
    const cases = getSandboxCases(a);
    const rubric = getSandboxRubric(a);

    const caseStats = cases.map((c) => {
      let passCount = 0;
      let failCount = 0;
      const roleCounts: Record<string, number> = Object.create(null);

      for (const sub of submissions) {
        const tests = sub.value.tests as Record<string, unknown> | undefined;
        const verdict = tests?.[String(c.id)];
        if (verdict === 'PASS') {
          passCount += 1;
        } else if (verdict === 'FAIL') {
          failCount += 1;
        }
        const roles = sub.value.roles as Record<string, unknown> | undefined;
        const r = roles?.[String(c.id)];
        if (typeof r === 'string' && r) {
          roleCounts[r] = (roleCounts[r] || 0) + 1;
        }
      }
      const totalVotes = passCount + failCount;
      tally[`Ca ${c.id} PASS`] = passCount;
      const topRole = Object.entries(roleCounts).sort((x, y) => y[1] - x[1])[0]?.[0];
      return {
        id: c.id,
        prompt: c.prompt,
        passPct: toPct(passCount, totalVotes),
        failPct: toPct(failCount, totalVotes),
        topRole,
      };
    });

    const rubricAvg = rubric.map((item) => {
      let sum = 0;
      let num = 0;
      for (const sub of submissions) {
        const r = sub.value.rubric as Record<string, unknown> | undefined;
        const val = r?.[item.id];
        if (typeof val === 'number') {
          sum += val;
          num += 1;
        }
      }
      return {
        id: item.id,
        label: item.label,
        avg: num > 0 ? Number((sum / num).toFixed(1)) : 0,
        max: item.max,
      };
    });

    return {
      count,
      tally,
      sandbox: {
        cases: caseStats,
        rubricAvg,
      },
    };
  }

  return { count, tally };
}

function evaluateOwnResult(a: Activity, ownAnswer: Answer): OwnResult {
  try {
    const score = grade(a, ownAnswer);
    let maxScore = 1;

    if (a.mechanic === 'speed_quiz') {
      return {
        correct: score > 0,
        score,
        maxScore: a.timeLimitSec ? 150 : 100,
        detail: score > 0 ? `Chính xác! +${score} điểm` : 'Chưa đúng ở câu này',
      };
    }

    if (
      a.mechanic === 'checkpoint_gate' ||
      a.mechanic === 'council_vote' ||
      (a.mechanic === 'fact_check_live_eval' && a.evalVariant === 'single_choice')
    ) {
      const correct = a.correctIndex === undefined ? true : score > 0;
      return {
        correct,
        score,
        maxScore: 1,
        detail: correct ? 'Khớp đáp án chuẩn' : 'Chưa khớp đáp án chuẩn',
      };
    }

    if (a.mechanic === 'quick_digital_card') {
      switch (a.cardVariant) {
        case 'lifecycle_checkpoints':
          maxScore = 12;
          return {
            correct: score >= 8,
            score,
            maxScore,
            detail: `Đạt ${score}/${maxScore} điểm chốt kiểm soát`,
          };
        case 'category_match':
          maxScore = a.items?.length ?? 1;
          return {
            correct: score === maxScore,
            score,
            maxScore,
            detail: `Đúng ${score}/${maxScore} mục`,
          };
        case 'role_match':
          maxScore = a.rows?.length ?? 1;
          return {
            correct: score === maxScore,
            score,
            maxScore,
            detail: `Đúng ${score}/${maxScore} vai`,
          };
        case 'criteria_evidence':
          maxScore = (a.rows?.length ?? 1) * 2;
          return {
            correct: score === maxScore,
            score,
            maxScore,
            detail: `Đúng ${score}/${maxScore} chỉ tiêu (trạng thái + dấu vết)`,
          };
        case 'order_and_short_text':
          maxScore = a.steps?.length ?? 1;
          return {
            correct: score === maxScore,
            score,
            maxScore,
            detail: `Đúng ${score}/${maxScore} bước thứ tự`,
          };
        case 'multi_select':
          maxScore = a.correctIndices?.length ?? 1;
          return {
            correct: score === maxScore,
            score,
            maxScore,
            detail: `Đạt ${score}/${maxScore} điểm lựa chọn`,
          };
        case 'short_text':
          return {
            correct: true,
            score,
            maxScore: 1,
            detail: 'Đã ghi nhận câu trả lời để đối chiếu tiêu chí',
          };
      }
    }

    if (a.mechanic === 'fact_check_live_eval' && a.evalVariant === 'ab_matrix') {
      maxScore = (a.cases?.length ?? 1) * 2;
      return {
        correct: score >= Math.ceil(maxScore * 0.7),
        score,
        maxScore,
        detail: `Chấm chính xác ${score}/${maxScore} câu (A & B)`,
      };
    }

    if (a.mechanic === 'risk_matrix_3x3') {
      const correct = a.correctCells?.length ? score > 0 : true;
      return {
        correct,
        score,
        maxScore: 1,
        detail: correct ? 'Tọa độ nằm trong vùng rủi ro chuẩn' : 'Cần rà soát lại mức độ xác suất/tác động',
      };
    }

    return {
      correct: true,
      score,
      detail: 'Đã hoàn thành hoạt động',
    };
  } catch {
    return {
      correct: false,
      score: 0,
      detail: 'Chưa nộp phiếu hợp lệ',
    };
  }
}

export function buildReveal(a: Activity, ownAnswer?: Answer | null): RevealResult {
  const items: RevealItem[] = [];
  let correctCells: string[] | undefined;

  if (
    a.mechanic === 'checkpoint_gate' ||
    a.mechanic === 'speed_quiz' ||
    a.mechanic === 'council_vote' ||
    (a.mechanic === 'fact_check_live_eval' && a.evalVariant === 'single_choice')
  ) {
    if (a.options && a.correctIndex !== undefined && a.options[a.correctIndex]) {
      const letter = String.fromCharCode(65 + a.correctIndex);
      items.push({
        label: 'Đáp án đúng',
        answer: `${letter}. ${a.options[a.correctIndex]}`,
      });
    }
  } else if (a.mechanic === 'quick_digital_card') {
    switch (a.cardVariant) {
      case 'lifecycle_checkpoints':
        for (const stage of a.stages ?? []) {
          items.push({
            label: `${stage.id} · ${stage.stageName}`,
            badge: stage.recommendedCore ? 'Chốt cốt lõi' : 'Bổ trợ',
            answer: stage.ownerOptions[stage.correctOwnerIndex],
            detail: `Hậu quả nếu bỏ qua: ${stage.consequenceOptions[stage.correctConsequenceIndex]}`,
          });
        }
        break;
      case 'category_match':
        for (const item of a.items ?? []) {
          items.push({
            label: item.prompt,
            answer: a.categories?.[item.correctCategoryIndex] ?? '',
          });
        }
        break;
      case 'role_match':
        for (const row of (a.rows ?? []) as RoleMatchRow[]) {
          items.push({
            label: row.prompt,
            answer: row.options[row.correctIndex],
          });
        }
        break;
      case 'criteria_evidence':
        for (const row of (a.rows ?? []) as CriteriaEvidenceRow[]) {
          items.push({
            label: row.prompt,
            answer: `${row.status} · Dấu vết ${row.evidenceId}`,
            detail: row.explanation,
          });
        }
        break;
      case 'order_and_short_text':
        (a.correctOrder ?? []).forEach((stepId, idx) => {
          const step = a.steps?.find((s) => s.id === stepId);
          items.push({
            label: `Bước ${idx + 1}`,
            answer: step?.label ?? stepId,
          });
        });
        break;
      case 'multi_select':
        for (const idx of a.correctIndices ?? []) {
          if (a.options?.[idx]) {
            items.push({
              label: `Lựa chọn ${idx + 1}`,
              answer: a.options[idx],
            });
          }
        }
        break;
      case 'short_text':
        break;
    }
  } else if (a.mechanic === 'fact_check_live_eval' && a.evalVariant === 'ab_matrix') {
    for (const c of (a.cases ?? []) as AbEvalCase[]) {
      const statusA = c.A.correct ? 'Đúng' : `Sai (${c.A.error})`;
      const statusB = c.B.correct ? 'Đúng' : `Sai (${c.B.error})`;
      const retrievedText = c.B.retrieved?.length
        ? `Nguồn B đã tra: ${c.B.retrieved.join(', ')}`
        : undefined;
      items.push({
        label: `Câu ${c.id}: ${c.question}`,
        answer: `A: ${statusA} · B: ${statusB}`,
        detail: [`Đáp án chuẩn: ${c.reference}`, retrievedText].filter(Boolean).join(' · '),
      });
    }
  } else if (a.mechanic === 'risk_matrix_3x3') {
    correctCells = (a.correctCells ?? [])
      .map((cell) => toRiskCoord(cell))
      .filter((cell): cell is string => Boolean(cell));
    if (correctCells.length > 0) {
      items.push({
        label: 'Ô mức rủi ro chuẩn',
        answer: correctCells.join(', '),
      });
    }
    if (a.legalRef) {
      items.push({
        label: 'Căn cứ pháp lý',
        answer: a.legalRef,
      });
    }
  } else if (a.mechanic === 'red_team_sandbox') {
    for (const sw of getSandboxSwitches(a)) {
      if (sw.safeOn !== undefined) {
        items.push({
          label: sw.label,
          answer: sw.safeOn ? 'Nên BẬT (ON)' : 'Bắt buộc TẮT (OFF)',
        });
      }
    }
  }

  return {
    code: a.requirementCode,
    explanation: a.explanation,
    items,
    acceptedElements: a.acceptedElements,
    correctCells,
    expectedTotals: a.expectedTotals,
    ownResult: ownAnswer ? evaluateOwnResult(a, ownAnswer) : undefined,
  };
}
