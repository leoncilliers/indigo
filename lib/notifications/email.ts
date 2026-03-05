import nodemailer from "nodemailer";

import type { NotificationEvent } from "@/lib/types";

function getTransport() {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !port || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export async function sendNotificationEmail(event: NotificationEvent): Promise<void> {
  const transport = getTransport();
  if (!transport) {
    return;
  }

  const subject = `[TQ ${event.eventType}] Update for ${event.tqId}`;
  const body = `Technical Query event: ${event.eventType}\nTQ: ${event.tqId}\n`;

  await transport.sendMail({
    from: process.env.SMTP_FROM ?? "tq-app@example.com",
    to: event.recipientEmail,
    subject,
    text: body,
  });
}
