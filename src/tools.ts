import { ToolResult } from "./types";

export async function cancel_order(order_id: string): Promise<ToolResult> {
  await wait(300);

  const badLuck = Math.random() < 0.2;
  if (badLuck) {
    return {
      ok: false,
      error: `cancel failed for order ${order_id}`,
    };
  }

  return {
    ok: true,
    data: {
      order_id,
      status: "cancelled",
    },
  };
}

export async function send_email(email: string, message: string): Promise<ToolResult> {
  await wait(1000);

  return {
    ok: true,
    data: {
      email,
      message,
      status: "sent",
    },
  };
}

function wait(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
