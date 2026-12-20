import type { Metadata } from "next";
import { AudienceLanding } from "@/components/AudienceLanding";
import { AUDIENCES } from "@/config/audiences";

const a = AUDIENCES.diplomats;

export const metadata: Metadata = { title: a.metaTitle, description: a.metaDescription };
export const dynamic = "force-dynamic";

export default function Page() {
  return <AudienceLanding a={a} />;
}
