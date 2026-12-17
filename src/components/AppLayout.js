import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { Avatar, Button, Drawer, Dropdown, Layout, Menu } from 'antd'
import { useDispatch, useSelector } from 'react-redux'
import { FiCreditCard, FiGrid, FiList, FiLogOut, FiMenu, FiTag } from 'react-icons/fi'
import { TbCoin } from 'react-icons/tb'
import { loggedOut } from '@/redux/authSlice'
import { clearLogin } from '@/utils/storage'
import styles from '@/styles/layout.module.css'

const NAV = [
  { key: '/', icon: <FiGrid />, label: 'Overview' },
  { key: '/transactions', icon: <FiList />, label: 'Transactions' },
  { key: '/accounts', icon: <FiCreditCard />, label: 'Accounts' },
  { key: '/categories', icon: <FiTag />, label: 'Categories' },
]

export default function AppLayout({ title, children }) {
  const router = useRouter()
  const dispatch = useDispatch()
  const user = useSelector((s) => s.auth.user)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const logout = () => {
    clearLogin()
    dispatch(loggedOut())
  }

  const nav = (
    <div className={styles.navWrap}>
      <div className={styles.brand}>
        <span className={styles.brandIcon}>
          <TbCoin />
        </span>
        Money Manager
      </div>
      <Menu
        className={styles.nav}
        theme="dark"
        mode="inline"
        selectedKeys={[router.pathname]}
        items={NAV.map((n) => ({ ...n, label: <Link href={n.key}>{n.label}</Link> }))}
        onClick={() => setDrawerOpen(false)}
      />
    </div>
  )

  return (
    <Layout className={styles.shell}>
      <Layout.Sider width={240} className={styles.sider}>
        {nav}
      </Layout.Sider>
      <Drawer
        placement="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={260}
        closable={false}
        styles={{ body: { padding: 0 } }}
      >
        {nav}
      </Drawer>
      <Layout>
        <Layout.Header className={styles.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Button
              className={styles.mobileOnly}
              type="text"
              icon={<FiMenu size={20} />}
              aria-label="Open menu"
              onClick={() => setDrawerOpen(true)}
            />
            <h1 className={styles.title}>{title}</h1>
          </div>
          <Dropdown
            trigger={['click']}
            menu={{ items: [{ key: 'logout', icon: <FiLogOut />, label: 'Log out', onClick: logout }] }}
          >
            <div className={styles.user} role="button" tabIndex={0} aria-label="Account menu">
              <Avatar style={{ background: 'var(--marigold)', color: 'var(--ink)', fontWeight: 600 }}>{user?.name?.[0]?.toUpperCase()}</Avatar>
              <span className={styles.userName}>{user?.name}</span>
            </div>
          </Dropdown>
        </Layout.Header>
        <Layout.Content className={styles.content}>{children}</Layout.Content>
      </Layout>
    </Layout>
  )
}
