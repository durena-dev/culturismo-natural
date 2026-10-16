import { RoleGuard } from "@/components/role-guard";

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <RoleGuard role="ADMIN">{children}</RoleGuard>;
}
