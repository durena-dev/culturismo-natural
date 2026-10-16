import { RoleGuard } from "@/components/role-guard";

export default function NutritionistLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <RoleGuard role="NUTRITIONIST">{children}</RoleGuard>;
}
