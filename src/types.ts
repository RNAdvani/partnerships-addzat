export type StepKind = "cancel_order" | "send_email";

export type PlanStep =
  | { tool: "cancel_order"; order_id: string }
  | { tool: "send_email"; email: string; message: string };

export interface PlanData {
  steps: PlanStep[];
}

export interface ToolResult {
  ok: boolean;
  data?: unknown;
  error?: string;
}

export interface RunState {
  ok: boolean;
  planner: {
    raw?: string;
    usedFallback: boolean;
  };
  steps: PlanStep[];
  logs: string[];
  results: {
    cancel_order?: ToolResult;
    send_email?: ToolResult;
  };
}
