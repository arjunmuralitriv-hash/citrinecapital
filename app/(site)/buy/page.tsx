import type { Metadata } from "next";
import { ListingsPage } from "@/components/site/listings-page";

export const metadata: Metadata = { title: "Buy a hotel or resort" };
export default function Buy() {
  return <ListingsPage mode="buy" />;
}
