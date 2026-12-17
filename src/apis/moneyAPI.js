import { requestBackServer } from '@/api/requestBackServer'
import endpoints from '@/utils/url'

export const signup = (values) =>
  requestBackServer({ method: 'post', url: endpoints.signup, data: values, authRequired: false })
export const login = (values) =>
  requestBackServer({ method: 'post', url: endpoints.login, data: values, authRequired: false })

export const getAccounts = () => requestBackServer({ url: endpoints.accounts })
export const saveAccount = (values, id) =>
  id
    ? requestBackServer({ method: 'put', url: endpoints.updateAccount(id), data: values })
    : requestBackServer({ method: 'post', url: endpoints.createAccount, data: values })
export const deleteAccount = (id) => requestBackServer({ method: 'delete', url: endpoints.deleteAccount(id) })

export const getCategories = () => requestBackServer({ url: endpoints.categories })
export const saveCategory = (values, id) =>
  id
    ? requestBackServer({ method: 'put', url: endpoints.updateCategory(id), data: values })
    : requestBackServer({ method: 'post', url: endpoints.createCategory, data: values })
export const deleteCategory = (id) => requestBackServer({ method: 'delete', url: endpoints.deleteCategory(id) })

export const getTransactions = (params) => requestBackServer({ url: endpoints.transactions, params })
export const getSummary = (year, month) => requestBackServer({ url: endpoints.summary, params: { year, month } })
export const saveTransaction = (values, id) =>
  id
    ? requestBackServer({ method: 'put', url: endpoints.updateTransaction(id), data: values })
    : requestBackServer({ method: 'post', url: endpoints.createTransaction, data: values })
export const deleteTransaction = (id) =>
  requestBackServer({ method: 'delete', url: endpoints.deleteTransaction(id) })
