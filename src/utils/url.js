const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8090'

const endpoints = {
  signup: `${BASE_URL}/user/signup`,
  login: `${BASE_URL}/user/login`,
  me: `${BASE_URL}/user/me`,

  accounts: `${BASE_URL}/account/get-all`,
  createAccount: `${BASE_URL}/account/create`,
  updateAccount: (id) => `${BASE_URL}/account/update/${id}`,
  deleteAccount: (id) => `${BASE_URL}/account/${id}`,

  categories: `${BASE_URL}/category/get-all`,
  createCategory: `${BASE_URL}/category/create`,
  updateCategory: (id) => `${BASE_URL}/category/update/${id}`,
  deleteCategory: (id) => `${BASE_URL}/category/${id}`,

  transactions: `${BASE_URL}/transaction/get-all`,
  summary: `${BASE_URL}/transaction/summary`,
  createTransaction: `${BASE_URL}/transaction/create`,
  updateTransaction: (id) => `${BASE_URL}/transaction/update/${id}`,
  deleteTransaction: (id) => `${BASE_URL}/transaction/${id}`,
}

export default endpoints
