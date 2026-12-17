import { useCallback, useEffect, useState } from 'react'
import { App } from 'antd'
import { getAccounts, getCategories } from '@/apis/moneyAPI'

/** Accounts and categories, which most screens need for forms and filters. */
export default function useLookups() {
  const { message } = App.useApp()
  const [accounts, setAccounts] = useState([])
  const [categories, setCategories] = useState([])

  const reload = useCallback(async () => {
    try {
      const [a, c] = await Promise.all([getAccounts(), getCategories()])
      setAccounts(a)
      setCategories(c)
    } catch (e) {
      message.error(e.message)
    }
  }, [message])

  useEffect(() => {
    reload()
  }, [reload])

  return { accounts, categories, reload }
}
