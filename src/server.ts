import "dotenv/config";
import express from "express";
import { z } from "zod";
import { runAgentFlow } from "./orchestrator";

const app = express();
app.use(express.json());

const bodyOk = z.object({
  request: z.string().min(1, "request is required"),
});

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/agent/order", async (req, res) => {
  const parsed = bodyOk.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      ok: false,
      error: "bad input",
      details: parsed.error.flatten(),
    });
  }

  try {
    const out = await runAgentFlow(parsed.data.request);

    if (!out.ok) {
      return res.status(422).json({
        ok: false,
        message: "order workflow failed",
        state: out,
      });
    }

    return res.json({
      ok: true,
      message: "order workflow done",
      state: out,
    });
  } catch (e: any) {
    return res.status(500).json({
      ok: false,
      error: "internal error",
      why: e?.message ?? "unknown",
    });
  }
});

const p = Number(process.env.PORT || 3000);
app.listen(p, () => {
  console.log(`mini agent listening on ${p}`);
});
