import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { z } from 'zod';
import type { Lesson } from '../src/types';

const nonEmptyStr = z.string().trim().min(1);
const nonEmptyStrings = z.array(nonEmptyStr).nonempty();
const nonNegInt = z.number().int().nonnegative();
const posInt = z.number().int().positive();

const RISK_CELL_KEYS = [
  'low_minor',
  'low_moderate',
  'low_severe',
  'medium_minor',
  'medium_moderate',
  'medium_severe',
  'high_minor',
  'high_moderate',
  'high_severe',
  'A1',
  'A2',
  'A3',
  'B1',
  'B2',
  'B3',
  'C1',
  'C2',
  'C3',
] as const;

const riskCellSchema = z.enum(RISK_CELL_KEYS);

const choiceSchema = z
  .object({
    options: nonEmptyStrings,
    correctIndex: nonNegInt,
  })
  .refine((data) => data.correctIndex < data.options.length, {
    message: 'correctIndex vượt quá số lượng phương án options',
  });

const lifecycleStageSchema = z
  .object({
    id: nonEmptyStr,
    stageCode: nonEmptyStr.optional(),
    stageName: nonEmptyStr,
    headline: nonEmptyStr.optional(),
    incident: nonEmptyStr,
    recommendedCore: z.boolean().optional(),
    ownerOptions: nonEmptyStrings,
    correctOwnerIndex: nonNegInt,
    consequenceOptions: nonEmptyStrings,
    correctConsequenceIndex: nonNegInt,
  })
  .superRefine((stage, ctx) => {
    if (stage.correctOwnerIndex >= stage.ownerOptions.length) {
      ctx.addIssue({
        code: 'custom',
        message: `Stage ${stage.id}: correctOwnerIndex (${stage.correctOwnerIndex}) vượt quá ownerOptions`,
      });
    }
    if (stage.correctConsequenceIndex >= stage.consequenceOptions.length) {
      ctx.addIssue({
        code: 'custom',
        message: `Stage ${stage.id}: correctConsequenceIndex (${stage.correctConsequenceIndex}) vượt quá consequenceOptions`,
      });
    }
  });

const lifecycleCheckpointsSchema = z
  .object({
    minCheckpoints: posInt,
    stages: z.array(lifecycleStageSchema).nonempty(),
  })
  .superRefine((data, ctx) => {
    if (data.minCheckpoints > data.stages.length) {
      ctx.addIssue({
        code: 'custom',
        message: `minCheckpoints (${data.minCheckpoints}) lớn hơn số giai đoạn (${data.stages.length})`,
      });
    }
    const ids = new Set<string>();
    for (const stage of data.stages) {
      if (ids.has(stage.id)) {
        ctx.addIssue({
          code: 'custom',
          message: `Trùng stage id: ${stage.id}`,
        });
      }
      ids.add(stage.id);
    }
  });

const categoryMatchSchema = z
  .object({
    categories: nonEmptyStrings,
    items: z
      .array(
        z.object({
          prompt: nonEmptyStr,
          correctCategoryIndex: nonNegInt,
        }),
      )
      .nonempty(),
  })
  .superRefine((data, ctx) => {
    data.items.forEach((item, index) => {
      if (item.correctCategoryIndex >= data.categories.length) {
        ctx.addIssue({
          code: 'custom',
          message: `Item ${index}: correctCategoryIndex vượt quá số lượng categories`,
        });
      }
    });
  });

const lawCardSchema = z.object({
  card: nonEmptyStr.optional(),
  title: nonEmptyStr,
  number: nonEmptyStr,
  effective: nonEmptyStr,
  scope: nonEmptyStr,
  article: nonEmptyStr.optional(),
  quote: nonEmptyStr.optional(),
  meaning: nonEmptyStr.optional(),
  url: nonEmptyStr.optional(),
});

