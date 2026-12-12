
export function formatMoney(value) {
  return `₹${(value / 100).toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })}`
}

export function getErrorMessage(error) {
  return error instanceof Error
    ? error.message
    : 'Something went wrong'
}
