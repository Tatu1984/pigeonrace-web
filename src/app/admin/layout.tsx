import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { AdminTopbar } from "@/components/admin-topbar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  
  if (!session || (session?.user?.role !== "ADMIN" && session?.user?.role !== "SUPERADMIN")) {
    redirect("/");
  }

  const cookieStore = await cookies();
  // Expanded unless the admin has collapsed it before (the nested event menu lives in the sidebar).
  const sidebarCookie = cookieStore.get("sidebar_state")?.value;
  const defaultOpen = sidebarCookie === undefined ? true : sidebarCookie === "true";

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar
        userRole={session.user.role as "BREEDER" | "ADMIN" | "SUPERADMIN"}
        userName={session.user.name}
        userEmail={session.user.email}
        userImage={session.user.image || undefined}
      />
      <SidebarInset className="h-svh overflow-hidden">
        <AdminTopbar />
        <main className="flex flex-1 flex-col gap-4 overflow-auto bg-muted/30 p-4 sm:p-6 [&>div:first-child]:p-0 [&>div:first-child]:sm:p-2">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