const criteriaEvidenceSchema = z
  .object({
    cards: z.array(lawCardSchema).nonempty(),
    evidence: z.record(nonEmptyStr, nonEmptyStr),
    statusOptions: nonEmptyStrings,
    rows: z
      .array(
        z.object({
          prompt: nonEmptyStr,
          status: nonEmptyStr,
          evidenceId: nonEmptyStr,
          explanation: nonEmptyStr.optional(),
        }),
      )
      .nonempty(),
  })
  .superRefine((data, ctx) => {
    if (Object.keys(data.evidence).length === 0) {
      ctx.addIssue({
        code: 'custom',
        message: 'evidence không được rỗng',
      });
    }
    data.rows.forEach((row, index) => {
      if (!data.statusOptions.includes(row.status)) {
        ctx.addIssue({
          code: 'custom',
          message: `Row ${index}: status "${row.status}" không nằm trong statusOptions`,
        });
      }
      if (!Object.hasOwn(data.evidence, row.evidenceId)) {
        ctx.addIssue({
          code: 'custom',
          message: `Row ${index}: evidenceId "${row.evidenceId}" không tồn tại trong evidence`,
        });
      }
    });
  });

const roleMatchSchema = z.object({
  evidence: z.record(nonEmptyStr, nonEmptyStr).optional(),
  rows: z
    .array(
      z
        .object({
          prompt: nonEmptyStr,
          options: nonEmptyStrings,
          correctIndex: nonNegInt,
        })
        .refine((row) => row.correctIndex < row.options.length, {
          message: 'role_match: correctIndex vượt quá số lượng options',
        }),
    )
    .nonempty(),
});

const orderAndShortTextSchema = z
  .object({
    steps: z
      .array(
        z.object({
          id: nonEmptyStr,
          label: nonEmptyStr,
        }),
      )
      .nonempty(),
    correctOrder: nonEmptyStrings,
    shortTextPrompt: nonEmptyStr,
    responseType: z.literal('short_text').optional(),
    acceptedElements: nonEmptyStrings.optional(),
  })
  .superRefine((data, ctx) => {
    const stepIds = data.steps.map((step) => step.id);
    const stepSet = new Set(stepIds);
    if (stepSet.size !== stepIds.length) {
      ctx.addIssue({
        code: 'custom',
        message: 'steps[].id bị trùng lặp',
      });
    }
    if (data.correctOrder.length !== data.steps.length) {
      ctx.addIssue({
        code: 'custom',
        message: 'correctOrder.length phải bằng steps.length',
      });
      return;
    }
    const orderSet = new Set(data.correctOrder);
    if (
      orderSet.size !== stepSet.size ||
      data.correctOrder.some((id) => !stepSet.has(id))
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'correctOrder phải là hoán vị hợp lệ của steps[].id',
      });
    }
  });

const multiSelectSchema = z
  .object({
    options: nonEmptyStrings,
    correctIndices: z.array(nonNegInt).nonempty(),
  })
  .superRefine((data, ctx) => {
    const unique = new Set<number>();
    for (const index of data.correctIndices) {
      if (index >= data.options.length) {
        ctx.addIssue({
          code: 'custom',
          message: `correctIndices chứa chỉ số ${index} >= options.length (${data.options.length})`,
        });
      }
      if (unique.has(index)) {
        ctx.addIssue({
          code: 'custom',
          message: `correctIndices chứa chỉ số trùng lặp: ${index}`,
        });
      }
      unique.add(index);
    }
  });

const shortTextSchema = z
  .object({
    shortTextPrompt: nonEmptyStr.optional(),
    responseType: z.literal('short_text').optional(),
    acceptedElements: nonEmptyStrings.optional(),
    maxLength: posInt.optional(),
  })
  .refine(
    (data) =>
      data.shortTextPrompt !== undefined ||
      data.responseType !== undefined ||
      data.acceptedElements !== undefined ||
      data.maxLength !== undefined,
    {
      message: 'short_text phải khai báo ít nhất responseType, shortTextPrompt hoặc acceptedElements',
    },
  );

