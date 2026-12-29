
import { useEffect, useState } from 'react'
import { Link, useNavigationType } from 'react-router-dom'
import AuthNavbar from '../../components/layout/AuthNavbar'
import './Register.css'

const initialForm = {
  name: '',
  email: '',
  address: '',
  mobile: '',
  alternateMobile: '',
  password: '',
  confirmPassword: '',
}

function FieldIcon({ type }) {
  const icons = {
    user: (
      <>
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 21v-2a7 7 0 0 1 14 0v2Z" />
      </>
    ),
    email: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m4 7 8 6 8-6" />
      </>
    ),
    location: (
      <>
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    phone: (
      <rect x="7" y="2" width="10" height="20" rx="2" />
    ),
    lock: (
      <>
        <rect x="4" y="10" width="16" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        <path d="M12 14v3" />
      </>
    ),
  }

  return (
    <svg
      className="register-field-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[type]}
    </svg>
  )
}

function EyeIcon({ visible }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {visible ? (
        <>
          <path d="M3 3l18 18" />
          <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
          <path d="M9.9 5.2A11 11 0 0 1 12 5c5 0 8.5 4.5 9 7a9 9 0 0 1-3 4" />
          <path d="M6.2 6.2C3.8 7.7 2.3 10 2 12c.5 2.5 4 7 10 7 1.2 0 2.3-.2 3.3-.6" />
        </>
      ) : (
        <>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </>
      )}
    </svg>
  )
}

export default function Register() {
  const navigation = useNavigationType()
  useEffect(() => {
    if (navigation !== 'POP') window.scrollTo(0, 0)
  }, [navigation])

  const [form, setForm] = useState(initialForm)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('error')

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))

    setMessage('')
  }

  const handleRegister = (e) => {
    e.preventDefault()

    if (form.password.length < 8) {
      setMessage('Password must contain at least 8 characters.')
      setMessageType('error')
      return
    }

    if (form.password !== form.confirmPassword) {
      setMessage('Passwords do not match.')
      setMessageType('error')
      return
    }

    if (
      form.mobile &&
      !/^[0-9]{10}$/.test(form.mobile)
    ) {
      setMessage('Enter a valid 10-digit mobile number.')
      setMessageType('error')
      return
    }

    if (
      form.alternateMobile &&
      !/^[0-9]{10}$/.test(form.alternateMobile)
    ) {
      setMessage('Enter a valid alternative mobile number.')
      setMessageType('error')
      return
    }

    setMessage('Registration form submitted successfully! (Demo)')
    setMessageType('success')
  }

  const renderField = ({
    name,
    label,
    placeholder,
    icon,
    type = 'text',
    fullWidth = false,
  }) => (
    <div
      className={`register-group ${fullWidth ? 'register-full-width' : ''}`}
    >
      <label htmlFor={name}>{label}</label>

      <div className="register-input-wrapper">
        <FieldIcon type={icon} />

        <input
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          value={form[name]}
          onChange={handleChange}
          required={
            !['alternateMobile'].includes(name)
          }
          autoComplete={
            name === 'password'
              ? 'new-password'
              : name === 'confirmPassword'
                ? 'new-password'
                : name
          }
        />
      </div>
    </div>
  )

  const renderPasswordField = ({
    name,
    label,
    placeholder,
    visible,
    toggle,
  }) => (
    <div className="register-group">
      <label htmlFor={name}>{label}</label>

      <div className="register-input-wrapper">
        <FieldIcon type="lock" />

        <input
          id={name}
          name={name}
          type={visible ? 'text' : 'password'}
          placeholder={placeholder}
          value={form[name]}
          onChange={handleChange}
          autoComplete="new-password"
          required
        />

        <button
          type="button"
          className="register-password-toggle"
          onClick={toggle}
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          <EyeIcon visible={visible} />
        </button>
      </div>
    </div>
  )

  return (
    <div className="register-page">
      <div className="register-container">

        <AuthNavbar showLinks={false} />

        <main className="register-card">
          <div className="register-heading">
            <h1>Create your account</h1>
            <p>Register to get started with Smart Serve.</p>
          </div>

          <form onSubmit={handleRegister}>
            <div className="register-grid">

              {renderField({
                name: 'name',
                label: 'Name',
                placeholder: 'Enter your full name',
                icon: 'user',
              })}

              {renderField({
                name: 'email',
                label: 'Email',
                placeholder: 'you@example.com',
                icon: 'email',
                type: 'email',
              })}

              {renderField({
                name: 'address',
                label: 'Address',
                placeholder: 'Enter your address',
                icon: 'location',
                fullWidth: true,
              })}

              {renderField({
                name: 'mobile',
                label: 'Mobile number',
                placeholder: 'Enter mobile number',
                icon: 'phone',
                type: 'tel',
              })}

              {renderField({
                name: 'alternateMobile',
                label: 'Alternative mobile number',
                placeholder: 'Enter alternative number',
                icon: 'phone',
                type: 'tel',
              })}

              {renderPasswordField({
                name: 'password',
                label: 'Password',
                placeholder: 'Create a password',
                visible: showPassword,
                toggle: () => setShowPassword((prev) => !prev),
              })}

              {renderPasswordField({
                name: 'confirmPassword',
                label: 'Confirm password',
                placeholder: 'Re-enter the password',
                visible: showConfirmPassword,
                toggle: () =>
                  setShowConfirmPassword((prev) => !prev),
              })}

            </div>

            {message && (
              <p
                className={`register-message ${messageType}`}
                role="status"
              >
                {message}
              </p>
            )}

            <button type="submit" className="register-button">
              Register
              <span>→</span>
            </button>
          </form>

          <div className="register-footer">
            <span>Already have an account?</span>
            <Link to="/login">Log in</Link>
          </div>

        </main>
      </div>
    </div>
  )
}
