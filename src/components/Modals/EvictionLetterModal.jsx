import { useState } from 'react'
import { parseISO } from 'date-fns'
import Modal from '../Common/Modal'
import Button from '../Common/Button'
import { toSQLDate } from '../../lib/dateUtils'

/** Asks the move-out deadline and (optional) reason, then hands them to onSubmit to build the eviction letter. */
export default function EvictionLetterModal({ data, onClose, onSubmit }) {
    if (!data) return null
    return <Form key={data.property.id} data={data} onClose={onClose} onSubmit={onSubmit} />
}

function Form({ data, onClose, onSubmit }) {
    const { property, tenant } = data
    const [date, setDate] = useState('')
    const [reason, setReason] = useState('')
    const [busy, setBusy] = useState(false)

    const today = toSQLDate(new Date())
    const valid = Boolean(date) && date >= today

    const submit = async (e) => {
        e.preventDefault()
        if (!valid || busy) return
        setBusy(true)
        await onSubmit({ property, tenant, deadline: parseISO(date), reason })
        setBusy(false)
    }

    return (
        <Modal isOpen onClose={onClose} title="Carta de desalojo" size="sm">
            <form onSubmit={submit} className="space-y-4">
                <p className="text-sm text-gray-600">Para <span className="font-semibold">{tenant.name}</span> · {property.name}</p>
                <div>
                    <label className="accessible-label" htmlFor="evi-date">Fecha límite para entregar el apartamento</label>
                    <input id="evi-date" type="date" min={today} className="accessible-input" value={date} onChange={(e) => setDate(e.target.value)} required autoFocus />
                </div>
                <div>
                    <label className="accessible-label" htmlFor="evi-reason">Motivo (opcional)</label>
                    <textarea id="evi-reason" rows={3} maxLength={300} className="accessible-input" value={reason}
                        onChange={(e) => setReason(e.target.value)} placeholder="Ej. el propietario necesita disponer del apartamento" />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                    <Button type="button" variant="secondary" size="sm" onClick={onClose}>Cancelar</Button>
                    <Button type="submit" size="sm" disabled={!valid || busy}>{busy ? 'Generando...' : 'Generar carta'}</Button>
                </div>
            </form>
        </Modal>
    )
}
