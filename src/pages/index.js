import { useCallback, useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import dayjs from 'dayjs'
import { App, Button, Col, DatePicker, Empty, Row, Skeleton, Space } from 'antd'
import { useSelector } from 'react-redux'
import { FiPlus } from 'react-icons/fi'
import { getSummary } from '@/apis/moneyAPI'
import TransactionModal from '@/components/TransactionModal'
import TransactionRow from '@/components/TransactionRow'
import useLookups from '@/components/useLookups'
import { ACCOUNT_TYPES, formatMoney } from '@/utils/format'
import styles from '@/styles/dashboard.module.css'

const ReactECharts = dynamic(() => import('echarts-for-react'), { ssr: false })

const CHART_FONT = { fontFamily: 'Instrument Sans', color: '#5f7570' }

function Panel({ title, link, children }) {
  return (
    <section className={styles.panel}>
      <div className={styles.panelHead}>
        <h2 className={styles.panelTitle}>{title}</h2>
        {link}
      </div>
      {children}
    </section>
  )
}

/** Where this month's income went: spent, and what is left of it. */
function MonthFlow({ summary, month, money }) {
  const income = Number(summary.monthIncome)
  const expense = Number(summary.monthExpense)
  const base = Math.max(income, expense) || 1
  const spentPct = (expense / base) * 100
  const keptPct = Math.max(income - expense, 0) / base * 100
  const isCurrent = month.isSame(dayjs(), 'month')

  return (
    <section className={styles.flow} aria-label="Month summary">
      <div className={styles.flowTop}>
        <div>
          <div className={styles.flowLeftLabel}>
            {summary.monthNet < 0 ? 'Overspent' : 'Left over'} {isCurrent ? 'this month' : `in ${month.format('MMMM')}`}
          </div>
          <div className={`${styles.flowLeft} ${summary.monthNet < 0 ? styles.negative : ''}`}>
            {money(Math.abs(summary.monthNet))}
          </div>
        </div>
        <div className={styles.flowBalance}>
          <div className={styles.flowLeftLabel}>Across all accounts</div>
          <div className="money" style={{ fontSize: 24, fontWeight: 600, color: '#fff' }}>
            {money(summary.totalBalance)}
          </div>
        </div>
      </div>
      <div className={styles.flowBar} role="img" aria-label={`Spent ${money(expense)} of ${money(income)} earned`}>
        <div className={styles.flowSpent} style={{ width: `${spentPct}%` }} />
        <div className={styles.flowKept} style={{ width: `${keptPct}%` }} />
      </div>
      <div className={styles.flowLegend}>
        <span className={styles.flowItem}>
          <span className={styles.swatch} style={{ background: 'var(--marigold)' }} />
          Earned <strong>{money(income)}</strong>
        </span>
        <span className={styles.flowItem}>
          <span className={styles.swatch} style={{ background: 'var(--expense-color)' }} />
          Spent <strong>{money(expense)}</strong>
        </span>
      </div>
    </section>
  )
}

export default function Dashboard() {
  const { message } = App.useApp()
  const currency = useSelector((s) => s.auth.user?.currency)
  const { accounts, categories, reload: reloadLookups } = useLookups()
  const [month, setMonth] = useState(dayjs())
  const [summary, setSummary] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)

  const load = useCallback(async () => {
    try {
      setSummary(await getSummary(month.year(), month.month() + 1))
    } catch (e) {
      message.error(e.message)
    }
  }, [month, message])

  useEffect(() => {
    load()
  }, [load])

  const money = (v) => formatMoney(v, currency)

  const trendOption = summary && {
    textStyle: CHART_FONT,
    tooltip: { trigger: 'axis', valueFormatter: money },
    legend: { bottom: 0, icon: 'circle', textStyle: CHART_FONT },
    grid: { left: 4, right: 4, top: 12, bottom: 36, containLabel: true },
    xAxis: {
      type: 'category',
      data: summary.trend.map((p) => dayjs(p.month + '-01').format('MMM')),
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#dce6e1' } },
    },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#eef3f0' } } },
    series: [
      { name: 'Earned', type: 'bar', data: summary.trend.map((p) => p.income), itemStyle: { color: '#f2b33d', borderRadius: [4, 4, 0, 0] }, barMaxWidth: 18, barGap: '20%' },
      { name: 'Spent', type: 'bar', data: summary.trend.map((p) => p.expense), itemStyle: { color: '#d1495b', borderRadius: [4, 4, 0, 0] }, barMaxWidth: 18 },
    ],
  }

  const categoryOption = summary && {
    textStyle: CHART_FONT,
    tooltip: { trigger: 'item', valueFormatter: money },
    legend: { bottom: 0, type: 'scroll', icon: 'circle', textStyle: CHART_FONT },
    series: [
      {
        type: 'pie',
        radius: ['58%', '80%'],
        center: ['50%', '44%'],
        padAngle: 2,
        itemStyle: { borderRadius: 4 },
        label: { show: false },
        data: summary.expenseByCategory.map((c) => ({ name: c.name, value: c.amount, itemStyle: { color: c.color } })),
      },
    ],
  }

  return (
    <Space direction="vertical" size={20} style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <DatePicker
          picker="month"
          value={month}
          onChange={(v) => v && setMonth(v)}
          allowClear={false}
          format="MMMM YYYY"
          aria-label="Month"
          style={{ width: 180 }}
        />
        <Button
          icon={<FiPlus />}
          onClick={() => setModalOpen(true)}
          style={{ background: 'var(--marigold)', borderColor: 'var(--marigold)', color: 'var(--ink)', fontWeight: 600 }}
        >
          Add transaction
        </Button>
      </div>

      {!summary ? (
        <Skeleton active paragraph={{ rows: 8 }} />
      ) : (
        <>
          <MonthFlow summary={summary} month={month} money={money} />

          <Row gutter={[16, 16]}>
            <Col xs={24} lg={14}>
              <Panel title="Earned and spent, last 6 months">
                <ReactECharts option={trendOption} style={{ height: 280 }} notMerge />
              </Panel>
            </Col>
            <Col xs={24} lg={10}>
              <Panel title={`Spending in ${month.format('MMMM')}`}>
                {summary.expenseByCategory.length ? (
                  <ReactECharts option={categoryOption} style={{ height: 280 }} notMerge />
                ) : (
                  <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Nothing spent this month" style={{ padding: '70px 0' }} />
                )}
              </Panel>
            </Col>
          </Row>

          <Row gutter={[16, 16]}>
            <Col xs={24} lg={14}>
              <Panel title="Latest activity" link={<Link className={styles.panelLink} href="/transactions">All transactions</Link>}>
                {summary.recent.length ? (
                  summary.recent.map((t) => <TransactionRow key={t.id} tx={t} currency={currency} />)
                ) : (
                  <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Add your first transaction to see it here" />
                )}
              </Panel>
            </Col>
            <Col xs={24} lg={10}>
              <Panel title="Accounts" link={<Link className={styles.panelLink} href="/accounts">Manage</Link>}>
                {accounts.length ? (
                  accounts.map((a) => (
                    <div key={a.id} className={styles.txRow}>
                      <div className={styles.txMain}>
                        <div className={styles.txTitle}>{a.name}</div>
                        <div className={styles.txMeta}>{ACCOUNT_TYPES.find((t) => t.value === a.type)?.label}</div>
                      </div>
                      <strong className={`money ${a.balance < 0 ? 'amount-expense' : ''}`}>{money(a.balance)}</strong>
                    </div>
                  ))
                ) : (
                  <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={<Link href="/accounts">Add your first account</Link>} />
                )}
              </Panel>
            </Col>
          </Row>
        </>
      )}

      <TransactionModal
        open={modalOpen}
        accounts={accounts}
        categories={categories}
        onClose={() => setModalOpen(false)}
        onSaved={() => {
          setModalOpen(false)
          load()
          reloadLookups()
        }}
      />
    </Space>
  )
}

Dashboard.title = 'Overview'
