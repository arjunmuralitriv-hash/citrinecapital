import type { Metadata } from "next";
import { AdminSample } from "./admin-sample";

export const metadata: Metadata = { title: "Design system: admin", robots: { index: false, follow: false } };

export default function AdminDesignPage() {
  return <AdminSample />;
}
