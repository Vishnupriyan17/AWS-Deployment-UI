import { useCallback, useEffect, useState } from 'react'
import dayjs from 'dayjs'
import { App, Button, Card, Col, DatePicker, Input, Popconfirm, Row, Select, Space, Table, Tag } from 'antd'
import { useSelector } from 'react-redux'
import { FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi'
import { deleteTransaction, getTransactions } from '@/apis/moneyAPI'
import TransactionModal from '@/components/TransactionModal'
import { transactionTitle } from '@/components/TransactionRow'
import useLookups from '@/components/useLookups'
import { formatMoney } from '@/utils/format'

const TYPE_TAG = { INCOME: 'green', EXPENSE: 'red', TRANSFER: 'blue' }
const PAGE_SIZE = 20

export default function TransactionsPage() {
  const { message } = App.useApp()
  const currency = useSelector((s) => s.auth.user?.currency)
  const { accounts, categories } = useLookups()
  const [filters, setFilters] = useState({ range: [dayjs().startOf('month'), dayjs().endOf('month')] })
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [data, setData] = useState({ content: [], totalElements: 0 })
  const [loading, setLoading] = useState(false)
  const [editing, setEditing] = useState(undefined) // undefined = closed, null = new, object = edit

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setData(
        await getTransactions({
          from: filters.range?.[0]?.format('YYYY-MM-DD'),
          to: filters.range?.[1]?.format('YYYY-MM-DD'),
          type: filters.type,
          accountId: filters.accountId,
          categoryId: filters.categoryId,
          q: filters.q || undefined,
          page,
          size: PAGE_SIZE,
        })
      )
    } catch (e) {
      message.error(e.message)
    } finally {
      setLoading(false)
    }
  }, [filters, page, message])

  useEffect(() => {
    load()
  }, [load])

  const setFilter = (key, value) => {
    setPage(0)
    setFilters((f) => ({ ...f, [key]: value }))
  }

  const remove = async (id) => {
    try {
      await deleteTransaction(id)
      message.success('Transaction deleted')
      load()
    } catch (e) {
      message.error(e.message)
    }
  }

  const columns = [
    { title: 'Date', dataIndex: 'date', width: 120, render: (d) => dayjs(d).format('DD MMM YYYY') },
    {
      title: 'Description',
      render: (_, t) => (
        <div>
          <div style={{ fontWeight: 600 }}>{transactionTitle(t)}</div>
          {t.note && <div style={{ color: 'var(--muted-text-color)', fontSize: 12 }}>{t.note}</div>}
        </div>
      ),
    },
    { title: 'Type', dataIndex: 'type', width: 110, render: (v) => <Tag color={TYPE_TAG[v]}>{v.charAt(0) + v.slice(1).toLowerCase()}</Tag> },
    { title: 'Account', dataIndex: 'accountName', width: 160, responsive: ['md'] },
    {
      title: 'Amount',
      dataIndex: 'amount',
      align: 'right',
      width: 150,
      render: (v, t) => (
        <span className={`money amount-${t.type.toLowerCase()}`}>
          {t.type === 'EXPENSE' ? '−' : t.type === 'INCOME' ? '+' : ''}
          {formatMoney(v, currency)}
        </span>
      ),
    },
    {
      title: '',
      width: 90,
      align: 'right',
      render: (_, t) => (
        <Space size={0}>
          <Button type="text" icon={<FiEdit2 />} aria-label="Edit" onClick={() => setEditing(t)} />
          <Popconfirm title="Delete this transaction?" okText="Delete" okButtonProps={{ danger: true }} onConfirm={() => remove(t.id)}>
            <Button type="text" danger icon={<FiTrash2 />} aria-label="Delete" />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <Card bordered={false} style={{ borderRadius: 14, border: '1px solid var(--line)' }}>
        <Row gutter={[12, 12]}>
          <Col xs={24} md={12} lg={7}>
            <DatePicker.RangePicker
              style={{ width: '100%' }}
              value={filters.range}
              onChange={(v) => setFilter('range', v)}
              format="DD MMM YY"
              aria-label="Date range"
            />
          </Col>
          <Col xs={12} md={6} lg={4}>
            <Select
              style={{ width: '100%' }}
              placeholder="All types"
              allowClear
              value={filters.type}
              onChange={(v) => setFilter('type', v)}
              options={[
                { value: 'INCOME', label: 'Income' },
                { value: 'EXPENSE', label: 'Expense' },
                { value: 'TRANSFER', label: 'Transfer' },
              ]}
            />
          </Col>
          <Col xs={12} md={6} lg={4}>
            <Select
              style={{ width: '100%' }}
              placeholder="All accounts"
              allowClear
              value={filters.accountId}
              onChange={(v) => setFilter('accountId', v)}
              options={accounts.map((a) => ({ value: a.id, label: a.name }))}
            />
          </Col>
          <Col xs={12} md={6} lg={4}>
            <Select
              style={{ width: '100%' }}
              placeholder="All categories"
              allowClear
              showSearch
              optionFilterProp="label"
              value={filters.categoryId}
              onChange={(v) => setFilter('categoryId', v)}
              options={categories.map((c) => ({ value: c.id, label: c.name }))}
            />
          </Col>
          <Col xs={12} md={6} lg={5}>
            <Input.Search
              placeholder="Search notes"
              allowClear
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                if (!e.target.value) setFilter('q', '')
              }}
              onSearch={(v) => setFilter('q', v.trim())}
            />
          </Col>
        </Row>
      </Card>

      <Card
        bordered={false}
        style={{ borderRadius: 14, border: '1px solid var(--line)' }}
        title={`${data.totalElements} transaction${data.totalElements === 1 ? '' : 's'}`}
        extra={
          <Button type="primary" icon={<FiPlus />} onClick={() => setEditing(null)}>
            Add
          </Button>
        }
      >
        <Table
          rowKey="id"
          columns={columns}
          dataSource={data.content}
          loading={loading}
          scroll={{ x: 600 }}
          pagination={{
            current: page + 1,
            pageSize: PAGE_SIZE,
            total: data.totalElements,
            showSizeChanger: false,
            onChange: (p) => setPage(p - 1),
            hideOnSinglePage: true,
          }}
        />
      </Card>

      <TransactionModal
        open={editing !== undefined}
        transaction={editing}
        accounts={accounts}
        categories={categories}
        onClose={() => setEditing(undefined)}
        onSaved={() => {
          setEditing(undefined)
          load()
        }}
      />
    </Space>
  )
}

TransactionsPage.title = 'Transactions'
