import { useCallback, useState } from 'react'
import {
  createSignRequest,
  downloadLastSignedPdf,
  getEsupBaseUrl,
  getSignRequestStatus,
  scanSignatureFields,
} from './lib/esupApi'
import './App.css'

function App() {
  const [apiKey, setApiKey] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [createByEppn, setCreateByEppn] = useState('')
  const [recipientList, setRecipientList] = useState('')
  const [signType, setSignType] = useState<'visa' | 'signature'>('visa')
  const [pending, setPending] = useState(true)
  const [title, setTitle] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [scanResult, setScanResult] = useState<string | null>(null)
  const [signRequestIds, setSignRequestIds] = useState<string[]>([])
  const [statusId, setStatusId] = useState('')
  const [statusText, setStatusText] = useState<string | null>(null)

  const showError = useCallback((err: unknown) => {
    setMessage(err instanceof Error ? err.message : String(err))
  }, [])

  const handleScan = async () => {
    if (!apiKey.trim() || !file) {
      setMessage('Clé API et fichier requis pour le scan.')
      return
    }
    setBusy(true)
    setMessage(null)
    setScanResult(null)
    try {
      const data = await scanSignatureFields(apiKey.trim(), file)
      setScanResult(JSON.stringify(data, null, 2))
    } catch (e) {
      showError(e)
    } finally {
      setBusy(false)
    }
  }

  const handleCreate = async () => {
    if (!apiKey.trim() || !file || !createByEppn.trim()) {
      setMessage('Clé API, fichier et EPPN créateur sont obligatoires.')
      return
    }
    const emails = recipientList
      .split(/[,;\s]+/)
      .map((s) => s.trim())
      .filter(Boolean)
    if (emails.length === 0) {
      setMessage('Indiquez au moins un email destinataire.')
      return
    }
    setBusy(true)
    setMessage(null)
    setSignRequestIds([])
    try {
      const ids = await createSignRequest(apiKey.trim(), {
        file,
        createByEppn: createByEppn.trim(),
        title: title.trim() || undefined,
        recipientEmails: emails,
        signType,
        pending,
      })
      setSignRequestIds(ids)
      setStatusId(ids[0] ?? '')
      setMessage(`Demande créée : ${ids.join(', ')}`)
    } catch (e) {
      showError(e)
    } finally {
      setBusy(false)
    }
  }

  const handleStatus = async () => {
    if (!apiKey.trim() || !statusId.trim()) {
      setMessage('Clé API et identifiant de demande requis.')
      return
    }
    setBusy(true)
    setStatusText(null)
    try {
      const t = await getSignRequestStatus(apiKey.trim(), statusId.trim())
      setStatusText(t)
    } catch (e) {
      showError(e)
    } finally {
      setBusy(false)
    }
  }

  const handleDownloadPdf = async () => {
    if (!apiKey.trim() || !statusId.trim()) {
      setMessage('Clé API et identifiant de demande requis pour le PDF.')
      return
    }
    setBusy(true)
    try {
      const blob = await downloadLastSignedPdf(apiKey.trim(), statusId.trim())
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `sign-request-${statusId.trim()}.pdf`
      a.click()
      URL.revokeObjectURL(url)
      setMessage('Téléchargement lancé.')
    } catch (e) {
      showError(e)
    } finally {
      setBusy(false)
    }
  }

  const base = getEsupBaseUrl()

  return (
    <div className="app">
      <header className="header">
        <h1>Signature · esup-signature</h1>
        <p className="subtitle">
          Interface web branchée sur les API{' '}
          <code>/ws/signrequests</code> du serveur{' '}
          <a
            href="https://github.com/EsupPortail/esup-signature"
            target="_blank"
            rel="noreferrer"
          >
            EsupPortail/esup-signature
          </a>
          .
        </p>
        <p className="meta">
          Base actuelle : <code>{base}</code>
        </p>
      </header>

      <section className="card">
        <h2>Accès API</h2>
        <p className="hint api-hint">
          Clé d’intégration exigée par esup-signature pour appeler <code>/ws/</code>{' '}
          (en-tête HTTP <code>x-api-key</code>). Ce n’est pas réservé aux universités :
          toute organisation qui héberge l’outil crée ce jeton dans l’administration.
        </p>
        <label className="field">
          <span>Clé API (x-api-key)</span>
          <input
            type="password"
            autoComplete="off"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="À générer dans l’admin : jeton d’accès web service"
          />
        </label>
      </section>

      <section className="card">
        <h2>Document</h2>
        <label className="field">
          <span>Fichier (PDF ou autre format géré par votre instance)</span>
          <input
            type="file"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </label>
        <div className="row">
          <button type="button" disabled={busy} onClick={handleScan}>
            Analyser les champs de signature
          </button>
        </div>
        {scanResult ? (
          <pre className="json-out">{scanResult}</pre>
        ) : null}
      </section>

      <section className="card">
        <h2>Nouvelle demande</h2>
        <label className="field">
          <span>EPPN du créateur (createByEppn)</span>
          <input
            value={createByEppn}
            onChange={(e) => setCreateByEppn(e.target.value)}
            placeholder="identifiant.federation@domaine"
          />
        </label>
        <label className="field">
          <span>Titre (optionnel)</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contrat 2026"
          />
        </label>
        <label className="field">
          <span>Destinataires (emails, séparés par virgule ou espace)</span>
          <textarea
            value={recipientList}
            onChange={(e) => setRecipientList(e.target.value)}
            rows={3}
            placeholder="signataire1@univ.fr, signataire2@univ.fr"
          />
        </label>
        <label className="field inline">
          <span>Type</span>
          <select
            value={signType}
            onChange={(e) =>
              setSignType(e.target.value as 'visa' | 'signature')
            }
          >
            <option value="visa">visa</option>
            <option value="signature">signature</option>
          </select>
        </label>
        <label className="field check">
          <input
            type="checkbox"
            checked={pending}
            onChange={(e) => setPending(e.target.checked)}
          />
          <span>Envoi automatique aux destinataires (pending)</span>
        </label>
        <div className="row">
          <button type="button" disabled={busy} onClick={handleCreate}>
            Créer la demande
          </button>
        </div>
        {signRequestIds.length > 0 ? (
          <p className="ids-out">
            Identifiants :{' '}
            <code>{signRequestIds.join(', ')}</code>
          </p>
        ) : null}
      </section>

      <section className="card">
        <h2>Suivi</h2>
        <label className="field">
          <span>Identifiant de la demande</span>
          <input
            value={statusId}
            onChange={(e) => setStatusId(e.target.value)}
            placeholder="ex. 12345"
          />
        </label>
        <div className="row">
          <button type="button" disabled={busy} onClick={handleStatus}>
            Lire le statut
          </button>
          <button type="button" disabled={busy} onClick={handleDownloadPdf}>
            Télécharger le dernier PDF
          </button>
        </div>
        {statusText != null ? (
          <p className="status-out">
            Statut : <strong>{statusText}</strong>
          </p>
        ) : null}
        <p className="hint">
          Le PDF n’est disponible que lorsque le circuit est suffisamment avancé
          côté serveur ; en cas d’erreur 404 ou 400, vérifiez l’étape et les
          droits du jeton ws.
        </p>
      </section>

      {message ? <p className="toast">{message}</p> : null}
    </div>
  )
}

export default App
