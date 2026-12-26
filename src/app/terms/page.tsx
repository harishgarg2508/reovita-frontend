import type { Metadata } from "next";
import { TermsOfService } from "@/components/legal/terms-of-service";

export const metadata: Metadata = {
  title: "Terms and Conditions — Reovita",
  description: "The terms that apply when you use Reovita.",
};

export default function TermsPage() {
  return <TermsOfService />;
}
