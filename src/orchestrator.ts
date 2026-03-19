import { buildPlanFromText } from "./planner";
import { cancel_order, send_email } from "./tools";
import { RunState } from "./types";

export async function runAgentFlow(textReq: string): Promise<RunState> {
  const zz: RunState = {
    ok: false,
    planner: {
      usedFallback: false,
    },
    steps: [],
    logs: [],
    results: {},
  };

  const planWrap = await buildPlanFromText(textReq);
  zz.steps = planWrap.plan.steps;
  zz.planner.raw = planWrap.raw;
  zz.planner.usedFallback = planWrap.usedFallback;

  for (const s of zz.steps) {
    if (s.tool === "cancel_order") {
      zz.logs.push(`running cancel_order for ${s.order_id}`);
      const one = await cancel_order(s.order_id);
      zz.results.cancel_order = one;

      if (!one.ok) {
        zz.logs.push("cancel_order failed, stop now");
        zz.ok = false;
        return zz;
      }
      continue;
    }

    if (s.tool === "send_email") {
      if (!zz.results.cancel_order?.ok) {
        zz.logs.push("skipping send_email, no successful cancellation");
        zz.ok = false;
        return zz;
      }

      zz.logs.push(`running send_email to ${s.email}`);
      const two = await send_email(s.email, s.message);
      zz.results.send_email = two;

      if (!two.ok) {
        zz.logs.push("send_email failed");
        zz.ok = false;
        return zz;
      }
    }
  }

  zz.ok = true;
  zz.logs.push("flow finished");
  return zz;
}
