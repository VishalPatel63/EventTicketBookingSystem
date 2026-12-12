
import { useState } from 'react'
import { Modal } from '../common/Modal'
import { getErrorMessage } from '../../utils/format'

export function AuthModal({ mode, onClose, onModeChange, onSubmit }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    setError('')

    try {
      await onSubmit({
        ...(mode === 'register' ? { name } : {}),
        email,
        password,
      })
    } catch (submitError) {
      setError(getErrorMessage(submitError))
    }
  }

  return (
    <Modal
      title={mode === 'login' ? 'Welcome back' : 'Create account'}
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4">
        {mode === 'register' && (
          <input
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Full name"
            className="form-input"
          />
        )}

        <input
          required
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Email address"
          className="form-input"
        />

        <input
          required
          type="password"
          minLength={8}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Password (at least 8 characters)"
          className="form-input"
        />

        {error && (
          <p role="alert" className="text-sm font-bold text-red-600">
            {error}
          </p>
        )}

        <button className="w-full rounded-xl bg-indigo-600 py-3 font-bold text-white">
          {mode === 'login' ? 'Log in' : 'Sign up'}
        </button>
      </form>

      <button
        onClick={() =>
          onModeChange(mode === 'login' ? 'register' : 'login')
        }
        className="mt-4 w-full text-sm font-bold text-indigo-600"
      >
        {mode === 'login'
          ? 'New here? Create an account'
          : 'Already have an account? Log in'}
      </button>
    </Modal>
  )
}
