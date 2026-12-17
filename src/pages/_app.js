import { useEffect } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { App as AntApp, ConfigProvider, Spin } from 'antd'
import { Provider, useDispatch, useSelector } from 'react-redux'
import { store } from '@/redux/store'
import { restored } from '@/redux/authSlice'
import { readLogin } from '@/utils/storage'
import AppLayout from '@/components/AppLayout'
import '@/styles/globals.css'

const theme = {
  token: {
    colorPrimary: '#14302b',
    colorLink: '#3a6ea5',
    colorSuccess: '#1f8a5b',
    colorError: '#d1495b',
    colorText: '#14302b',
    colorTextSecondary: '#5f7570',
    colorBorder: '#cfdcd6',
    colorBgLayout: '#eef3f0',
    borderRadius: 8,
    fontFamily: "'Instrument Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    fontSize: 15,
  },
  components: {
    Button: { primaryShadow: 'none', fontWeight: 600 },
    Menu: {
      darkItemBg: 'transparent',
      darkItemColor: '#b8cbc4',
      darkItemHoverBg: '#1d413a',
      darkItemSelectedBg: '#f2b33d',
      darkItemSelectedColor: '#14302b',
      itemBorderRadius: 999,
      itemHeight: 44,
    },
    Segmented: { itemSelectedBg: '#14302b', itemSelectedColor: '#ffffff' },
  },
}

// Pages are client-rendered behind this gate: the login lives in localStorage.
function AuthGate({ Component, pageProps }) {
  const router = useRouter()
  const dispatch = useDispatch()
  const { user, ready } = useSelector((s) => s.auth)
  const isPublic = Boolean(Component.public)

  useEffect(() => {
    dispatch(restored(readLogin()?.user))
  }, [dispatch])

  useEffect(() => {
    if (!ready) return
    if (!user && !isPublic) router.replace('/login')
    if (user && isPublic) router.replace('/')
  }, [ready, user, isPublic, router])

  if (!ready || (!user && !isPublic) || (user && isPublic)) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <Spin size="large" />
      </div>
    )
  }

  if (isPublic) return <Component {...pageProps} />
  return (
    <AppLayout title={Component.title}>
      <Component {...pageProps} />
    </AppLayout>
  )
}

export default function MyApp(props) {
  return (
    <Provider store={store}>
      <ConfigProvider theme={theme}>
        <AntApp>
          <Head>
            <title>Money Manager</title>
            <meta name="viewport" content="width=device-width, initial-scale=1" />
          </Head>
          <AuthGate {...props} />
        </AntApp>
      </ConfigProvider>
    </Provider>
  )
}
