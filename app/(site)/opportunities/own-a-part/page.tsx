import type { Metadata } from "next";
import { ListingsPage } from "@/components/site/listings-page";

export const metadata: Metadata = { title: "Own part of a hotel or resort" };
export default function OwnAPart() {
  return <ListingsPage mode="share" />;
}
