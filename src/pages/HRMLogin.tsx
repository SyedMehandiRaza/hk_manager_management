import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { loginWithCustomToken } from '@/utils/firebaseUtils'
import { useDispatch } from 'react-redux'
import { setUser } from '@/features/slices/userSlice'

export default function HRMLogin() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'error'>('loading')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    const token = searchParams.get("token");

    if (!token) {
      setStatus('error')
      setErrorMsg('No token provided. Please login from your HRM portal.')
      return;
    }

    const autoLogin = async () => {
      try {
        const fullUser = await loginWithCustomToken(token);
        dispatch(setUser(fullUser));
        // clean token from URL
        window.history.replaceState({}, document.title, '/');
        navigate('/');
      } catch (error) {
        console.error('HRM login failed:', error);
        setStatus('error')
        setErrorMsg('Login failed. Token may be expired. Please try again from HRM.')
      }
    };

    autoLogin();
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-purple-50/30">
      {status === 'loading' ? (
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-gray-600 text-sm">Logging you in via HRM...</p>
        </div>
      ) : (
        <div className="text-center space-y-3">
          <p className="text-red-500 font-medium">{errorMsg}</p>
          <a href="/login" className="text-purple-600 text-sm underline">
            Go to manual login
          </a>
        </div>
      )}
    </div>
  )
}