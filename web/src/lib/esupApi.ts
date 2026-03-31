/**
 * Client pour les web services REST d'esup-signature (/ws/signrequests).
 * Documentation implicite : contrôleurs Spring du dépôt officiel.
 */

const API_KEY_HEADER = 'x-api-key'

export function getEsupBaseUrl(): string {
  const raw = import.meta.env.VITE_ESUP_BASE_URL
  if (raw && String(raw).trim() !== '') {
    return String(raw).replace(/\/$/, '')
  }
  return '/esup-api'
}

export function buildHeaders(apiKey: string): HeadersInit {
  return { [API_KEY_HEADER]: apiKey }
}

export async function scanSignatureFields(
  apiKey: string,
  file: File,
): Promise<unknown> {
  const fd = new FormData()
  fd.append('multipartFiles', file)
  const res = await fetch(`${getEsupBaseUrl()}/ws/signrequests/scan`, {
    method: 'POST',
    headers: buildHeaders(apiKey),
    body: fd,
  })
  if (!res.ok) {
    throw new Error(`Scan: ${res.status} ${await res.text()}`)
  }
  return res.json()
}

export type CreateSignRequestInput = {
  file: File
  /** EPPN Supann du créateur (obligatoire côté serveur). */
  createByEppn: string
  title?: string
  /** Emails des signataires (API historique encore supportée). */
  recipientEmails: string[]
  signType: 'visa' | 'hiddenVisa' | 'signature'
  /** Si true, envoie la demande aux destinataires. */
  pending?: boolean
  comment?: string
}

export async function createSignRequest(
  apiKey: string,
  input: CreateSignRequestInput,
): Promise<string[]> {
  const fd = new FormData()
  fd.append('multipartFiles', input.file)
  fd.append('createByEppn', input.createByEppn.trim())
  fd.append('json', 'true')
  if (input.title) fd.append('title', input.title)
  for (const email of input.recipientEmails) {
    fd.append('recipientEmails', email.trim())
  }
  fd.append('signType', input.signType)
  if (input.pending !== undefined) {
    fd.append('pending', String(input.pending))
  }
  if (input.comment) fd.append('comment', input.comment)

  const res = await fetch(`${getEsupBaseUrl()}/ws/signrequests/new`, {
    method: 'POST',
    headers: buildHeaders(apiKey),
    body: fd,
  })
  if (!res.ok) {
    throw new Error(`Création: ${res.status} ${await res.text()}`)
  }
  const data: unknown = await res.json()
  if (Array.isArray(data)) {
    return data.map(String)
  }
  if (typeof data === 'string') {
    return data.split(',').map((s) => s.trim())
  }
  throw new Error('Réponse inattendue du serveur')
}

export async function getSignRequestStatus(
  apiKey: string,
  id: string,
): Promise<string> {
  const res = await fetch(
    `${getEsupBaseUrl()}/ws/signrequests/${encodeURIComponent(id)}/status`,
    { headers: buildHeaders(apiKey) },
  )
  if (!res.ok) {
    throw new Error(`Statut: ${res.status} ${await res.text()}`)
  }
  return res.text()
}

export async function downloadLastSignedPdf(
  apiKey: string,
  id: string,
): Promise<Blob> {
  const res = await fetch(
    `${getEsupBaseUrl()}/ws/signrequests/get-last-file/${encodeURIComponent(id)}`,
    { headers: buildHeaders(apiKey) },
  )
  if (!res.ok) {
    throw new Error(`Téléchargement: ${res.status} ${await res.text()}`)
  }
  return res.blob()
}
