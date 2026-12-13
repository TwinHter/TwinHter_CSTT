import { useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { toast } from "sonner";
import { BookOpen, Loader2, Lock, Mail, User } from "lucide-react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "./ui/card";
import { Button } from "./ui/button";
import {
    FormField,
    IconInput,
    InlineAlert,
    SegmentedTabs,
    ThemeToggle,
    type SegmentedTabOption,
} from "./common";
import { useAuth } from "../contexts/auth-context";
import { MESSAGES, resolveApiErrorMessage } from "../lib/messages";

type AuthMode = "login" | "register";

const AUTH_TABS: readonly SegmentedTabOption<AuthMode>[] = [
    { value: "login", label: "Đăng nhập" },
    { value: "register", label: "Đăng ký" },
];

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
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-10 text-foreground">
            {/* Subtle ambient accents */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-primary/5 blur-3xl"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-brand-accent/5 blur-3xl"
            />

            {/* Compact Theme Toggle */}
            <div className="absolute top-4 right-4 z-10">
                <ThemeToggle className="rounded-xl shadow-sm" />
            </div>

            <div className="relative z-10 w-full max-w-md space-y-6">
                {/* Brand header */}
                <div className="space-y-2 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-brand-accent text-primary-foreground shadow-md">
                        <BookOpen className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">
                        TwinLearn
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Nền tảng học thuật toán và luyện tập thông minh
                    </p>
                </div>

                <Card className="border-border bg-card shadow-xl">
                    <CardHeader className="space-y-4">
                        {/* Segmented mode tabs */}
                        <SegmentedTabs
                            options={AUTH_TABS}
                            value={mode}
                            onChange={switchMode}
                            ariaLabel="Chế độ xác thực"
                            disabled={isSubmitting}
                            className="w-full"
                        />

                        <div>
                            <CardTitle className="text-lg">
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
                                <InlineAlert
                                    variant="destructive"
                                    message={errorMessage}
                                />
                            )}

                            {mode === "login" ? (
                                <FormField
                                    htmlFor="login-identifier"
                                    label="Tên đăng nhập hoặc Email"
                                >
                                    <IconInput
                                        id="login-identifier"
                                        type="text"
                                        autoComplete="username"
                                        placeholder="tên_đăng_nhập hoặc email@example.com"
                                        leftIcon={
                                            <User
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                        }
                                        value={usernameOrEmail}
                                        onChange={(e) =>
                                            setUsernameOrEmail(e.target.value)
                                        }
                                        disabled={isSubmitting}
                                        className="h-10"
                                        required
                                    />
                                </FormField>
                            ) : (
                                <>
                                    <FormField
                                        htmlFor="register-username"
                                        label="Tên đăng nhập"
                                    >
                                        <IconInput
                                            id="register-username"
                                            type="text"
                                            autoComplete="username"
                                            placeholder="nguyen_dev"
                                            leftIcon={
                                                <User
                                                    className="h-4 w-4"
                                                    aria-hidden="true"
                                                />
                                            }
                                            value={username}
                                            onChange={(e) =>
                                                setUsername(e.target.value)
                                            }
                                            disabled={isSubmitting}
                                            className="h-10"
                                            required
                                        />
                                    </FormField>

                                    <FormField
                                        htmlFor="register-email"
                                        label="Email"
                                    >
                                        <IconInput
                                            id="register-email"
                                            type="email"
                                            autoComplete="email"
                                            placeholder="email@example.com"
                                            leftIcon={
                                                <Mail
                                                    className="h-4 w-4"
                                                    aria-hidden="true"
                                                />
                                            }
                                            value={email}
                                            onChange={(e) =>
                                                setEmail(e.target.value)
                                            }
                                            disabled={isSubmitting}
                                            className="h-10"
                                            required
                                        />
                                    </FormField>
                                </>
                            )}

                            <FormField
                                htmlFor="auth-password"
                                label="Mật khẩu"
                            >
                                <IconInput
                                    id="auth-password"
                                    type="password"
                                    autoComplete={
                                        mode === "login"
                                            ? "current-password"
                                            : "new-password"
                                    }
                                    placeholder="Ít nhất 6 ký tự"
                                    leftIcon={
                                        <Lock
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    }
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    disabled={isSubmitting}
                                    className="h-10"
                                    required
                                />
                            </FormField>

                            {mode === "register" && (
                                <FormField
                                    htmlFor="register-confirm-password"
                                    label="Xác nhận mật khẩu"
                                >
                                    <IconInput
                                        id="register-confirm-password"
                                        type="password"
                                        autoComplete="new-password"
                                        placeholder="Nhập lại mật khẩu"
                                        leftIcon={
                                            <Lock
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                        }
                                        value={confirmPassword}
                                        onChange={(e) =>
                                            setConfirmPassword(e.target.value)
                                        }
                                        disabled={isSubmitting}
                                        className="h-10"
                                        required
                                    />
                                </FormField>
                            )}

                            <Button
                                type="submit"
                                variant="brand"
                                disabled={isSubmitting}
                                className="h-10 w-full font-semibold"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2
                                            className="h-4 w-4 animate-spin"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            {mode === "login"
                                                ? "Đang đăng nhập..."
                                                : "Đang tạo tài khoản..."}
                                        </span>
                                    </>
                                ) : mode === "login" ? (
                                    "Đăng nhập"
                                ) : (
                                    "Đăng ký tài khoản"
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </main>
    );
}
