import { Suspense } from "react";
import { redirect } from "next/navigation";

import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { getCurrentUser } from "@/lib/auth";

async function StudentAuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "STUDENT") {
    redirect("/unauthorized");
  }

  return <DashboardLayout>{children}</DashboardLayout>;
}

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div>Loading student dashboard...</div>}>
      <StudentAuthLayout>{children}</StudentAuthLayout>
    </Suspense>
  );
}