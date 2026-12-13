import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AdminFrame } from "@/components/admin/admin-frame";
import { PageHeader } from "@/components/admin/page-header";
import { siteSettings } from "@/lib/admin-data";
import { requireStaff } from "@/lib/auth/guard";
import { can } from "@/lib/roles";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Settings", robots: { index: false, follow: false } };

export default function SettingsAdmin() {
  return <Suspense fallback={<div className="min-h-dvh bg-surface-page" aria-busy="true" />}><Settings /></Suspense>;
}

async function Settings() {
  const me = await requireStaff();
  if (!can(me.role, "settings.edit")) notFound();
  return (
    <AdminFrame name={me.name || me.email} role={me.role}>
      <PageHeader title="Settings" description="The contacts shown on the website, who is emailed about new enquiries, the NDA and how long access links last." />
      <div className="max-w-3xl"><SettingsForm initial={await siteSettings()} /></div>
    </AdminFrame>
  );
}
