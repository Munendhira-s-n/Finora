
import { ArrowLeft, ShieldCheck, Wallet } from 'lucide-react'
import './PrivacyPolicy.css'

type PrivacyPolicyProps = {
  onBack: () => void
}

function PrivacyPolicy({ onBack }: PrivacyPolicyProps) {
  return (
    <main className="privacy-page">
      <header className="privacy-header">
        <div className="privacy-brand">
          <div className="privacy-logo">
            <Wallet size={23} />
          </div>
          <span>FINORA</span>
        </div>

        <button className="privacy-back" onClick={onBack}>
          <ArrowLeft size={17} />
          Back
        </button>
      </header>

      <article className="privacy-content">
        <div className="privacy-icon">
          <ShieldCheck size={27} />
        </div>

        <span className="privacy-eyebrow">YOUR PRIVACY MATTERS</span>
        <h1>Privacy Policy</h1>
        <p className="privacy-updated">
          Effective date: 18 December 2026
        </p>

        <p className="privacy-intro">
          Finora helps you manage your personal finances.
          This policy explains what information the application
          handles and how it is used.
        </p>

        <section>
          <h2>1. Information We Collect</h2>
          <p>Depending on how you use Finora, we handle:</p>
          <ul>
            <li>Account details such as your name and email address.</li>
            <li>Authentication information, including securely hashed passwords.</li>
            <li>Transactions, including titles, categories, amounts and dates.</li>
            <li>Budgets, spending limits and related financial calculations.</li>
            <li>Technical information needed to operate and protect the application.</li>
          </ul>
        </section>

        <section>
          <h2>2. How We Use Your Information</h2>
          <p>Your information is used to:</p>
          <ul>
            <li>Create and manage your account.</li>
            <li>Display income, expenses and account balances.</li>
            <li>Calculate budgets and savings performance.</li>
            <li>Generate financial summaries and insights.</li>
            <li>Maintain, troubleshoot and protect Finora.</li>
          </ul>
        </section>

        <section>
          <h2>3. Financial Information</h2>
          <p>
            Finora allows you to manually record financial transactions.
            The application does not require your bank login credentials
            for this functionality. Do not enter bank passwords or other
            highly sensitive credentials into transaction fields.
          </p>
        </section>

        <section>
          <h2>4. Data Storage</h2>
          <p>
            Finora stores account and financial records using its
            cloud database infrastructure. Records are associated
            with user accounts so that account data can be kept separate.
          </p>
        </section>

        <section>
          <h2>5. Data Sharing</h2>
          <p>
            Finora does not sell your personal or financial information.
            Infrastructure providers may process information as needed
            to host and operate the application.
          </p>
        </section>

        <section>
          <h2>6. Data Security</h2>
          <p>
            Finora uses measures such as password hashing,
            authentication controls and account-level access restrictions.
            No online service can guarantee absolute security.
          </p>
        </section>

        <section>
          <h2>7. Data Retention and Account Deletion</h2>
          <p>
            You can permanently delete your Finora account through
            Account Settings. To confirm deletion, you must provide
            your current password and type DELETE.
          </p>
          <p>
            Once the deletion request succeeds, your account profile,
            associated transactions and budgets are deleted from the
            active application database. Your account access ends,
            and you will need to register again to use Finora.
          </p>
          <p>
            Copies in existing database backups may remain until those
            backups expire or are securely removed. Information may
            also be retained where required by applicable law.
          </p>
        </section>

        <section>
          <h2>8. Your Responsibilities</h2>
          <ul>
            <li>Keep your login credentials confidential.</li>
            <li>Use accurate information when recording transactions.</li>
            <li>Log out when using a shared device.</li>
            <li>Report suspected unauthorized account access.</li>
          </ul>
        </section>

        <section>
          <h2>9. Children's Privacy</h2>
          <p>
            Finora is not intended for children under the age of 18.
          </p>
        </section>

        <section>
          <h2>10. Policy Updates</h2>
          <p>
            This policy may change as Finora develops. Any updated
            version will be made available through the application.
          </p>
        </section>

        <section>
          <h2>11. Contact</h2>
          <p>
            For privacy questions or data deletion requests, contact
            the Finora team using the official support contact
            published with the application.
          </p>
          <p className="privacy-contact">
            Finora - Personal Finance Manager
          </p>
        </section>

        <footer className="privacy-footer">
          FINORA · PLAN SMART. STAY IN CONTROL.
        </footer>
      </article>
    </main>
  )
}

export default PrivacyPolicy
