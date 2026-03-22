import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { useRegisterMutation } from '../../app/apiService'
import { setCredentials } from './authSlice'
import { Button, Input, Select, ErrorBanner } from '../../components/ui'
import styles from './Auth.module.css'

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'USER' })
  const [errors, setErrors] = useState({})
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [register, { isLoading, error }] = useRegisterMutation()

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.email) e.email = 'Email is required'
    if (!form.password) e.password = 'Password is required'
    else if (form.password.length < 6) e.password = 'Minimum 6 characters'
    return e
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})

    try {
      const result = await register(form).unwrap()
      let token = result?.data?.token || result?.token
      let user = result?.data?.user || result?.user

      if (!token && result?.headers?.authorization) {
        token = result.headers.authorization.replace(/^Bearer\s+/, '')
      }

      if (token) {
        dispatch(setCredentials({ token, user: user || { name: form.name, email: form.email, role: form.role } }))
        navigate('/dashboard')
      }
    } catch (err) {
      console.error('Register failed', err)
    }
  }

  const serverError = error?.data?.message || error?.error

  return (
    <div className={styles.authPage}>
      <div className={styles.authBg}>
        <div className={styles.orb1} />
        <div className={styles.orb2} />
      </div>

      <div className={styles.authCard}>
        <div className={styles.authLogo}>
          <div className={styles.logoMark}>P</div>
          <span className={styles.logoText}>rakalp</span>
        </div>

        <div className={styles.authHeader}>
          <h1 className={styles.authTitle}>Create account</h1>
          <p className={styles.authSubtitle}>Join your team on Prakalp</p>
        </div>

        {serverError && <ErrorBanner message={serverError} />}

        <form onSubmit={handleSubmit} className={styles.form}>
          <Input
            label="Full name"
            type="text"
            placeholder="Jane Smith"
            value={form.name}
            onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
            error={errors.name}
            autoComplete="name"
          />
          <Input
            label="Email address"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))}
            error={errors.email}
            autoComplete="email"
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={form.password}
            onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))}
            error={errors.password}
            autoComplete="new-password"
          />
          <Select
            label="Role"
            value={form.role}
            onChange={(e) => setForm(f => ({ ...f, role: e.target.value }))}
          >
            <option value="USER">Team Member</option>
            <option value="PROJECT_MANAGER">Project Manager</option>
            <option value="ADMIN">Admin</option>
          </Select>

          <Button type="submit" loading={isLoading} className={styles.submitBtn}>
            Create account
          </Button>
        </form>

        <p className={styles.authSwitch}>
          Already have an account?{' '}
          <Link to="/login" className={styles.authLink}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
