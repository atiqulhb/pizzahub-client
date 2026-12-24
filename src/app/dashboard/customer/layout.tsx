import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell allowedRole="customer">{children}</DashboardShell>;
}
