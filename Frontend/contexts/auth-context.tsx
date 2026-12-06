import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import apiClient from "../lib/axios-client";
import {
    AUTH_LOGOUT_EVENT,
    clearAuthStorage,
    getAccessToken,
    getStoredUser,
    setAuthSession,
    setStoredUser,
    type AuthResponse,
    type AuthUser,
} from "../lib/auth-storage";
import { MESSAGES } from "../lib/messages";

export interface LoginPayload {
    usernameOrEmail: string;
    password: string;
}

export interface RegisterPayload {
    username: string;
    email: string;
    password: string;
}

interface AuthContextValue {
    user: AuthUser | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (payload: LoginPayload) => Promise<void>;
    register: (payload: RegisterPayload) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const queryClient = useQueryClient();
    const [user, setUser] = useState<AuthUser | null>(() => getStoredUser());
    const [isLoading, setIsLoading] = useState<boolean>(() =>
        Boolean(getAccessToken())
    );

    useEffect(() => {
        const token = getAccessToken();
        if (!token) {
            setIsLoading(false);
            return;
        }

        let cancelled = false;

        apiClient
            .get<AuthUser>("/api/auth/me")
            .then((res) => {
                if (cancelled) return;
                setUser(res.data);
                setStoredUser(res.data);
            })
            .catch(() => {
                if (cancelled) return;
                clearAuthStorage();
                setUser(null);
            })
            .finally(() => {
                if (!cancelled) {
                    setIsLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        const handleForceLogout = () => {
            setUser(null);
            queryClient.clear();
        };

        window.addEventListener(AUTH_LOGOUT_EVENT, handleForceLogout);
        return () => {
            window.removeEventListener(AUTH_LOGOUT_EVENT, handleForceLogout);
        };
    }, [queryClient]);

    const login = useCallback(
        async (payload: LoginPayload) => {
            const response = await apiClient.post<AuthResponse>(
                "/api/auth/login",
                payload
            );
            setAuthSession(response.data);
            queryClient.clear();
            setUser(response.data.user);
            toast.success(MESSAGES.auth.loginSuccess);
        },
        [queryClient]
    );

    const register = useCallback(
        async (payload: RegisterPayload) => {
            const response = await apiClient.post<AuthResponse>(
                "/api/auth/register",
                payload
            );
            setAuthSession(response.data);
            queryClient.clear();
            setUser(response.data.user);
            toast.success(MESSAGES.auth.registerSuccess);
        },
        [queryClient]
    );

    const logout = useCallback(async () => {
        if (getAccessToken()) {
            try {
                await apiClient.post("/api/auth/logout");
            } catch {
                // Best-effort server logout
            }
        }
        clearAuthStorage();
        queryClient.clear();
        setUser(null);
        toast.success(MESSAGES.auth.logoutSuccess);
    }, [queryClient]);

    const value = useMemo<AuthContextValue>(
        () => ({
            user,
            isAuthenticated: Boolean(user),
            isLoading,
            login,
            register,
            logout,
        }),
        [user, isLoading, login, register, logout]
    );

    return (
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );
}

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
