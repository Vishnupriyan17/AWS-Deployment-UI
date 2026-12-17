import { useEffect, useState } from 'react'
import Link from 'next/link'
import dayjs from 'dayjs'
import { Alert, App, DatePicker, Form, Input, InputNumber, Modal, Segmented, Select } from 'antd'
import { saveTransaction } from '@/apis/moneyAPI'

const TYPES = [
  { value: 'EXPENSE', label: 'Expense' },
  { value: 'INCOME', label: 'Income' },
  { value: 'TRANSFER', label: 'Transfer' },
]

export default function TransactionModal({ open, transaction, accounts, categories, onClose, onSaved }) {
  const { message } = App.useApp()
  const [form] = Form.useForm()
  const [saving, setSaving] = useState(false)
  const type = Form.useWatch('type', form) || 'EXPENSE'

  useEffect(() => {
    if (!open) return
    form.resetFields()
    form.setFieldsValue(
      transaction
        ? { ...transaction, date: dayjs(transaction.date) }
        : { type: 'EXPENSE', date: dayjs(), accountId: accounts[0]?.id }
    )
  }, [open, transaction, accounts, form])

  const submit = async (values) => {
    setSaving(true)
    try {
      await saveTransaction({ ...values, date: values.date.format('YYYY-MM-DD') }, transaction?.id)
      message.success(transaction ? 'Transaction updated' : 'Transaction added')
      onSaved()
    } catch (e) {
      message.error(e.message)
    } finally {
      setSaving(false)
    }
  }

  const accountOptions = accounts.map((a) => ({ value: a.id, label: a.name }))
  const categoryOptions = categories
    .filter((c) => c.type === type)
    .map((c) => ({
      value: c.id,
      label: (
        <span>
          <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 4, background: c.color, marginRight: 8 }} />
          {c.name}
        </span>
      ),
      name: c.name,
    }))

  return (
    <Modal
      title={transaction ? 'Edit transaction' : 'Add transaction'}
      open={open}
      onCancel={onClose}
      onOk={() => form.submit()}
      okText={transaction ? 'Save' : 'Add'}
      confirmLoading={saving}
      okButtonProps={{ disabled: accounts.length === 0 }}
      destroyOnClose
    >
      {accounts.length === 0 ? (
        <Alert
          type="info"
          showIcon
          message="Add an account first"
          description={
            <span>
              Transactions are recorded against an account. <Link href="/accounts">Create one</Link>.
            </span>
          }
        />
      ) : (
        <Form form={form} layout="vertical" onFinish={submit} requiredMark={false}>
          <Form.Item name="type">
            <Segmented
              block
              options={TYPES}
              onChange={() => form.setFieldsValue({ categoryId: undefined, toAccountId: undefined })}
            />
          </Form.Item>
          <Form.Item
            name="amount"
            label="Amount"
            rules={[{ required: true, message: 'Enter an amount' }, { type: 'number', min: 0.01, message: 'Must be more than 0' }]}
          >
            <InputNumber style={{ width: '100%' }} size="large" precision={2} min={0.01} placeholder="0.00" autoFocus />
          </Form.Item>
          <Form.Item name="date" label="Date" rules={[{ required: true, message: 'Pick a date' }]}>
            <DatePicker style={{ width: '100%' }} format="DD MMM YYYY" allowClear={false} />
          </Form.Item>
          <Form.Item
            name="accountId"
            label={type === 'TRANSFER' ? 'From account' : type === 'INCOME' ? 'To account' : 'Paid from'}
            rules={[{ required: true, message: 'Pick an account' }]}
          >
            <Select options={accountOptions} />
          </Form.Item>
          {type === 'TRANSFER' ? (
            <Form.Item
              name="toAccountId"
              label="To account"
              dependencies={['accountId']}
              rules={[
                { required: true, message: 'Pick an account' },
                ({ getFieldValue }) => ({
                  validator: (_, v) =>
                    v && v === getFieldValue('accountId')
                      ? Promise.reject(new Error('Pick a different account'))
                      : Promise.resolve(),
                }),
              ]}
            >
              <Select options={accountOptions} />
            </Form.Item>
          ) : (
            <Form.Item name="categoryId" label="Category" rules={[{ required: true, message: 'Pick a category' }]}>
              <Select
                options={categoryOptions}
                showSearch
                optionFilterProp="name"
                notFoundContent={<Link href="/categories">Add a category</Link>}
              />
            </Form.Item>
          )}
          <Form.Item name="note" label="Note">
            <Input maxLength={255} placeholder="Optional" />
          </Form.Item>
        </Form>
      )}
    </Modal>
  )
}
