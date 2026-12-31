import { Field, LegalList, LegalPage, LegalSection, LegalSubheading } from "./legal-page";

export function PrivacyPolicy() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        <strong>App:</strong> Reovita (Android and iPhone app)
        <br />
        <strong>Operator:</strong> Jinnicore Infotech
        <br />
        <strong>Contact:</strong> info@jinnicore.com
        <br />
        <strong>Last updated:</strong> 31 December 2026
      </p>

      <LegalSection title="1. What Reovita is">
        <p>
          Reovita helps you keep track of your health information: your profile, lifestyle, medical history, lab reports,
          health score, daily steps and journeys with friends, and food and fridge scans. Reovita is an information tool.
          It does not diagnose, treat or prescribe, and it does not replace advice from your doctor.
        </p>
      </LegalSection>

      <LegalSection title="2. Information we collect">
        <LegalSubheading>Account</LegalSubheading>
        <LegalList
          items={[
            "Your Google or Apple sign-in identity, used to log you in.",
            "A display name and profile picture, taken from your Google account. With Apple, we receive your name and email address only as you choose to share them; Apple lets you hide your email address, and does not give us a picture. Your name and picture show in your greeting and, when you join a group, to the people in that group.",
          ]}
        />
        <LegalSubheading>Health information you enter</LegalSubheading>
        <LegalList
          items={[
            "Basic details: birth year, sex, height, weight.",
            "Medical history: conditions, family history, and medicines.",
            "Lifestyle: smoking, alcohol, exercise, sleep, stress, diet, occupation and activity level.",
            "Body measurements: blood pressure, weight, and water intake.",
          ]}
        />
        <LegalSubheading>Lab reports and scans you choose</LegalSubheading>
        <LegalList
          items={[
            "The file you upload (PDF or photo of a lab report) and the results read from it: test names, values, units, reference ranges and dates.",
            "Photos you take of meals or fridge contents, and the food information read from them. Each meal photo is sent once to the AI service, with your consent, and the photo is kept with the result so you can see it.",
          ]}
        />
        <LegalSubheading>Steps and journeys (Move)</LegalSubheading>
        <LegalList
          items={[
            "Step counts from your phone's step counter. Reovita uses only the number of steps, not your location, for steps.",
            "Journey progress is counted from your steps. Journeys follow fixed routes on a map. Reovita does not track your location for journeys.",
            "Friend requests, group membership, and challenge check-ins, which show your display name, avatar and step counts to the people in the same group.",
          ]}
        />
        <LegalSubheading>Reports and blocks</LegalSubheading>
        <LegalList
          items={[
            "When you report a person, pod or journey: who sent the report, who or what it is about, the name shown at the time, the reason you choose, anything you write, and the status of the report.",
            "The people you block.",
          ]}
        />
        <LegalSubheading>Device and technical data</LegalSubheading>
        <LegalList
          items={[
            "The details needed to send you alerts on your phone, and the notification settings you choose.",
            "Technical records of app activity, used to keep the service running and secure. These records never contain your health values.",
          ]}
        />
        <LegalSubheading>Permissions the app asks for</LegalSubheading>
        <LegalList
          items={[
            "Camera: to photograph lab reports, meals and fridge contents, and to read QR codes (for example, to connect a family member's code). QR scans are not saved.",
            "Step counter: to count steps.",
            "Notifications: to send alerts.",
            "Photos and files: to choose a report to upload.",
          ]}
        />
        <p>
          Reovita does not use any third-party analytics tools that could collect your health information. Your health data is
          never shared with advertisers.
        </p>
      </LegalSection>

      <LegalSection title="3. How we use it">
        <LegalList
          items={[
            "To show your profile, reports, health score, trends, reminders and daily steps.",
            "To read uploaded lab reports and explain the results in plain language.",
            "To calculate your health score from your answers and results.",
            "To run groups, challenges and friend features you choose to join.",
            "To send alerts you have allowed.",
            "To review reports, act on offensive names and abuse, and hide what you report or block.",
            "To keep your account secure, prevent misuse and fix problems.",
          ]}
        />
        <p>We do not sell your data. We do not use your health data for advertising.</p>
      </LegalSection>

      <LegalSection title="4. Consent">
        <p>
          Reovita asks for your consent before it stores health data, and before it sends your data to an AI service for
          reading reports or writing explanations. You can see and change your consents in the app under
          Permissions and Privacy. If you withdraw consent for AI processing, the features that depend on it stop working.
        </p>
      </LegalSection>

      <LegalSection title="5. Who we share it with">
        <p>We share data only with service providers needed to run Reovita:</p>
        <LegalList
          items={[
            <>
              <strong>Google:</strong> sign-in and notifications.
            </>,
            <>
              <strong>Apple:</strong> sign-in, if you use Sign in with Apple, and notifications on iPhone.
            </>,
            <>
              <strong>AI service provider</strong> (only with your consent): reads reports and writes explanations, using Google Gemini.
            </>,
            <>
              <strong>Cloudflare:</strong> stores the files you upload.
            </>,
            <>
              <strong>Hosting providers:</strong> store your account and health records.
            </>,
          ]}
        />
        <p>
          Other people see only what you share in groups and friend features: your display name, avatar and step counts. They
          never see your health records. Our team can see the reports you send. We never tell the person you report who reported
          them.
        </p>
        <p>We do not sell or share your health data with advertisers, data brokers or insurers.</p>
      </LegalSection>

      <LegalSection title="6. What data we store">
        <p>Reovita stores the following for your account:</p>
        <LegalList
          items={[
            "Your Google or Apple account identity, display name and profile picture.",
            "The health details you enter: profile, medical history, lifestyle and body measurements.",
            "Your uploaded lab reports and the results read from them.",
            "Meal and fridge photos you choose to scan, with the food information read from them.",
            "Your step counts, journey progress, groups and challenges.",
            "The reports you send and the people you block.",
            "Your notification settings and the details needed to send you alerts.",
          ]}
        />
      </LegalSection>

      <LegalSection title="7. How long we keep it">
        <p>
          We keep your data while your account is active. You can export your data and delete your account in the app (Profile,
          then Account and Danger Zone). When you delete it, you are signed out and your data is hidden. For 30 days you can
          recover it: sign in again and choose Recover. After 30 days it is permanently deleted. This removes your health records, uploaded files and group data,
          and the reports and blocks connected to you.
        </p>
      </LegalSection>

      <LegalSection title="8. Your rights">
        <p>
          You can view, correct, export and delete your data in the app. For questions or requests, contact info@jinnicore.com.
          Under India's Digital Personal Data Protection Act, you can also complain to the Data Protection Board.
        </p>
      </LegalSection>

      <LegalSection title="9. Security">
        <p>
          Your health data is stored in encrypted form, and each person's data is kept separate. Access is limited to the
          service and to you.
        </p>
      </LegalSection>

      <LegalSection title="10. Changes to this policy">
        <p>
          We will update this page when the policy changes, and we will ask for your consent again where the law requires it.
        </p>
      </LegalSection>

      <LegalSection title="11. Contact">
        <p>
          Jinnicore Infotech, Ashtha Buoyancy, Dattapada Road, Borivali East, Mumbai 400066, info@jinnicore.com.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
