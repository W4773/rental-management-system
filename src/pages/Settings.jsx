import { useState } from 'react'
import InvoiceSettings from '../components/Settings/InvoiceSettings'
import LetterSettings from '../components/Settings/LetterSettings'
import ChargesSettings from '../components/Settings/ChargesSettings'
import TeamSection from '../components/Settings/TeamSection'
import ErrorLogSettings from '../components/Settings/ErrorLogSettings'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import { useApp } from '../contexts/AppContext'

const TABS = [
    { id: 'account', label: 'Cuenta' },
    { id: 'invoice', label: 'Factura' },
    { id: 'letter', label: 'Carta de cobro' },
    { id: 'increase', label: 'Carta de aumento' },
    { id: 'eviction', label: 'Carta de desalojo' },
    { id: 'charges', label: 'Cargos' },
    { id: 'team', label: 'Equipo' },
    { id: 'errors', label: 'Registro de errores' },
]

export default function Settings() {
    const { user } = useAuth()
    const [activeTab, setActiveTab] = useState('account')
    const [formData, setFormData] = useState({
        name: user?.user_metadata?.name || user?.email?.split('@')[0] || '',
        email: user?.email || '',
        newPassword: '',
        confirmPassword: ''
    })
    const [loading, setLoading] = useState(false)
    const { toast: toastApi } = useApp()
    const showToast = (msg, type) => toastApi.showToast(msg, type)

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
            showToast('Las contraseñas no coinciden', 'error')
            return
        }
        setLoading(true)
        try {
            const updateData = {}
            if (formData.newPassword) updateData.password = formData.newPassword
            if (formData.email !== user?.email) updateData.email = formData.email
            if (updateData.password || updateData.email) {
                const { error } = await supabase.auth.updateUser(updateData)
                if (error) throw error
            }
            showToast('Configuración actualizada exitosamente', 'success')
            setFormData({ ...formData, newPassword: '', confirmPassword: '' })
        } catch (error) {
            showToast(error.message || 'Error al actualizar configuración', 'error')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div>
            <main className={`${['letter', 'increase', 'eviction'].includes(activeTab) ? 'max-w-6xl' : 'max-w-4xl'} mx-auto w-full`}>
                <h1 className="text-xl font-bold text-ink mb-4">Configuración</h1>

                {/* Tabs */}
                <div className="flex gap-1 md:gap-2 overflow-x-auto scrollbar-none border-b-2 border-gray-200 mb-4 md:mb-6">
                    {TABS.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-3 md:px-5 py-3 font-semibold text-base md:text-[18px] whitespace-nowrap shrink-0 border-b-4 transition ${
                                activeTab === tab.id
                                    ? 'border-brand-500 text-brand-700'
                                    : 'border-transparent text-gray-600 hover:text-gray-900'
                            }`}
                            style={{ minHeight: '48px' }}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-4 md:p-8">
                    {activeTab === 'account' && (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <h3 className="text-[20px] font-bold text-gray-900 mb-2">Datos de la Cuenta</h3>
                            <div>
                                <label className="accessible-label">Nombre de Usuario</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="accessible-input"
                                    placeholder="Tu nombre"
                                />
                            </div>
                            <div>
                                <label className="accessible-label">Correo Electrónico</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="accessible-input"
                                    placeholder="tucorreo@ejemplo.com"
                                />
                            </div>
                            <div className="border-t-2 border-gray-200 pt-6">
                                <h4 className="text-[18px] font-bold text-gray-900 mb-4">Cambiar Contraseña</h4>
                                <div className="space-y-4">
                                    <div>
                                        <label className="accessible-label">Nueva Contraseña</label>
                                        <input
                                            type="password"
                                            name="newPassword"
                                            value={formData.newPassword}
                                            onChange={handleChange}
                                            className="accessible-input"
                                            placeholder="Dejar vacío para no cambiar"
                                        />
                                    </div>
                                    <div>
                                        <label className="accessible-label">Confirmar Contraseña</label>
                                        <input
                                            type="password"
                                            name="confirmPassword"
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                            className="accessible-input"
                                            placeholder="Repetir nueva contraseña"
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="pt-2">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="bg-brand-600 text-white font-semibold px-6 py-3 rounded-lg hover:bg-brand-700 transition disabled:opacity-50 text-[18px] max-md:w-full"
                                    style={{ minHeight: '48px' }}
                                >
                                    {loading ? 'Guardando...' : 'Guardar Cambios'}
                                </button>
                            </div>
                        </form>
                    )}

                    {activeTab === 'invoice' && (
                        <InvoiceSettings showToast={showToast} />
                    )}

                    {activeTab === 'letter' && <LetterSettings kind="collection" showToast={showToast} />}
                    {activeTab === 'increase' && <LetterSettings kind="increase" showToast={showToast} />}
                    {activeTab === 'eviction' && <LetterSettings kind="eviction" showToast={showToast} />}

                    {activeTab === 'charges' && <ChargesSettings showToast={showToast} />}

                    {activeTab === 'team' && <TeamSection />}

                    {activeTab === 'errors' && <ErrorLogSettings />}
                </div>
            </main>
        </div>
    )
}
