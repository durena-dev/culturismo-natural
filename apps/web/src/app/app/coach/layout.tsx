import { RoleGuard } from "@/components/role-guard";

export default function CoachLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <RoleGuard role="COACH">{children}</RoleGuard>;
}
