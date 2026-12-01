// src/shared/auth/AuthContext.tsx
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { profileApi } from '../../features/profile/api'
import { authApi, type AuthPayload, type LoginInput, type RegisterInput } from '../../features/auth/api'
import { hydrateJourneyPassFromProfile } from '../access/contentAccess'
import { AuthContext, type AuthContextValue } from './auth-context'
import { normalizeOrgSubscription, normalizeRole, normalizeTier, type AuthUser } from './types'
import {
  clearSession,
  getRefreshToken,
  getToken,
  isAccessTokenExpired,
  readStoredUser,
  saveSession,
  SESSION_CLEARED_EVENT,
  SESSION_REFRESHED_EVENT,
} from './session'
import { clearReturnTo } from '../router/returnTo'
import { clearAdminDraftsForUser } from '../../features/admin/state'
import { clearHeritageUploadsForUser } from '../../lib/heritageUploadOutbox'
import { clearHeritageDrafts } from '../../lib/heritageStudioDraft'
import { clearPhotoFrameReturnDrafts } from '../../lib/photoFrameReturnDraft'
import {invalidatesStoredSession} from './bootstrapSessionPolicy'

function clearAdminDrafts(userId: string | undefined) {
  if (userId && typeof sessionStorage !== 'undefined') clearAdminDraftsForUser(sessionStorage, userId)
}

function toUser(payload: AuthPayload): AuthUser {
  return {
    id: payload.userId,
    displayName: payload.displayName,
    email: payload.email ?? '',
    role: normalizeRole(payload.role),
    tier: normalizeTier(payload.tier),
    orgId: payload.orgId ?? null,
    orgSubscription: normalizeOrgSubscription(payload.orgSubscription),
    avatarUrl: payload.avatarUrl ?? null,
    emailVerified: payload.emailVerified,
    provider: payload.provider === 'google' ? 'google' : 'local',
  }
}

function profileToUser(profile: {
  id: string
  email: string
  displayName: string
  avatarUrl: string | null
  role?: string
  tier?: string
  orgId?: string | null
  orgName?: string | null
  orgSubscription?: string
  orgRole?: string | null
  emailVerified?: boolean
}): AuthUser {
  return {
    id: profile.id,
    displayName: profile.displayName,
    email: profile.email,
    role: normalizeRole(profile.role),
    tier: normalizeTier(profile.tier),
    orgId: profile.orgId ?? null,
    orgSubscription: normalizeOrgSubscription(profile.orgSubscription),
    orgName: profile.orgName ?? null,
    orgRole: profile.orgRole ?? null,
    avatarUrl: profile.avatarUrl,
    emailVerified: profile.emailVerified,
    provider: 'local',
  }
}

function persistUserSession(next: AuthUser) {
  const token = getToken()
  if (!token) return
  saveSession({
    token,
    refreshToken: getRefreshToken() ?? undefined,
    userId: next.id,
    displayName: next.displayName,
    email: next.email,
    role: next.role,
    tier: next.tier,
    orgId: next.orgId,
    orgSubscription: next.orgSubscription,
    avatarUrl: next.avatarUrl,
    emailVerified: next.emailVerified,
  })
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => readStoredUser())
  const [isLoading, setIsLoading] = useState(() => Boolean(getToken()) && !isAccessTokenExpired())

  const rehydrateFromProfile = useCallback(async () => {
    const token = getToken()
    if (!token || isAccessTokenExpired()) return
    const profile = await profileApi.me()
    hydrateJourneyPassFromProfile(profile.activeVisitSites)
    const next = profileToUser(profile)
    setUser((current) => {
      if (current?.id && current.id !== next.id) clearAdminDrafts(current.id)
      return next
    })
    persistUserSession(next)
  }, [])

  useEffect(() => {
    const onSessionCleared = () => {
      const ownerId = readStoredUser()?.id ?? user?.id
      if (ownerId) void clearHeritageDrafts(ownerId)
      if (ownerId) void clearPhotoFrameReturnDrafts(ownerId)
      setUser(null)
    }
    window.addEventListener(SESSION_CLEARED_EVENT, onSessionCleared)
    return () => window.removeEventListener(SESSION_CLEARED_EVENT, onSessionCleared)
  }, [user?.id])

  useEffect(() => {
    const onSessionRefreshed = () => {
      rehydrateFromProfile().catch(() => undefined)
    }
    window.addEventListener(SESSION_REFRESHED_EVENT, onSessionRefreshed)
    return () => window.removeEventListener(SESSION_REFRESHED_EVENT, onSessionRefreshed)
  }, [rehydrateFromProfile])

  useEffect(() => {
    const token = getToken()
    if (!token || isAccessTokenExpired()) {
      if (token && isAccessTokenExpired()) clearSession()
      setUser(null)
      setIsLoading(false)
      return
    }
    let cancelled = false
    rehydrateFromProfile()
      .catch((error:unknown) => {
        if (cancelled) return
        if (!invalidatesStoredSession(error)) return
        clearSession()
        setUser(null)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [rehydrateFromProfile])

  const storeAuth = (payload: AuthPayload): AuthUser => {
    const accessToken = payload.accessToken ?? payload.token
    const next = toUser(payload)
    const prevId = user?.id
    if (prevId && prevId !== next.id) {
      clearReturnTo()
      clearAdminDrafts(prevId)
    }
    saveSession({
      token: accessToken,
      refreshToken: payload.refreshToken,
      expiresIn: payload.expiresIn,
      refreshExpiresIn: payload.refreshExpiresIn,
      userId: next.id,
      displayName: next.displayName,
      email: next.email,
      role: next.role,
      tier: next.tier,
      orgId: next.orgId,
      orgSubscription: next.orgSubscription,
      avatarUrl: next.avatarUrl,
      emailVerified: next.emailVerified,
    })
    setUser(next)
    return next
  }

  const login = async (input: LoginInput): Promise<AuthUser> => {
    const payload = await authApi.login(input)
    return storeAuth(payload)
  }

  const register = async (input: RegisterInput): Promise<AuthUser> => {
    const payload = await authApi.register(input)
    if (payload.debugVerificationToken) {
      sessionStorage.setItem('timelens_verify_debug_token', payload.debugVerificationToken)
    }
    return storeAuth(payload)
  }

  const loginWithGoogle = async (idToken: string): Promise<AuthUser> => {
    const payload = await authApi.googleLogin(idToken)
    return storeAuth({
      ...payload,
      email: payload.email,
      provider: 'google',
      emailVerified: payload.emailVerified ?? true,
    })
  }

  const logout = () => {
    authApi.logout(getRefreshToken()).catch(() => undefined)
    clearAdminDrafts(user?.id)
    if (user?.id) void clearHeritageUploadsForUser(user.id)
    if (user?.id) void clearHeritageDrafts(user.id)
    if (user?.id) void clearPhotoFrameReturnDrafts(user.id)
    clearSession()
    setUser(null)
  }

  const updateUser = useCallback((patch: Partial<AuthUser>, expectedUserId?: string) => {
    setUser((current) => {
      if (!current || (expectedUserId && current.id !== expectedUserId)) return current
      const next: AuthUser = { ...current, ...patch }
      if (current.id !== next.id) clearAdminDrafts(current.id)
      persistUserSession(next)
      return next
    })
  }, [])

  const value: AuthContextValue = {
    isAuthenticated: Boolean((user ?? readStoredUser()) && getToken()),
    isLoading,
    user,
    login,
    register,
    loginWithGoogle,
    acceptSession: storeAuth,
    logout,
    updateUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
