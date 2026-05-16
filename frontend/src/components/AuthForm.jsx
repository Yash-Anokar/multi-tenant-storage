import { useState } from 'react';
import { Link } from 'react-router-dom';

function AuthForm({ mode, onSubmit, submitting, error }) {
  const isRegister = mode === 'register';
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: ''
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await onSubmit(form);
  };

  return (
    <div className="auth-card">
      <p className="eyebrow">{isRegister ? 'Create account' : 'Welcome back'}</p>
      <h2>{isRegister ? 'Launch your storage workspace' : 'Sign in to your workspace'}</h2>
      <p className="muted">
        {isRegister
          ? 'Provision your tenant, billing profile, and storage dashboard in one step.'
          : 'Access your storage, usage trends, and billing insights.'}
      </p>
      <form className="stack" onSubmit={handleSubmit}>
        {isRegister ? (
          <label className="field">
            <span>Name</span>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Jane Doe"
              required
            />
          </label>
        ) : null}
        <label className="field">
          <span>Email</span>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
          />
        </label>
        <label className="field">
          <span>Password</span>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="At least 8 characters"
            minLength={8}
            required
          />
        </label>
        {error ? <p className="error-text">{error}</p> : null}
        <button type="submit" className="button" disabled={submitting}>
          {submitting ? 'Working...' : isRegister ? 'Create account' : 'Sign in'}
        </button>
      </form>
      <p className="muted auth-switch">
        {isRegister ? 'Already have an account?' : 'Need an account?'}{' '}
        <Link to={isRegister ? '/login' : '/register'}>
          {isRegister ? 'Sign in' : 'Register'}
        </Link>
      </p>
    </div>
  );
}

export default AuthForm;

