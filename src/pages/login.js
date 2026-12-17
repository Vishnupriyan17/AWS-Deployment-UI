import { useState } from 'react'
import { App, Button, Form, Input, Typography } from 'antd'
import { useDispatch } from 'react-redux'
import { TbCoin } from 'react-icons/tb'
import { login, signup } from '@/apis/moneyAPI'
import { loggedIn } from '@/redux/authSlice'
import { saveLogin } from '@/utils/storage'
import styles from '@/styles/dashboard.module.css'

export default function LoginPage() {
  const { message } = App.useApp()
  const dispatch = useDispatch()
  const [mode, setMode] = useState('login')
  const [loading, setLoading] = useState(false)
  const isSignup = mode === 'signup'

  const submit = async (values) => {
    setLoading(true)
    try {
      const result = isSignup ? await signup(values) : await login(values)
      saveLogin(result)
      dispatch(loggedIn(result.user))
    } catch (e) {
      message.error(e.message)
      setLoading(false)
    }
  }

  return (
    <div className={styles.authPage}>
      <aside className={styles.authSide}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: '#fff' }}>
          <span style={{ display: 'grid', placeItems: 'center', width: 34, height: 34, borderRadius: '50%', background: 'var(--marigold)', color: 'var(--ink)' }}>
            <TbCoin />
          </span>
          Money Manager
        </div>
        <div>
          <h1 className={styles.authHeadline}>Know where every rupee goes.</h1>
          <p className={styles.authSub}>
            Log income, spending and transfers across your bank, cash and cards, and see each month at a glance.
          </p>
        </div>
      </aside>
      <main className={styles.authMain}>
        <div className={styles.authForm}>
          <Typography.Title level={2} style={{ fontFamily: 'var(--font-display)', marginBottom: 4 }}>
            {isSignup ? 'Create your account' : 'Log in'}
          </Typography.Title>
          <Typography.Paragraph type="secondary" style={{ marginBottom: 28 }}>
            {isSignup ? 'It takes a minute. Starter categories are set up for you.' : 'Welcome back.'}
          </Typography.Paragraph>
          <Form layout="vertical" onFinish={submit} requiredMark={false} key={mode} size="large">
            {isSignup && (
              <Form.Item name="name" label="Name" rules={[{ required: true, message: 'Enter your name' }]}>
                <Input autoComplete="name" />
              </Form.Item>
            )}
            <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email', message: 'Enter a valid email' }]}>
              <Input autoComplete="email" />
            </Form.Item>
            <Form.Item
              name="password"
              label="Password"
              rules={[
                { required: true, message: 'Enter your password' },
                ...(isSignup ? [{ min: 8, message: 'Use at least 8 characters' }] : []),
              ]}
            >
              <Input.Password autoComplete={isSignup ? 'new-password' : 'current-password'} />
            </Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading}>
              {isSignup ? 'Create account' : 'Log in'}
            </Button>
          </Form>
          <div style={{ marginTop: 20 }}>
            <Typography.Text type="secondary">{isSignup ? 'Already have an account? ' : 'New here? '}</Typography.Text>
            <Button type="link" style={{ padding: 0 }} onClick={() => setMode(isSignup ? 'login' : 'signup')}>
              {isSignup ? 'Log in' : 'Create an account'}
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}

LoginPage.public = true
