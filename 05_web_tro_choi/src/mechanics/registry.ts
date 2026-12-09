import { checkpointGateModule } from './checkpointGate';
import { councilPolicyModule } from './councilPolicy';
import { factCheckEvalModule } from './factCheckEval';
import { quickDigitalCardModule } from './quickDigitalCard';
import { redTeamSandboxModule } from './redTeamSandbox';
import { riskMatrixModule } from './riskMatrix';
import type { MechanicRegistry } from './shared';
import { speedQuizModule } from './speedQuiz';

export const mechanicRegistry: MechanicRegistry = {
  speed_quiz: speedQuizModule,
  checkpoint_gate: checkpointGateModule,
  fact_check_live_eval: factCheckEvalModule,
  risk_matrix_3x3: riskMatrixModule,
  council_vote: councilPolicyModule,
  policy_wall: councilPolicyModule,
  red_team_sandbox: redTeamSandboxModule,
  quick_digital_card: quickDigitalCardModule,
};