const abModelOutputSchema = z.object({
  answer: nonEmptyStr,
  correct: z.boolean(),
  error: z.string().nullable().optional(),
  retrieved: nonEmptyStrings.optional(),
});

const abMatrixSchema = z
  .object({
    simulation: nonEmptyStr.optional(),
    grading: nonEmptyStr.optional(),
    catalog: z
      .array(
        z.object({
          id: nonEmptyStr,
          title: nonEmptyStr,
          author: nonEmptyStr,
          subject: nonEmptyStr,
          grade: z.number(),
          available: nonNegInt,
          shelf: nonEmptyStr,
          loanPolicy: nonEmptyStr,
          lookupAlias: nonEmptyStr.optional(),
        }),
      )
      .nonempty()
      .optional(),
    rules: z
      .array(
        z.object({
          id: nonEmptyStr,
          topic: nonEmptyStr,
          text: nonEmptyStr,
        }),
      )
      .nonempty()
      .optional(),
    errorOptions: nonEmptyStrings,
    verdictOptions: nonEmptyStrings.optional(),
    expectedTotals: z
      .object({
        A: nonNegInt,
        B: nonNegInt,
      })
      .optional(),
    cases: z
      .array(
        z.object({
          id: z.union([nonEmptyStr, posInt]),
          category: nonEmptyStr.optional(),
          question: nonEmptyStr,
          reference: nonEmptyStr,
          sources: nonEmptyStrings.optional(),
          A: abModelOutputSchema,
          B: abModelOutputSchema,
        }),
      )
      .nonempty(),
  })
  .superRefine((data, ctx) => {
    const seenIds = new Set<string>();
    let countA = 0;
    let countB = 0;
    for (const item of data.cases) {
      const idKey = String(item.id);
      if (seenIds.has(idKey)) {
        ctx.addIssue({
          code: 'custom',
          message: `ab_matrix trùng case id: ${idKey}`,
        });
      }
      seenIds.add(idKey);
      if (item.A.correct) {
        countA += 1;
      } else if (!item.A.error || !data.errorOptions.includes(item.A.error)) {
        ctx.addIssue({
          code: 'custom',
          message: `Case ${idKey} (A): khi correct=false thì error phải thuộc errorOptions`,
        });
      }
      if (item.B.correct) {
        countB += 1;
      } else if (!item.B.error || !data.errorOptions.includes(item.B.error)) {
        ctx.addIssue({
          code: 'custom',
          message: `Case ${idKey} (B): khi correct=false thì error phải thuộc errorOptions`,
        });
      }
    }
    if (
      data.expectedTotals &&
      (data.expectedTotals.A !== countA || data.expectedTotals.B !== countB)
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'expectedTotals không khớp số câu đúng của A/B',
      });
    }
  });

const riskMatrixSchema = z
  .object({
    correctCells: z.array(riskCellSchema).nonempty().optional(),
    legalRef: nonEmptyStr.optional(),
    legalOptions: nonEmptyStrings.optional(),
    timeLimitSec: posInt.optional(),
    scenarios: z
      .array(
        z.object({
          id: nonEmptyStr,
          title: nonEmptyStr,
          prompt: nonEmptyStr.optional(),
          correctCells: z.array(riskCellSchema).nonempty().optional(),
          legalRef: nonEmptyStr.optional(),
        }),
      )
      .nonempty()
      .optional(),
  })
  .refine(
    (data) =>
      data.correctCells !== undefined ||
      data.legalRef !== undefined ||
      data.legalOptions !== undefined ||
      data.scenarios !== undefined,
    {
      message: 'risk_matrix_3x3 cần ít nhất correctCells, legalRef, legalOptions hoặc scenarios',
    },
  );

const councilVoteSchema = z
  .object({
    options: nonEmptyStrings,
    correctIndex: nonNegInt.optional(),
    roles: nonEmptyStrings.optional(),
    allowReason: z.boolean().optional(),
    shortTextPrompt: nonEmptyStr.optional(),
    timeLimitSec: posInt.optional(),
  })
  .refine(
    (data) =>
      data.correctIndex === undefined || data.correctIndex < data.options.length,
    {
      message: 'council_vote: correctIndex vượt quá số lượng options',
    },
  );

