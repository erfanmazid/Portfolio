"use server";

import { redirect } from "next/navigation";
import { authConfigured, signIn, signOut } from "@/auth";

export async function login() {
  if (!authConfigured()) redirect("/admin/login/");
  await signIn("github", { redirectTo: "/admin/" });
}

export async function logout() {
  if (!authConfigured()) redirect("/admin/login/");
  await signOut({ redirectTo: "/admin/login/" });
}
