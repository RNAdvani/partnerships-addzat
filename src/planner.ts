import { z } from "zod";
import { PlanData } from "./types";

const oneStep = z.discriminatedUnion("tool", [
  z.object({
    tool: z.literal("cancel_order"),
    order_id: z.string().min(1),
  }),
  z.object({
    tool: z.literal("send_email"),
    email: z.string().email(),
    message: z.string().min(1),
  }),
]);

const parsedPlan = z.object({
  steps: z.array(oneStep).min(1),
});

export async function buildPlanFromText(rawText: string): Promise<{ plan: PlanData; raw?: string; usedFallback: boolean }> {
  const x = process.env.GEMINI_API_KEY;
  if (!x) {
    return {
      plan: localFallback(rawText),
      usedFallback: true,
    };
  }

  try {
    const model = process.env.GEMINI_MODEL || "gemini-3-flash-preview";
    const payload = {
      contents: [
        {
          role: "user",
          parts: [
            {
              text:
                "Convert the request into JSON only. Use this exact schema: {\"steps\":[{\"tool\":\"cancel_order\",\"order_id\":\"...\"},{\"tool\":\"send_email\",\"email\":\"...\",\"message\":\"...\"}]}. " +
                "Do not include markdown. Request: " +
                rawText,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: "application/json",
      },
    };

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    const resp = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": x,
      },
      body: JSON.stringify(payload),
    });

    if (!resp.ok) {
      throw new Error(`gemini error ${resp.status}`);
    }

    const j = (await resp.json()) as any;
    const raw = j?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw || typeof raw !== "string") {
      throw new Error("no text from gemini");
    }

    const data = JSON.parse(raw);
    const checked = parsedPlan.parse(data);
    return {
      plan: checked,
      raw,
      usedFallback: false,
    };
  } catch {
    return {
      plan: localFallback(rawText),
      usedFallback: true,
    };
  }
}

function localFallback(rawText: string): PlanData {
  const orderId = pullOrder(rawText) || "unknown";
  const email = pullEmail(rawText);

  const steps: PlanData["steps"] = [{ tool: "cancel_order", order_id: orderId }];
  if (email) {
    steps.push({
      tool: "send_email",
      email,
      message: `Your order ${orderId} is cancelled.`,
    });
  }

  return { steps };
}

function pullOrder(rawText: string): string | null {
  const m = rawText.match(/#?(\d{3,})/);
  return m?.[1] ?? null;
}

function pullEmail(rawText: string): string | null {
  const m = rawText.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi);
  return m?.[0] ?? null;
}