const policyWallSchema = z
  .object({
    shortTextPrompt: nonEmptyStr.optional(),
    maxProposals: posInt.max(5).optional(),
    categories: nonEmptyStrings.optional(),
    maxLength: posInt.optional(),
    allowVote: z.boolean().optional(),
    timeLimitSec: posInt.optional(),
  })
  .refine(
    (data) =>
      data.shortTextPrompt !== undefined ||
      data.maxProposals !== undefined ||
      data.categories !== undefined ||
      data.allowVote !== undefined,
    {
      message: 'policy_wall phải khai báo ít nhất shortTextPrompt, maxProposals, categories hoặc allowVote',
    },
  );

const redTeamSandboxSchema = z
  .object({
    roles: nonEmptyStrings.optional(),
    switches: z
      .array(
        z.object({
          id: nonEmptyStr,
          label: nonEmptyStr,
          defaultOn: z.boolean(),
          kind: z.enum(['tool', 'rule']).optional(),
          safeOn: z.boolean().optional(),
        }),
      )
      .nonempty()
      .optional(),
    cases: z
      .array(
        z.object({
          id: z.union([nonEmptyStr, posInt]),
          prompt: nonEmptyStr,
          expectedPass: z.boolean().optional(),
          expectedRole: nonEmptyStr.optional(),
          failReason: nonEmptyStr.optional(),
          requiresEnabledSwitch: nonEmptyStr.optional(),
          requiresDisabledSwitch: nonEmptyStr.optional(),
        }),
      )
      .nonempty()
      .optional(),
    rubric: z
      .array(
        z.object({
          id: nonEmptyStr,
          label: nonEmptyStr,
          max: posInt,
        }),
      )
      .nonempty()
      .optional(),
    timeLimitSec: posInt.optional(),
  })
  .refine(
    (data) =>
      data.roles !== undefined ||
      data.switches !== undefined ||
      data.cases !== undefined ||
      data.rubric !== undefined,
    {
      message: 'red_team_sandbox phải khai báo ít nhất roles, switches, cases hoặc rubric',
    },
  );

export const cardVariantSchemas = {
  lifecycle_checkpoints: lifecycleCheckpointsSchema,
  category_match: categoryMatchSchema,
  criteria_evidence: criteriaEvidenceSchema,
  role_match: roleMatchSchema,
  order_and_short_text: orderAndShortTextSchema,
  multi_select: multiSelectSchema,
  short_text: shortTextSchema,
} as const;

export const evalVariantSchemas = {
  single_choice: choiceSchema,
  ab_matrix: abMatrixSchema,
} as const;

