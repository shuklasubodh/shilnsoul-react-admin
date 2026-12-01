export const prepareUserUpdate = (data, previousData) => {
  const changed = Object.fromEntries(Object.entries(data).filter(([key, value]) => {
    if (key === 'password_hash') return typeof value === 'string' && value.length > 0
    return value !== previousData?.[key]
  }))
  // The admin API normalizes country_code even when it is omitted.
  // Keep it in partial updates to avoid writing an invalid "+" value.
  return { ...changed, country_code: data.country_code ?? previousData?.country_code }
}
