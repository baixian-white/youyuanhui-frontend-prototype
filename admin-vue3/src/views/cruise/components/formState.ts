import type { CruiseField } from '../config'

interface ResetCruiseFormDataOptions {
  formData: Record<string, any>
  fields: Pick<CruiseField, 'prop' | 'defaultValue' | 'type' | 'unit' | 'valueFrom'>[]
  row?: Record<string, any>
  formRef?: {
    clearValidate?: () => void
  }
}

const isYuanField = (field: Pick<CruiseField, 'unit'>) => field.unit === 'yuan'

const centsToYuan = (value: any) => {
  if (value == null || value === '') {
    return value
  }
  const amount = Number(value)
  return Number.isNaN(amount) ? value : amount / 100
}

const yuanToCents = (value: any) => {
  if (value == null || value === '') {
    return value
  }
  const amount = Number(value)
  return Number.isNaN(amount) ? value : Math.round(amount * 100)
}

const resolveDefaultValue = (
  field: Pick<CruiseField, 'defaultValue'>,
  row: Record<string, any> | undefined,
  formData: Record<string, any>
) =>
  typeof field.defaultValue === 'function'
    ? field.defaultValue({ row, formData })
    : field.defaultValue

const padDatePart = (value: unknown) => String(value).padStart(2, '0')

const normalizeDateText = (year: unknown, month: unknown, day: unknown) => {
  if (year == null || month == null || day == null) return undefined
  return `${year}-${padDatePart(month)}-${padDatePart(day)}`
}

const normalizeTimeText = (hour: unknown = 0, minute: unknown = 0, second: unknown = 0) =>
  `${padDatePart(hour)}:${padDatePart(minute)}:${padDatePart(second)}`

const formatDateObject = (value: Date, type: CruiseField['type']) => {
  const dateText = normalizeDateText(value.getFullYear(), value.getMonth() + 1, value.getDate())
  if (!dateText) return value
  return type === 'datetime'
    ? `${dateText} ${normalizeTimeText(value.getHours(), value.getMinutes(), value.getSeconds())}`
    : dateText
}

const normalizeCruiseDateValue = (value: any, type?: CruiseField['type']) => {
  if (type !== 'date' && type !== 'datetime') {
    return value
  }
  if (value == null || value === '') {
    return value
  }

  if (typeof value === 'number' && type === 'datetime') {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? value : formatDateObject(date, type)
  }

  if (Array.isArray(value)) {
    const [year, month, day, hour = 0, minute = 0, second = 0] = value
    const dateText = normalizeDateText(year, month, day)
    if (!dateText) return value
    return type === 'datetime' ? `${dateText} ${normalizeTimeText(hour, minute, second)}` : dateText
  }

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return formatDateObject(value, type)
  }

  if (typeof value === 'string') {
    const match = value
      .trim()
      .match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T\s]+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/)
    if (!match) return value
    const [, year, month, day, hour = 0, minute = 0, second = 0] = match
    const dateText = normalizeDateText(year, month, day)
    if (!dateText) return value
    return type === 'datetime' ? `${dateText} ${normalizeTimeText(hour, minute, second)}` : dateText
  }

  return value
}

const parseCruiseDateParts = (value: string) => {
  const match = value
    .trim()
    .match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T\s]+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/)
  if (!match) return undefined
  const [, year, month, day, hour = 0, minute = 0, second = 0] = match
  return {
    year: Number(year),
    month: Number(month),
    day: Number(day),
    hour: Number(hour),
    minute: Number(minute),
    second: Number(second)
  }
}

const toLocalEpochMillis = (value: any) => {
  if (value == null || value === '' || typeof value === 'number') {
    return value
  }
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? value : value.getTime()
  }
  if (Array.isArray(value)) {
    const [year, month, day, hour = 0, minute = 0, second = 0] = value
    if (year == null || month == null || day == null) return value
    return new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second)).getTime()
  }
  if (typeof value === 'string') {
    const parts = parseCruiseDateParts(value)
    if (!parts) return value
    return new Date(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second
    ).getTime()
  }
  return value
}

export const formatCruiseDateValue = (value: any) => {
  if (value == null || value === '') {
    return value
  }

  if (Array.isArray(value)) {
    return normalizeCruiseDateValue(value, value.length > 3 ? 'datetime' : 'date')
  }

  if (value instanceof Date) {
    return normalizeCruiseDateValue(value, 'datetime')
  }

  if (typeof value === 'string') {
    const hasTime = /[T\s]+\d{1,2}:\d{1,2}/.test(value)
    return normalizeCruiseDateValue(value, hasTime ? 'datetime' : 'date')
  }

  return value
}

export const normalizeCruiseSubmitData = (
  data: Record<string, any>,
  fields: Pick<CruiseField, 'prop' | 'type' | 'unit'>[]
) => {
  const result = { ...data }
  fields.forEach((field) => {
    if (!(field.prop in result)) {
      return
    }
    if (isYuanField(field)) {
      result[field.prop] = yuanToCents(result[field.prop])
    } else if (field.type === 'datetime') {
      result[field.prop] = toLocalEpochMillis(result[field.prop])
    } else if (field.type === 'date') {
      result[field.prop] = normalizeCruiseDateValue(result[field.prop], 'date')
    }
  })
  return result
}

export const resetCruiseFormData = ({
  formData,
  fields,
  row,
  formRef
}: ResetCruiseFormDataOptions) => {
  Object.keys(formData).forEach((key) => delete formData[key])
  fields.forEach((field) => {
    const value = row && field.valueFrom
      ? field.valueFrom(row)
      : row?.[field.prop] ?? resolveDefaultValue(field, row, formData) ?? undefined
    formData[field.prop] = isYuanField(field)
      ? centsToYuan(value)
      : normalizeCruiseDateValue(value, field.type)
  })
  if (row?.id != null) {
    formData.id = row.id
  }
  formRef?.clearValidate?.()
}
