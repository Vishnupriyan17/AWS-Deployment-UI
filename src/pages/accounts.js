import { useEffect, useState } from 'react'
import { App, Button, Col, Dropdown, Empty, Form, Input, InputNumber, Modal, Row, Select, Space, Typography } from 'antd'
import { useSelector } from 'react-redux'
import { FiCreditCard, FiMoreVertical, FiPlus } from 'react-icons/fi'
import { TbBuildingBank, TbCash, TbPigMoney, TbWallet } from 'react-icons/tb'
import { deleteAccount, saveAccount } from '@/apis/moneyAPI'
import useLookups from '@/components/useLookups'
import { ACCOUNT_TYPES, formatMoney } from '@/utils/format'
import styles from '@/styles/dashboard.module.css'

const ICONS = { BANK: <TbBuildingBank />, CASH: <TbCash />, CARD: <FiCreditCard />, WALLET: <TbWallet />, SAVINGS: <TbPigMoney /> }

export default function AccountsPage() {
  const { message, modal } = App.useApp()
  const currency = useSelector((s) => s.auth.user?.currency)
  const { accounts, reload } = useLookups()
  const [editing, setEditing] = useState(undefined)
  const [saving, setSaving] = useState(false)
  const [form] = Form.useForm()

  useEffect(() => {
    if (editing === undefined) return
    form.resetFields()
    form.setFieldsValue(editing || { type: 'BANK', openingBalance: 0 })
  }, [editing, form])

  const submit = async (values) => {
    setSaving(true)
    try {
      await saveAccount(values, editing?.id)
      message.success(editing ? 'Account updated' : 'Account added')
      setEditing(undefined)
      reload()
    } catch (e) {
      message.error(e.message)
    } finally {
      setSaving(false)
    }
  }

  const remove = (account) =>
    modal.confirm({
      title: `Delete ${account.name}?`,
      content: 'Only accounts without transactions can be deleted.',
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await deleteAccount(account.id)
          message.success('Account deleted')
          reload()
        } catch (e) {
          message.error(e.message)
        }
      },
    })

  const total = accounts.reduce((sum, a) => sum + Number(a.balance), 0)

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <Typography.Text type="secondary">Net worth</Typography.Text>
          <div className={`${styles.netWorth} ${total < 0 ? 'amount-expense' : ''}`}>
            {formatMoney(total, currency)}
          </div>
        </div>
        <Button type="primary" icon={<FiPlus />} onClick={() => setEditing(null)}>
          Add account
        </Button>
      </div>

      {accounts.length === 0 ? (
        <div className={styles.panel}>
          <Empty description="Add your bank account, cash or card to start tracking." />
        </div>
      ) : (
        <Row gutter={[16, 16]}>
          {accounts.map((a) => (
            <Col key={a.id} xs={24} sm={12} lg={8}>
              <div className={styles.accountCard}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span className={styles.accountIcon}>
                    {ICONS[a.type]}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className={styles.txTitle}>{a.name}</div>
                    <div className={styles.txMeta}>{ACCOUNT_TYPES.find((t) => t.value === a.type)?.label}</div>
                  </div>
                  <Dropdown
                    trigger={['click']}
                    menu={{
                      items: [
                        { key: 'edit', label: 'Edit', onClick: () => setEditing(a) },
                        { key: 'delete', label: 'Delete', danger: true, onClick: () => remove(a) },
                      ],
                    }}
                  >
                    <Button type="text" icon={<FiMoreVertical />} aria-label={`Actions for ${a.name}`} />
                  </Dropdown>
                </div>
                <div className={`${styles.accountBalance} ${a.balance < 0 ? 'amount-expense' : ''}`}>{formatMoney(a.balance, currency)}</div>
                <div className={styles.txMeta}>Started at {formatMoney(a.openingBalance, currency)}</div>
              </div>
            </Col>
          ))}
        </Row>
      )}

      <Modal
        title={editing ? 'Edit account' : 'Add account'}
        open={editing !== undefined}
        onCancel={() => setEditing(undefined)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        okText={editing ? 'Save' : 'Add'}
      >
        <Form form={form} layout="vertical" onFinish={submit} requiredMark={false}>
          <Form.Item name="name" label="Name" rules={[{ required: true, whitespace: true, message: 'Enter a name' }]}>
            <Input maxLength={50} placeholder="e.g. HDFC Savings" />
          </Form.Item>
          <Form.Item name="type" label="Type" rules={[{ required: true }]}>
            <Select options={ACCOUNT_TYPES} />
          </Form.Item>
          <Form.Item name="openingBalance" label="Opening balance" extra="Use a negative amount for money owed, e.g. a credit card balance.">
            <InputNumber style={{ width: '100%' }} precision={2} />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  )
}

AccountsPage.title = 'Accounts'
