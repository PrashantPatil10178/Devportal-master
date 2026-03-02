# Authentication Quick Reference

## 🚀 Quick Start

```bash
# Navigate to login
http://localhost:3000/login

# Navigate to register
http://localhost:3000/register
```

## 📱 Pages

| Page | Route | Purpose |
|------|-------|---------|
| Login | `/login` | User authentication |
| Register | `/register` | New account creation |
| Forgot Password | `/forgot-password` | Password reset |

## 🔐 Demo Credentials

```
Email: demo@example.com
Password: demo123
```

## 💻 Code Examples

### Check if User is Logged In

```typescript
import { useAuth } from '@/hooks/use-auth'

function MyComponent() {
  const { user, isAuthenticated } = useAuth()
  
  if (!isAuthenticated) {
    return <div>Please log in</div>
  }
  
  return <div>Welcome, {user.email}</div>
}
```

### Login

```typescript
import { useAuth } from '@/hooks/use-auth'
import { useRouter } from 'next/navigation'

function LoginForm() {
  const { login, isLoading, error } = useAuth()
  const router = useRouter()
  
  const handleLogin = async (e) => {
    e.preventDefault()
    try {
      await login(email, password)
      router.push('/')
    } catch (err) {
      // Error is handled by the hook
    }
  }
  
  return (
    <form onSubmit={handleLogin}>
      <input type="email" value={email} onChange={...} />
      <input type="password" value={password} onChange={...} />
      <button disabled={isLoading}>
        {isLoading ? 'Signing in...' : 'Sign In'}
      </button>
      {error && <div>{error}</div>}
    </form>
  )
}
```

### Register

```typescript
import { useAuth } from '@/hooks/use-auth'

function RegisterForm() {
  const { register, isLoading } = useAuth()
  
  const handleRegister = async (e) => {
    e.preventDefault()
    await register({
      email: 'user@example.com',
      password: 'SecurePass123!',
      role: 'developer', // or 'advertiser'
      companyName: 'My Company' // optional
    })
  }
}
```

### Logout

```typescript
import { useAuth } from '@/hooks/use-auth'
import { useRouter } from 'next/navigation'

function LogoutButton() {
  const { logout } = useAuth()
  const router = useRouter()
  
  const handleLogout = () => {
    logout()
    router.push('/login')
  }
  
  return <button onClick={handleLogout}>Logout</button>
}
```

### Get User Info

```typescript
import { useAuth } from '@/hooks/use-auth'

function UserProfile() {
  const { user } = useAuth()
  
  return (
    <div>
      <p>Email: {user?.email}</p>
      <p>Role: {user?.role}</p>
      <p>Company: {user?.companyName}</p>
      <p>API Key: {user?.apiKey}</p>
    </div>
  )
}
```

### Protect a Page

```typescript
'use client'

import { useAuth } from '@/hooks/use-auth'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function ProtectedPage() {
  const { isAuthenticated } = useAuth()
  const router = useRouter()
  
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
    }
  }, [isAuthenticated, router])
  
  if (!isAuthenticated) {
    return <div>Loading...</div>
  }
  
  return <div>Protected content</div>
}
```

### Check User Role

```typescript
import { useAuth } from '@/hooks/use-auth'

function AdminPanel() {
  const { user } = useAuth()
  
  if (user?.role !== 'admin') {
    return <div>Access denied</div>
  }
  
  return <div>Admin panel</div>
}
```

## 🎨 UI Components

### Login Button

```typescript
<Button onClick={() => router.push('/login')}>
  Sign In
</Button>
```

### Register Button

```typescript
<Button variant="outline" onClick={() => router.push('/register')}>
  Create Account
</Button>
```

### Logout Button

```typescript
<Button variant="ghost" onClick={handleLogout}>
  <LogOut className="mr-2 h-4 w-4" />
  Sign Out
</Button>
```

### User Menu

```typescript
<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="ghost" size="icon">
      <User className="h-4 w-4" />
    </Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuLabel>{user?.email}</DropdownMenuLabel>
    <DropdownMenuSeparator />
    <DropdownMenuItem onClick={() => router.push('/profile')}>
      Profile
    </DropdownMenuItem>
    <DropdownMenuItem onClick={handleLogout}>
      Logout
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

## 🔧 Configuration

### Environment Variables

```bash
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

### Middleware Configuration

The middleware automatically protects all routes except:
- `/login`
- `/register`
- `/forgot-password`
- Static files
- API routes

## 📊 Auth State

The auth state is managed by Zustand and includes:

```typescript
interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  
  // Actions
  login: (email: string, password: string) => Promise<void>
  register: (data: RegisterRequest) => Promise<void>
  logout: () => void
  refreshUser: () => Promise<void>
  clearError: () => void
}
```

## 🎯 User Object

```typescript
interface User {
  id: string
  email: string
  role: 'admin' | 'advertiser' | 'developer'
  companyName?: string
  apiKey: string
  isActive: boolean
  createdAt: string
  lastLogin?: string
}
```

## ⚠️ Error Handling

### Display Errors

```typescript
const { error } = useAuth()

{error && (
  <Alert variant="destructive">
    <AlertDescription>{error}</AlertDescription>
  </Alert>
)}
```

### Clear Errors

```typescript
const { clearError } = useAuth()

// Clear error when user starts typing
<Input onChange={() => clearError()} />
```

### Toast Notifications

```typescript
import { toast } from 'sonner'

// Success
toast.success('Login successful!')

// Error
toast.error('Login failed')

// Info
toast.info('Please check your email')
```

## 🔄 Loading States

```typescript
const { isLoading } = useAuth()

<Button disabled={isLoading}>
  {isLoading ? (
    <>
      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      Loading...
    </>
  ) : (
    'Submit'
  )}
</Button>
```

## 🎨 Styling

All auth pages use:
- Tailwind CSS
- shadcn/ui components
- Lucide React icons
- CSS variables from `globals.css`
- Dark mode support

## 📱 Responsive Design

All auth pages are fully responsive:
- Mobile: Single column, full width
- Tablet: Centered with max-width
- Desktop: Centered with max-width

## 🔒 Security

### Password Requirements
- Minimum 8 characters
- Must match confirmation
- Hidden by default

### Token Storage
- Stored in localStorage
- Automatically included in API requests
- Cleared on logout

### API Key
- Never exposed in UI
- Only shown once on registration
- Can be regenerated

## 🐛 Common Issues

### Issue: Not redirecting after login
```typescript
// Make sure to use router.push()
const router = useRouter()
await login(email, password)
router.push('/')
```

### Issue: User not persisting
```typescript
// Check localStorage
console.log(localStorage.getItem('auth-storage'))
```

### Issue: API calls failing
```typescript
// Check environment variable
console.log(process.env.NEXT_PUBLIC_API_URL)
```

## 📚 Related Files

- `hooks/use-auth.ts` - Auth hook
- `lib/api-client-v2.ts` - API client
- `types/api.ts` - TypeScript types
- `middleware.ts` - Route protection
- `components/dashboard-topbar.tsx` - User menu

## 🎯 Next Steps

1. Test login with real backend
2. Test register with real backend
3. Implement password reset
4. Add email verification
5. Add 2FA support

---

**Quick Tip**: Use the demo credentials on the login page to test the flow without a backend!
