/**
 * app/(dashboard)/dashboard/page.tsx
 *
 * Landing page after login.
 * If the user has projects, redirect to the first one.
 * Otherwise render an empty state prompting them to create their first project.
 */

import { redirect } from "next/navigation";
import { getUser, createClient } from "@/lib/supabase/server";
import type { Metadata } from "next";
import DashboardEmptyState from "../../components/projects/DashboardEmptyState";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  const supabase = await createClient();
  const { data: projects } = await supabase
    .from("projects")
    .select("id")
    .order("created_at", { ascending: false })
    .limit(1)
    .returns<Array<{ id: string }>>();

  // If the user has at least one project, go straight to it
  if (projects && projects.length > 0) {
    redirect(`/projects/${projects[0].id}`);
  }

  // No projects yet — show the empty state
  return <DashboardEmptyState />;
}
