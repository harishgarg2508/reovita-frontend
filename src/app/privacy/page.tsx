import type { Metadata } from "next";
import { PrivacyPolicy } from "@/components/legal/privacy-policy";

export const metadata: Metadata = {
  title: "Privacy Policy — Reovita",
  description: "How Reovita collects, uses, stores and protects your information.",
};

export default function PrivacyPage() {
  return <PrivacyPolicy />;
}
