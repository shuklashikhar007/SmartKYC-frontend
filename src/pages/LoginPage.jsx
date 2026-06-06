import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useAuth } from '../context/AuthContext'
import { ShieldCheck, Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const { login }   = useAuth()
  const navigate    = useNavigate()
  const [show, setShow] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email: '', password: '' } })

  async function onSubmit(data) {
    try {
      await login(data)
      toast.success('Welcome back')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-glow" />

      <div className="auth-card">
        {/* Header */}
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <div style={{
            width:52, height:52,
            background:'var(--color-accent-dim)',
            border:'1px solid var(--color-accent-muted, #f5a62330)',
            borderRadius:14,
            display:'inline-flex', alignItems:'center', justifyContent:'center',
            marginBottom:16,
            animation:'glow 2s ease-in-out infinite',
          }}>
            <ShieldCheck size={24} color="var(--color-accent)" />
          </div>
          <h1 style={{ fontFamily:'var(--font-display)', fontSize:'1.5rem', fontWeight:700, color:'var(--color-text-1)', letterSpacing:'-0.02em' }}>
            Sign in
          </h1>
          <p style={{ fontSize:'0.875rem', color:'var(--color-text-2)', marginTop:4 }}>
            SmartKYC · AI Risk Scoring Engine
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div style={{ display:'flex', flexDirection:'column', gap:18 }}>

            <div className="field">
              <label className="field-label">Email address</label>
              <input
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value:/^\S+@\S+\.\S+$/, message:'Enter a valid email' },
                })}
                type="email"
                placeholder="you@company.com"
                className={`field-input${errors.email ? ' is-error' : ''}`}
                autoComplete="email"
              />
              {errors.email && (
                <span className="field-error">
                  <AlertCircle size={11} /> {errors.email.message}
                </span>
              )}
            </div>

            <div className="field">
              <label className="field-label">Password</label>
              <div style={{ position:'relative' }}>
                <input
                  {...register('password', { required: 'Password is required' })}
                  type={show ? 'text' : 'password'}
                  placeholder="••••••••"
                  className={`field-input${errors.password ? ' is-error' : ''}`}
                  style={{ paddingRight: '2.5rem' }}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  style={{
                    position:'absolute', right:10, top:'50%', transform:'translateY(-50%)',
                    background:'none', border:'none', padding:4, cursor:'pointer',
                    color:'var(--color-text-3)',
                  }}
                  aria-label={show ? 'Hide password' : 'Show password'}
                >
                  {show ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && (
                <span className="field-error">
                  <AlertCircle size={11} /> {errors.password.message}
                </span>
              )}
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ marginTop:4 }} disabled={isSubmitting}>
              {isSubmitting
                ? <span style={{ width:16, height:16, border:'2px solid #00000040', borderTopColor:'#000', borderRadius:'50%', display:'inline-block', animation:'spin 0.7s linear infinite' }} />
                : <><span>Sign in</span><ArrowRight size={16} /></>
              }
            </button>
          </div>
        </form>

        <hr className="divider" style={{ margin:'24px 0' }} />

        <p style={{ textAlign:'center', fontSize:'0.8rem', color:'var(--color-text-3)' }}>
          No account?{' '}
          <Link to="/register" style={{ color:'var(--color-accent)', fontWeight:600 }}>
            Register here
          </Link>
        </p>
      </div>
    </div>
  )
}