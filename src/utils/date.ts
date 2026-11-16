/**
 * Utilitário centralizado para formatação e conversão de datas no ToolTrack.
 *
 * Padrões de armazenamento (backend / DynamoDB):
 * - Datas sem hora: string "YYYY-MM-DD"
 * - Instantes: string ISO 8601 UTC completa (new Date().toISOString())
 *
 * Padrões de exibição (frontend):
 * - Datas sem hora: "dd/mm/aaaa"
 * - Instantes (data e hora): "dd/mm/aaaa HH:mm"
 */

const ISO_DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/
const BR_DATE_ONLY_REGEX = /^(\d{2})\/(\d{2})\/(\d{4})$/

/**
 * Formata uma data ISO ("YYYY-MM-DD" ou ISO 8601 datetime) para o padrão brasileiro "dd/mm/aaaa".
 */
export function formatDate(value?: string | null): string {
  if (!value || !value.trim()) return '-'
  const trimmed = value.trim()

  if (BR_DATE_ONLY_REGEX.test(trimmed)) {
    return trimmed
  }

  const isoDateMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (isoDateMatch && ISO_DATE_ONLY_REGEX.test(trimmed)) {
    return `${isoDateMatch[3]}/${isoDateMatch[2]}/${isoDateMatch[1]}`
  }

  const parsed = new Date(trimmed)
  if (!Number.isNaN(parsed.getTime())) {
    const day = String(parsed.getDate()).padStart(2, '0')
    const month = String(parsed.getMonth() + 1).padStart(2, '0')
    const year = parsed.getFullYear()
    return `${day}/${month}/${year}`
  }

  if (isoDateMatch) {
    return `${isoDateMatch[3]}/${isoDateMatch[2]}/${isoDateMatch[1]}`
  }

  return trimmed
}

/**
 * Formata um instante ISO 8601 UTC ("YYYY-MM-DDTHH:mm:ss.sssZ") para "dd/mm/aaaa HH:mm".
 */
export function formatDateTime(value?: string | null): string {
  if (!value || !value.trim()) return '-'
  const trimmed = value.trim()

  if (ISO_DATE_ONLY_REGEX.test(trimmed)) {
    return `${formatDate(trimmed)} 00:00`
  }

  const parsed = new Date(trimmed)
  if (!Number.isNaN(parsed.getTime())) {
    const day = String(parsed.getDate()).padStart(2, '0')
    const month = String(parsed.getMonth() + 1).padStart(2, '0')
    const year = parsed.getFullYear()
    const hours = String(parsed.getHours()).padStart(2, '0')
    const minutes = String(parsed.getMinutes()).padStart(2, '0')
    return `${day}/${month}/${year} ${hours}:${minutes}`
  }

  return trimmed
}

/**
 * Converte uma data digitada em formato brasileiro ("dd/mm/aaaa") ou ISO ("YYYY-MM-DD")
 * para o formato ISO sem hora ("YYYY-MM-DD"). Retorna undefined se vazio ou inválido.
 */
export function parseBrDateToIso(input?: string | null): string | undefined {
  if (!input || !input.trim()) return undefined
  const trimmed = input.trim()

  if (ISO_DATE_ONLY_REGEX.test(trimmed)) {
    return trimmed
  }

  const match = trimmed.match(BR_DATE_ONLY_REGEX)
  if (match) {
    const [, day, month, year] = match
    return `${year}-${month}-${day}`
  }

  return undefined
}

/**
 * Verifica se uma string de entrada está em formato válido "dd/mm/aaaa" ou "YYYY-MM-DD".
 */
export function isValidDateInput(input?: string | null): boolean {
  if (!input || !input.trim()) return true
  const iso = parseBrDateToIso(input)
  if (!iso) return false
  const [y, m, d] = iso.split('-').map(Number)
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1900 || y > 2100) return false
  const dt = new Date(Date.UTC(y, m - 1, d))
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  )
}

/**
 * Aplica máscara progressiva "dd/mm/aaaa" a uma string digitada pelo usuário.
 */
export function maskBrDate(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8)
  if (digits.length <= 2) return digits
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`
}

/**
 * Retorna a data atual no formato ISO "YYYY-MM-DD".
 */
export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10)
}

/**
 * Retorna o instante atual no formato ISO 8601 UTC completo.
 */
export function nowIsoDateTime(): string {
  return new Date().toISOString()
}
