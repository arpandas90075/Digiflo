import { CONTACT_EMAIL, GITHUB_USER } from '../config'

export default function Contact() {
  return (
    <div className="auth-box clay contact">
      <h2>Contact us</h2>
      <p className="hint">Questions, suggestions, or want a subject added? Reach out:</p>
      <a className="contact-item clay" href={`mailto:${CONTACT_EMAIL}`}>
        <span className="contact-icon">✉️</span>
        <span>
          <strong>Email</strong><br />{CONTACT_EMAIL}
        </span>
      </a>
      <a className="contact-item clay" href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noreferrer">
        <span className="contact-icon">🐙</span>
        <span>
          <strong>GitHub</strong><br />github.com/{GITHUB_USER}
        </span>
      </a>
    </div>
  )
}
