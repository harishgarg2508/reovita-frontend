import type { Metadata } from "next";
import { LegalList, LegalPage, LegalSection } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Delete your account — Reovita",
  description: "How to request deletion of your Reovita account and data.",
};

export default function DeleteAccountPage() {
  return (
    <LegalPage title="Delete your Reovita account">
      <p>
        This page explains how to ask Reovita to permanently delete your account and the health data stored with it.
        It applies to the Reovita app for Android and iOS.
      </p>

      <LegalSection title="Delete in the app">
        <p>
          You can deactivate your account from your profile menu in the app. If you do not sign in again within 30 days,
          your account and its data are deleted automatically.
        </p>
      </LegalSection>

      <LegalSection title="Delete sooner">
        <LegalList
          items={[
            <>
              Send an email to <strong>info@jinnicore.com</strong> from the Google account you use to sign in to Reovita.
            </>,
            <>
              Use the subject line <strong>Delete my Reovita account</strong>.
            </>,
            <>
              We will confirm receipt by email. We verify the request by checking that it comes from the Google account
              linked to your Reovita account.
            </>,
          ]}
        />
      </LegalSection>

      <LegalSection title="What is deleted">
        <p>When your request is verified, we permanently delete:</p>
        <LegalList
          items={[
            "Your profile and health information, including lab reports, uploaded files, medications, conditions and lifestyle answers.",
            "Your interpretations, health scores, briefings, food and meal logs, and social posts and comments you created.",
            "Your sign-in link to Reovita and your push notification token.",
          ]}
        />
        <p>
          We complete the deletion within 30 days of verifying your request.
        </p>
      </LegalSection>

      <LegalSection title="What we keep">
        <p>
          We keep only a short record that a deletion was made, so we can show it was completed. This record contains
          no health information and no name.
        </p>
      </LegalSection>

      <LegalSection title="Deactivating your account">
        <p>
          In the app, you can deactivate your account from your profile menu. Deactivating stops access to your
          account. Your data is kept for 30 days, and you can restore access during that time by signing in again.
        </p>
        <p>
          If you do not sign in again within 30 days of deactivating, your account and the data described above are
          permanently deleted automatically. To have your data deleted sooner, use the request above.
        </p>
      </LegalSection>

      <LegalSection title="Questions">
        <p>
          For any question about deletion, email <strong>info@jinnicore.com</strong>. Our privacy policy is at{" "}
          <a className="underline" href="/privacy">
            /privacy
          </a>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}
