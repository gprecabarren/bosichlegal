"use server";

import { redirect } from "next/navigation";
import { createSession, verifyPassword } from "@/lib/auth";

export async function loginAction(_: unknown, formData: FormData) {
  const username = String(formData.get("username") || "").trim();
  const password = String(formData.get("password") || "");

  if (username.length > 254 || password.length > 1024 || username !== process.env.ADMIN_USERNAME || !(await verifyPassword(password))) {
    return { ok: false, message: "Usuario o clave incorrectos." };
  }

  await createSession(username);
  redirect("/admin");
}
