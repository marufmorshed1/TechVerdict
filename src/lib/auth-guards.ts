import { auth } from "@/auth";
import { UserRole } from "@/generated/prisma";
import { redirect } from "next/navigation";

export async function requireUser() {
  const session = await auth();
  if (!session?.user) redirect("/");
  return session.user;
}

export async function requireRole(role: UserRole) {
  const user = await requireUser();
  if (user.role !== role && user.role !== "ADMIN") redirect("/");
  return user;
}
