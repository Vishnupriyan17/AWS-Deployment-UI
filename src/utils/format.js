const formatters = {}

export const formatMoney = (value, currency = 'INR') => {
  if (!formatters[currency]) {
    formatters[currency] = new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 2 })
  }
  return formatters[currency].format(Number(value || 0))
}

export const ACCOUNT_TYPES = [
  { value: 'BANK', label: 'Bank' },
  { value: 'CASH', label: 'Cash' },
  { value: 'CARD', label: 'Credit card' },
  { value: 'WALLET', label: 'Wallet' },
  { value: 'SAVINGS', label: 'Savings' },
]

export const TYPE_COLORS = {
  INCOME: 'var(--income-color)',
  EXPENSE: 'var(--expense-color)',
  TRANSFER: 'var(--transfer-color)',
}
