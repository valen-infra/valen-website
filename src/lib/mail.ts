import nodemailer from "nodemailer";

export interface ContactFormData {
  name: string;
  email?: string;
  phone: string;
  serviceType?: string;
  goal?: string;
}

export async function sendContactEmail(data: ContactFormData) {
  const user = process.env.SMTP_USER?.trim() || "ankitsinghrajputengr@gmail.com";
  const pass = process.env.SMTP_PASS?.replace(/\s/g, "");
  if (!user || !pass) throw new Error("Gmail SMTP credentials are missing.");

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass },
  });
  const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char] ?? char);
  const safe = {
    name: escapeHtml(data.name || "N/A"),
    email: data.email ? escapeHtml(data.email) : "",
    phone: escapeHtml(data.phone),
    serviceType: escapeHtml(data.serviceType || "Website"),
    goal: escapeHtml(data.goal || "No additional details provided."),
  };
  const to = "ankitsinghrajputengr@gmail.com";
  const cc = process.env.CC_EMAIL;
  const subject = "🚀 New Project Inquiry (" + (data.serviceType || "Website/App") + ") from " + (data.name || "Client");
  const html = "<div style=\"font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#fff;background:#0b0c10;padding:24px\">" +
    "<h2 style=\"color:#66fcf1\">New Project Inquiry</h2>" +
    "<p><b>Name:</b> " + safe.name + "</p>" +
    (safe.email ? "<p><b>Email:</b> <a href=\"mailto:" + safe.email + "\">" + safe.email + "</a></p>" : "") +
    "<p><b>Phone:</b> " + safe.phone + "</p><p><b>Project type:</b> " + safe.serviceType + "</p>" +
    "<p><b>Goal / details:</b><br/>" + safe.goal + "</p><small>Sent from the Valen Info contact form.</small></div>";
  const text = [
    "New Project Inquiry", "Name: " + (data.name || "N/A"),
    data.email ? "Email: " + data.email : "", "Phone: " + data.phone,
    "Project type: " + (data.serviceType || "Website"),
    "Goal / details: " + (data.goal || "Not specified"),
  ].filter(Boolean).join("\n");

  return transporter.sendMail({
    from: "\"Valen Info\" <" + user + ">", to, ...(cc ? { cc } : {}),
    replyTo: data.email ? (data.name ? "\"" + data.name + "\" <" + data.email + ">" : data.email) : undefined,
    subject, text, html,
  });
}
