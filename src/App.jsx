import { useState, useEffect } from 'react'
import { supabase } from './supabase'

function App() {
  const [user, setUser] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  // Ichkaridagi yangi xodim uchun state'lar
  const [newEmail, setNewEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [msg, setMsg] = useState('')

  // Todo'lar uchun state'lar
  const [todos, setTodos] = useState([])
  const [title, setTitle] = useState('')

  useEffect(() => {
    const getSession = async () => {
      const { data } = await supabase.auth.getUser()
      if (data.user) {
        setUser(data.user)
        fetchTodos()
      }
    }
    getSession()
  }, [])

  // 1. TIZIMGA KIRISH (LOGIN)
  const handleSignIn = async (e) => {
    e.preventDefault()
    setLoading(true)
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      alert("Xato: " + error.message)
    } else {
      setUser(data.user)
      fetchTodos()
    }
    setLoading(false)
  }

  // 2. YANGI XODIM QO'SHISH (CRM ICHIDA)
  const handleAddNewUser = async (e) => {
    e.preventDefault()
    if (!newEmail || !newPassword) return alert("Email va parolni to'ldiring")
    
    setLoading(true)
    // Bu kod yangi foydalanuvchi yaratadi
    const { error } = await supabase.auth.signUp({
      email: newEmail,
      password: newPassword,
    })

    if (error) {
      setMsg("Xato: " + error.message)
    } else {
      setMsg(`Muvaffaqiyatli! ${newEmail} tizimga qo'shildi.`)
      setNewEmail('')
      setNewPassword('')
    }
    setLoading(false)
  }

  // 3. TODO'LARNI OLISH
  const fetchTodos = async () => {
    const { data } = await supabase
      .from('todos')
      .select('*')
      .order('created_at', { ascending: false })
    setTodos(data || [])
  }

  // 4. TODO QO'SHISH
  const addTodo = async (e) => {
    e.preventDefault()
    if (!title) return
    const { error } = await supabase
      .from('todos')
      .insert([{ title, user_id: user.id }])
    
    if (error) alert(error.message)
    else {
      setTitle('')
      fetchTodos()
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  // --- INTERFEYS: LOGIN QILGAN BO'LSA (DASHBOARD) ---
  if (user) {
    return (
      <div style={{ padding: '30px', fontFamily: 'Arial, sans-serif' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #eee', paddingBottom: '10px' }}>
          <h2>CRM Dashboard 🚀</h2>
          <div>
            <span>{user.email}</span>
            <button onClick={handleLogout} style={{ marginLeft: '15px', background: '#ff4d4d', color: 'white', border: 'none', padding: '8px 12px', cursor: 'pointer', borderRadius: '4px' }}>Chiqish</button>
          </div>
        </header>

        <main style={{ display: 'flex', gap: '40px', marginTop: '30px' }}>
          
          {/* CHAP TOMON: YANGI XODIM QO'SHISH */}
          <section style={{ flex: 1, background: '#f9f9f9', padding: '20px', borderRadius: '8px' }}>
            <h3>➕ Yangi xodim qo'shish</h3>
            <form onSubmit={handleAddNewUser}>
              <input 
                placeholder="Xodim emaili" 
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                style={{ display: 'block', width: '100%', padding: '10px', marginBottom: '10px', boxSizing: 'border-box' }}
              />
              <input 
                type="password"
                placeholder="Xodim paroli (min 6 ta)" 
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                style={{ display: 'block', width: '100%', padding: '10px', marginBottom: '10px', boxSizing: 'border-box' }}
              />
              <button type="submit" disabled={loading} style={{ width: '100%', padding: '10px', background: '#28a745', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px' }}>
                {loading ? 'Yaratilmoqda...' : 'Xodimni ro\'yxatga olish'}
              </button>
            </form>
            {msg && <p style={{ color: 'blue', marginTop: '10px' }}>{msg}</p>}
          </section>

          {/* O'NG TOMON: REJALAR (TODO) */}
          <section style={{ flex: 1.5 }}>
            <h3>📝 Umumiy vazifalar</h3>
            <form onSubmit={addTodo} style={{ marginBottom: '20px' }}>
              <input 
                placeholder="Yangi vazifa..." 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                style={{ padding: '10px', width: '70%', boxSizing: 'border-box' }}
              />
              <button type="submit" style={{ padding: '10px 20px', marginLeft: '10px', cursor: 'pointer' }}>Qo'shish</button>
            </form>

            <ul style={{ listStyle: 'none', padding: 0 }}>
              {todos.map(todo => (
                <li key={todo.id} style={{ background: '#fff', border: '1px solid #ddd', padding: '10px', marginBottom: '8px', borderRadius: '4px' }}>
                  {todo.title}
                </li>
              ))}
            </ul>
          </section>
        </main>
      </div>
    )
  }

  // --- INTERFEYS: LOGIN FORMASI ---
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f0f2f5' }}>
      <div style={{ background: 'white', padding: '40px', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', width: '350px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>CRM Login</h2>
        <form onSubmit={handleSignIn}>
          <input 
            type="email" 
            placeholder="Emailingiz" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ display: 'block', width: '100%', padding: '12px', marginBottom: '15px', boxSizing: 'border-box' }}
            required
          />
          <input 
            type="password" 
            placeholder="Parolingiz" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ display: 'block', width: '100%', padding: '12px', marginBottom: '20px', boxSizing: 'border-box' }}
            required
          />
          <button type="submit" disabled={loading} style={{ width: '100%', padding: '12px', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '16px' }}>
            {loading ? 'Kirilmoqda...' : 'Tizimga kirish'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default App