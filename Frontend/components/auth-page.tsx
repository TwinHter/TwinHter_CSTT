import { useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { toast } from "sonner";
import {
    AlertCircle,
    BookOpen,
    Loader2,
    Lock,
    Mail,
    User,
} from "lucide-react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { useAuth } from "../contexts/auth-context";
import { MESSAGES, resolveApiErrorMessage } from "../lib/messages";

type AuthMode = "login" | "register";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthPage() {
    const { login, register } = useAuth();
    const [mode, setMode] = useState<AuthMode>("login");
    const [usernameOrEmail, setUsernameOrEmail] = useState("");
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const switchMode = (nextMode: AuthMode) => {
        if (nextMode === mode) return;
        setMode(nextMode);
        setErrorMessage(null);
        setPassword("");
        setConfirmPassword("");
    };

    const validateForm = (): string | null => {
        if (mode === "login") {
            if (!usernameOrEmail.trim()) {
                return MESSAGES.validation.usernameOrEmailRequired;
            }
            if (password.length < 6) {
                return MESSAGES.validation.passwordMinLength;
            }
            return null;
        }

        const trimmedUsername = username.trim();
        if (!trimmedUsername) {
            return MESSAGES.validation.usernameRequired;
        }
        if (trimmedUsername.length < 3 || trimmedUsername.length > 50) {
            return MESSAGES.validation.usernameLength;
        }
        if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
            return MESSAGES.validation.emailInvalid;
        }
        if (password.length < 6) {
            return MESSAGES.validation.passwordMinLength;
        }
        if (password !== confirmPassword) {
            return MESSAGES.validation.passwordMismatch;
        }
        return null;
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMessage(null);

        const validationError = validateForm();
        if (validationError) {
            setErrorMessage(validationError);
            toast.error(validationError);
            return;
        }

        setIsSubmitting(true);
        try {
            if (mode === "login") {
                await login({
                    usernameOrEmail: usernameOrEmail.trim(),
                    password,
                });
            } else {
                await register({
                    username: username.trim(),
                    email: email.trim(),
                    password,
                });
            }
        } catch (err) {
            const msg = resolveApiErrorMessage(
                err,
                mode === "login"
                    ? MESSAGES.auth.loginFailed
                    : MESSAGES.auth.registerFailed
            );
            setErrorMessage(msg);
            const alreadyToasted =
                isAxiosError(err) &&
                (!err.response || err.response.status >= 500);
            if (!alreadyToasted) {
                toast.error(msg);
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/50 px-4 py-10">
            <div className="w-full max-w-md space-y-6">
                {/* Brand header */}
                <div className="text-center space-y-2">
                    <div className="mx-auto w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-md">
                        <BookOpen className="w-6 h-6 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                        TwinLearn
                    </h1>
                    <p className="text-sm text-slate-500">
                        Nền tảng học thuật toán và luyện tập thông minh
                    </p>
                </div>

                <Card className="bg-white/90 backdrop-blur-md border-slate-200/80 shadow-lg">
                    <CardHeader className="space-y-4">
                        {/* Mode tabs */}
                        <div
                            role="tablist"
                            aria-label="Chế độ xác thực"
                            className="grid grid-cols-2 rounded-lg bg-slate-100 p-1"
                        >
                            <button
                                type="button"
                                role="tab"
                                aria-selected={mode === "login"}
                                onClick={() => switchMode("login")}
                                disabled={isSubmitting}
                                className={`rounded-md py-2 text-sm font-medium transition-all ${
                                    mode === "login"
                                        ? "bg-white text-slate-900 shadow-sm"
                                        : "text-slate-600 hover:text-slate-900"
                                }`}
                            >
                                Đăng nhập
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={mode === "register"}
                                onClick={() => switchMode("register")}
                                disabled={isSubmitting}
                                className={`rounded-md py-2 text-sm font-medium transition-all ${
                                    mode === "register"
                                        ? "bg-white text-slate-900 shadow-sm"
                                        : "text-slate-600 hover:text-slate-900"
                                }`}
                            >
                                Đăng ký
                            </button>
                        </div>

                        <div>
                            <CardTitle className="text-lg text-slate-900">
                                {mode === "login"
                                    ? "Chào mừng trở lại"
                                    : "Tạo tài khoản mới"}
                            </CardTitle>
                            <CardDescription className="mt-1">
                                {mode === "login"
                                    ? "Nhập thông tin tài khoản để tiếp tục học tập"
                                    : "Điền thông tin bên dưới để bắt đầu cùng TwinLearn"}
                            </CardDescription>
                        </div>
                    </CardHeader>

                    <CardContent>
                        <form
                            onSubmit={handleSubmit}
                            className="space-y-4"
                            noValidate
                        >
                            {errorMessage && (
                                <div
                                    role="alert"
                                    className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
                                >
                                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                                    <span>{errorMessage}</span>
                                </div>
                            )}

                            {mode === "login" ? (
                                <div className="space-y-2">
                                    <Label htmlFor="login-identifier">
                                        Tên đăng nhập hoặc Email
                                    </Label>
                                    <div className="relative">
                                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                        <Input
                                            id="login-identifier"
                                            type="text"
                                            autoComplete="username"
                                            placeholder="username hoặc email@example.com"
                                            value={usernameOrEmail}
                                            onChange={(e) =>
                                                setUsernameOrEmail(
                                                    e.target.value
                                                )
                                            }
                                            disabled={isSubmitting}
                                            className="pl-9 h-10 bg-white"
                                            required
                                        />
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="space-y-2">
                                        <Label htmlFor="register-username">
                                            Tên đăng nhập
                                        </Label>
                                        <div className="relative">
                                            <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                            <Input
                                                id="register-username"
                                                type="text"
                                                autoComplete="username"
                                                placeholder="nguyen_dev"
                                                value={username}
                                                onChange={(e) =>
                                                    setUsername(e.target.value)
                                                }
                                                disabled={isSubmitting}
                                                className="pl-9 h-10 bg-white"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="register-email">
                                            Email
                                        </Label>
                                        <div className="relative">
                                            <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                            <Input
                                                id="register-email"
                                                type="email"
                                                autoComplete="email"
                                                placeholder="email@example.com"
                                                value={email}
                                                onChange={(e) =>
                                                    setEmail(e.target.value)
                                                }
                                                disabled={isSubmitting}
                                                className="pl-9 h-10 bg-white"
                                                required
                                            />
                                        </div>
                                    </div>
                                </>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="auth-password">Mật khẩu</Label>
                                <div className="relative">
                                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    <Input
                                        id="auth-password"
                                        type="password"
                                        autoComplete={
                                            mode === "login"
                                                ? "current-password"
                                                : "new-password"
                                        }
                                        placeholder="Ít nhất 6 ký tự"
                                        value={password}
                                        onChange={(e) =>
                                            setPassword(e.target.value)
                                        }
                                        disabled={isSubmitting}
                                        className="pl-9 h-10 bg-white"
                                        required
                                    />
                                </div>
                            </div>

                            {mode === "register" && (
                                <div className="space-y-2">
                                    <Label htmlFor="register-confirm-password">
                                        Xác nhận mật khẩu
                                    </Label>
                                    <div className="relative">
                                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                        <Input
                                            id="register-confirm-password"
                                            type="password"
                                            autoComplete="new-password"
                                            placeholder="Nhập lại mật khẩu"
                                            value={confirmPassword}
                                            onChange={(e) =>
                                                setConfirmPassword(
                                                    e.target.value
                                                )
                                            }
                                            disabled={isSubmitting}
                                            className="pl-9 h-10 bg-white"
                                            required
                                        />
                                    </div>
                                </div>
                            )}

                            <Button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full h-10 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium shadow-sm"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        <span>
                                            {mode === "login"
                                                ? "Đang đăng nhập..."
                                                : "Đang tạo tài khoản..."}
                                        </span>
                                    </>
                                ) : mode === "login" ? (
                                    "Đăng nhập"
                                ) : (
                                    "Đăng ký"
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </main>
    );
}