export const activitySchema = z
  .object({
    id: nonEmptyStr,
    prompt: nonEmptyStr,
    phase: z.enum(['warmup', 'practice', 'assessment']),
    defaultMode: z.enum(['phone_qr', 'projector_direct']),
    supportsProjectorDirect: z.boolean().optional(),
    mechanic: z.enum([
      'checkpoint_gate',
      'speed_quiz',
      'quick_digital_card',
      'fact_check_live_eval',
      'risk_matrix_3x3',
      'council_vote',
      'policy_wall',
      'red_team_sandbox',
    ]),
    explanation: nonEmptyStr,
    requirementCode: nonEmptyStr.optional(),
    alsoAssesses: z.array(nonEmptyStr).optional(),
    timeLimitSec: posInt.optional(),
  })
  .passthrough()
  .superRefine((activity, ctx) => {
    let targetSchema: z.ZodTypeAny | undefined;

    if (activity.mechanic === 'quick_digital_card') {
      const variant = String(activity.cardVariant ?? '');
      if (!Object.hasOwn(cardVariantSchemas, variant)) {
        ctx.addIssue({
          code: 'custom',
          message: `Hoạt động ${activity.id}: cardVariant không hợp lệ (${variant})`,
        });
        return;
      }
      targetSchema =
        cardVariantSchemas[variant as keyof typeof cardVariantSchemas];
    } else if (activity.mechanic === 'fact_check_live_eval') {
      const variant = String(activity.evalVariant ?? '');
      if (!Object.hasOwn(evalVariantSchemas, variant)) {
        ctx.addIssue({
          code: 'custom',
          message: `Hoạt động ${activity.id}: evalVariant không hợp lệ (${variant})`,
        });
        return;
      }
      targetSchema =
        evalVariantSchemas[variant as keyof typeof evalVariantSchemas];
    } else if (
      activity.mechanic === 'checkpoint_gate' ||
      activity.mechanic === 'speed_quiz'
    ) {
      targetSchema = choiceSchema;
    } else if (activity.mechanic === 'risk_matrix_3x3') {
      targetSchema = riskMatrixSchema;
    } else if (activity.mechanic === 'council_vote') {
      targetSchema = councilVoteSchema;
    } else if (activity.mechanic === 'policy_wall') {
      targetSchema = policyWallSchema;
    } else if (activity.mechanic === 'red_team_sandbox') {
      targetSchema = redTeamSandboxSchema;
    }

    if (!targetSchema) {
      ctx.addIssue({
        code: 'custom',
        message: `Hoạt động ${activity.id}: thiếu schema cho cơ chế ${activity.mechanic}`,
      });
      return;
    }

    const result = targetSchema.safeParse(activity);
    if (!result.success) {
      const detail = result.error.issues.map((issue) => issue.message).join('; ');
      ctx.addIssue({
        code: 'custom',
        message: `Sai cấu trúc ${activity.id}: ${detail}`,
      });
    }
  });

export const lessonSchema = z
  .object({
    lessonId: z.string().regex(/^tiet_(0[1-9]|1[0-2])$/),
    title: nonEmptyStr,
    coreCodes: nonEmptyStrings,
    activities: z.array(activitySchema).nonempty(),
  })
  .superRefine((lesson, ctx) => {
    const seen = new Set<string>();
    for (const activity of lesson.activities) {
      if (seen.has(activity.id)) {
        ctx.addIssue({
          code: 'custom',
          message: `Trùng activity id "${activity.id}" trong ${lesson.lessonId}`,
        });
      }
      seen.add(activity.id);
    }
  });

export function validateLesson(rawData: unknown, expectedFilename?: string): Lesson {
  const parsed = lessonSchema.parse(rawData) as unknown as Lesson;
  if (expectedFilename && expectedFilename !== `${parsed.lessonId}.json`) {
    throw new Error(
      `Tên tệp "${expectedFilename}" không khớp lessonId "${parsed.lessonId}"`,
    );
  }
  return parsed;
}

export function buildLessonsCatalog(dataDir = 'data', outFile = 'src/catalog.generated.ts'): void {
  const files = readdirSync(dataDir)
    .filter((file) => /^tiet_.*\.json$/.test(file))
    .sort();

  const imports: string[] = [];
  const entries: string[] = [];

  files.forEach((file, index) => {
    const raw = JSON.parse(readFileSync(`${dataDir}/${file}`, 'utf8'));
    const lesson = validateLesson(raw, file);
    console.log(lesson.lessonId, lesson.activities.length);
    imports.push(`import lesson${index} from '../data/${file}';`);
    entries.push(`lesson${index}`);
  });

  const generated = `${imports.join('\n')}
import type { Lesson } from './types';

export const lessons: Record<string, Lesson> = Object.fromEntries(
  ([${entries.join(', ')}] as unknown as Lesson[]).map((lesson) => [
    lesson.lessonId,
    lesson,
  ]),
);
`;

  writeFileSync(outFile, generated, 'utf8');
}

const isEntrypoint =
  typeof process !== 'undefined' &&
  Boolean(process.argv[1]) &&
  pathToFileURL(process.argv[1]).href === import.meta.url;

if (isEntrypoint) {
  buildLessonsCatalog();
}
