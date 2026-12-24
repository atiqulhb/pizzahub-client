import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default function VendorDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell allowedRole="vendor">{children}</DashboardShell>;
}
