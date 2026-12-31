import { Field, LegalList, LegalPage, LegalSection } from "./legal-page";

export function TermsOfService() {
  return (
    <LegalPage title="Terms and Conditions">
      <p>
        <strong>App:</strong> Reovita (Android and iPhone app)
        <br />
        <strong>Operator:</strong> Jinnicore Infotech
        <br />
        <strong>Contact:</strong> info@jinnicore.com
        <br />
        <strong>Last updated:</strong> 31 December 2026
      </p>

      <LegalSection title="1. Agreeing to these terms">
        <p>
          By creating an account or using Reovita, you agree to these terms and to the Privacy Policy. If you do not agree, do
          not use Reovita.
        </p>
      </LegalSection>

      <LegalSection title="2. What Reovita is">
        <p>
          Reovita helps you keep track of your health information. It shows your profile, lifestyle, medical history, lab
          reports, a health score, your daily steps and journeys, and food and fridge scans. Reovita is an information tool only.
        </p>
        <p>
          <strong>Reovita does not diagnose, treat, cure, prescribe or detect disease.</strong> It does not replace advice from a
          doctor or other qualified health professional. The app shows this statement with its results: &quot;This is for
          informational purposes only. Consult a qualified medical professional for clinical decisions.&quot;
        </p>
        <p>
          Do not start, stop or change any medicine or treatment because of something shown in Reovita. In an emergency, call your
          local emergency number.
        </p>
      </LegalSection>

      <LegalSection title="3. Your account">
        <LegalList
          items={[
            "You sign in with your Google account or with Apple.",
            "You are responsible for keeping your sign-in secure and for all activity on your account.",
            "You can delete your account in the app (Profile, then Account and Danger Zone). You are signed out straight away, and your account and health data are hidden.",
            "Your account, health data and reports are permanently deleted after 30 days. Until then you can recover them: sign in again and choose Recover. After 30 days they cannot be recovered.",
          ]}
        />
      </LegalSection>

      <LegalSection title="4. Your information">
        <LegalList
          items={[
            "You must give accurate information. The health score, reports and explanations are only as good as what you enter and upload.",
            "Upload only lab reports, scans and photos that belong to you or to someone whose information you are allowed to manage.",
            "Keep your information up to date. Reovita does not check whether your entries are correct.",
          ]}
        />
      </LegalSection>

      <LegalSection title="5. Results, explanations and the health score">
        <LegalList
          items={[
            "Reovita reads lab reports with automated tools and may make mistakes. Check every result against the original report.",
            "Reference ranges shown in the app come from published sources and may differ from your laboratory's ranges. Where the report prints a range, the report's range is used.",
            "The health score is an indicator calculated from your answers and results. It is not a diagnosis and not a prediction of your health.",
            "AI-written explanations are general information. They can be wrong or incomplete.",
          ]}
        />
      </LegalSection>

      <LegalSection title="6. Payments">
        <p>
          Reovita is currently free to use. There are no purchases in the app.
        </p>
      </LegalSection>

      <LegalSection title="7. Groups, challenges and friends">
        <LegalList
          items={[
            "Groups, challenges and friend features let you share your display name, avatar and step counts with other members of the group.",
            "You can leave a group at any time.",
          ]}
        />
        <p>
          <strong>We do not tolerate offensive content or abusive people.</strong> This covers everything other people can see,
          including usernames, display names, and the names of pods and journeys. You must not:
        </p>
        <LegalList
          items={[
            "use names or content that are rude, hateful, sexual, threatening or otherwise offensive;",
            "harass, bully or threaten anyone, or pretend to be someone else;",
            "send spam;",
            "share anyone else's private or health information without their permission.",
          ]}
        />
        <p>How we deal with it:</p>
        <LegalList
          items={[
            "The app checks names and refuses offensive ones. No filter catches everything, so please report what it misses.",
            "You can report a person, pod or journey, and block a person, in the app. What you report or block is hidden from you. If our team approves a report about a pod or journey, it is removed for everyone.",
            "Our team reviews reports. We may reset a name, hide a pod or journey for everyone in it, or stop a person from using these features. We may also end the account of someone who breaks these terms.",
            "We do not tell anyone who reported them. If we hide your pod or journey, we send you a notification with the reasons.",
            "If you think we made a mistake, or want to report something by email, write to info@jinnicore.com.",
          ]}
        />
      </LegalSection>

      <LegalSection title="8. Acceptable use">
        <p>You must not:</p>
        <LegalList
          items={[
            "use Reovita for any unlawful purpose;",
            "try to access another person's account or data;",
            "copy, change or interfere with the app or its servers;",
            "upload content that is false, misleading or harmful.",
          ]}
        />
      </LegalSection>

      <LegalSection title="9. Intellectual property">
        <p>
          Reovita, its name, logo, design and software belong to Jinnicore Infotech or its licensors. You may use the app for your
          own personal use only. You may not copy or resell it.
        </p>
      </LegalSection>

      <LegalSection title="10. Third-party services">
        <p>
          Reovita relies on third-party services, including Google and Apple sign-in, cloud storage and AI service
          providers. Their own terms also apply to their services. See the Privacy Policy for details.
        </p>
      </LegalSection>

      <LegalSection title="11. Availability">
        <p>
          Reovita is provided as available. We may change, pause or remove features. We will try to give notice of significant
          changes.
        </p>
      </LegalSection>

      <LegalSection title="12. Limitation of liability">
        <p>
          To the extent the law allows, Reovita is provided without warranties. Jinnicore Infotech is not liable for indirect or
          consequential loss, or for decisions you make based on information in the app. Nothing in these terms limits liability
          that cannot be limited under applicable law.
        </p>
      </LegalSection>

      <LegalSection title="13. Ending these terms">
        <p>
          You can stop using Reovita and delete your account at any time (see section 3). We may suspend or end access if you
          break these terms.
        </p>
      </LegalSection>

      <LegalSection title="14. Changes to these terms">
        <p>
          We may update these terms. If a change is significant, we will tell you in the app and ask you to agree again where the
          law requires it.
        </p>
      </LegalSection>

      <LegalSection title="15. Contact">
        <p>
          Jinnicore Infotech, Ashtha Buoyancy, Dattapada Road, Borivali East, Mumbai 400066, info@jinnicore.com.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
