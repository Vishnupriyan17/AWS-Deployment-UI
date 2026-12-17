import dayjs from 'dayjs'
import { FiArrowDownLeft, FiArrowUpRight, FiRepeat } from 'react-icons/fi'
import { formatMoney } from '@/utils/format'
import styles from '@/styles/dashboard.module.css'

const ICONS = { INCOME: <FiArrowDownLeft />, EXPENSE: <FiArrowUpRight />, TRANSFER: <FiRepeat /> }
const SIGN = { INCOME: '+', EXPENSE: '−', TRANSFER: '' }

export const transactionTitle = (t) =>
  t.type === 'TRANSFER' ? `${t.accountName} → ${t.toAccountName}` : t.categoryName

export default function TransactionRow({ tx, currency }) {
  const color = tx.type === 'TRANSFER' ? '#3a6ea5' : tx.categoryColor || '#5f7570'
  return (
    <div className={styles.txRow}>
      <span className={styles.txDot} style={{ background: `${color}26`, color }}>
        {ICONS[tx.type]}
      </span>
      <div className={styles.txMain}>
        <div className={styles.txTitle}>{transactionTitle(tx)}</div>
        <div className={styles.txMeta}>
          {dayjs(tx.date).format('D MMM')}, {tx.type === 'TRANSFER' ? 'transfer' : tx.accountName}
          {tx.note && ` – ${tx.note}`}
        </div>
      </div>
      <span className={`money amount-${tx.type.toLowerCase()}`}>
        {SIGN[tx.type]}
        {formatMoney(tx.amount, currency)}
      </span>
    </div>
  )
}
