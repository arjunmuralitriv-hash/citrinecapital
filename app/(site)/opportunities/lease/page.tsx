import type { Metadata } from "next";
import { ListingsPage } from "@/components/site/listings-page";

export const metadata: Metadata = { title: "Lease a hotel or resort" };
export default function Lease() {
  return <ListingsPage mode="lease" />;
}
