import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'
import { UtensilsCrossed, Delete } from 'lucide-react'

export default function LoginPage() {
  const [pin, setPin] = useState('')
  const { loginWithPin, isLoading, error, clearError } = useAuthStore()
  const navigate = useNavigate()

  const handleDigit = useCallback(
    (digit: string) => {
      if (pin.length >= 6) return
      clearError()
      const newPin = pin + digit
      setPin(newPin)

      if (newPin.length >= 4) {
        loginWithPin(newPin).then((success) => {
          if (success) {
            navigate('/pos/tables')
          } else {
            setTimeout(() => setPin(''), 300)
          }
        })
      }
    },
    [pin, loginWithPin, navigate, clearError]
  )

  const handleDelete = useCallback(() => {
    setPin((p) => p.slice(0, -1))
    clearError()
  }, [clearError])

  const handleClear = useCallback(() => {
    setPin('')
    clearError()
  }, [clearError])

  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫']

  return (
    <div className="h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-sm animate-fade-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl mb-4">
            <UtensilsCrossed className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">LezzetPOS</h1>
          <p className="text-gray-500 mt-1">PIN kodunuzu girin</p>
        </div>

        <div className="flex justify-center gap-3 mb-6">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`w-4 h-4 rounded-full transition-all duration-150 ${
                i < pin.length
                  ? 'bg-primary scale-110'
                  : 'bg-gray-200'
              }`}
            />
          ))}
        </div>

        {error && (
          <div className="text-center text-red-500 text-sm mb-4 animate-fade-in">
            {error}
          </div>
        )}

        <div className="grid grid-cols-3 gap-3">
          {digits.map((d) => (
            <button
              key={d}
              disabled={isLoading}
              onClick={() => {
                if (d === 'C') handleClear()
                else if (d === '⌫') handleDelete()
                else handleDigit(d)
              }}
              className={`h-16 rounded-xl text-xl font-semibold transition-all active:scale-95 ${
                d === 'C'
                  ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  : d === '⌫'
                    ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    : 'bg-gray-50 text-gray-900 hover:bg-gray-100 active:bg-primary active:text-white'
              } disabled:opacity-50`}
            >
              {d === '⌫' ? <Delete className="w-5 h-5 mx-auto" /> : d}
            </button>
          ))}
        </div>

        {isLoading && (
          <div className="text-center mt-4 text-sm text-gray-500">
            Giriş yapılıyor...
          </div>
        )}
      </div>
    </div>
  )
}
