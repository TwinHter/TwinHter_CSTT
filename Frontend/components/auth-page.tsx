import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { isAxiosError } from "axios";
import { toast } from "sonner";
import { ArrowLeft, BookOpen, Loader2, Lock, Mail, User } from "lucide-react";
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
    LanguageToggle,
    SegmentedTabs,
    ThemeToggle,
    type SegmentedTabOption,
} from "./common";
import { useAuth } from "../contexts/auth-context";
import { MESSAGES, resolveApiErrorMessage } from "../lib/messages";

type AuthMode = "login" | "register";

export interface AuthPageProps {
    initialMode?: AuthMode;
    onBackToLanding?: () => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthPage({
    initialMode = "login",
    onBackToLanding,
}: AuthPageProps) {
    const { t } = useTranslation();
    const { login, register } = useAuth();

    const authTabs: readonly SegmentedTabOption<AuthMode>[] = [
        { value: "login", label: t("auth.loginTab") },
        { value: "register", label: t("auth.registerTab") },
    ];

    const [mode, setMode] = useState<AuthMode>(initialMode);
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

            {/* Back to Landing Button */}
            {onBackToLanding && (
                <div className="absolute top-4 left-4 z-10">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={onBackToLanding}
                        className="gap-1.5 rounded-xl text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        <span>{t("auth.backToLanding")}</span>
                    </Button>
                </div>
            )}

            {/* Compact Language & Theme Controls */}
            <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
                <LanguageToggle className="rounded-xl shadow-sm" />
                <ThemeToggle className="rounded-xl shadow-sm" />
            </div>

            <div className="relative z-10 w-full max-w-md space-y-6">
                {/* Brand header */}
                <div className="space-y-2 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-brand-accent text-primary-foreground shadow-md">
                        <BookOpen className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">
                        {t("nav.brand")}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {t("auth.tagline")}
                    </p>
                </div>

                <Card className="border-border bg-card shadow-xl">
                    <CardHeader className="space-y-4">
                        {/* Segmented mode tabs */}
                        <SegmentedTabs
                            options={authTabs}
                            value={mode}
                            onChange={switchMode}
                            ariaLabel={t("auth.tabsLabel")}
                            disabled={isSubmitting}
                            className="w-full"
                        />

                        <div>
                            <CardTitle className="text-lg">
                                {mode === "login"
                                    ? t("auth.loginTitle")
                                    : t("auth.registerTitle")}
                            </CardTitle>
                            <CardDescription className="mt-1">
                                {mode === "login"
                                    ? t("auth.loginDesc")
                                    : t("auth.registerDesc")}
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
                                    label={t("auth.identifierLabel")}
                                >
                                    <IconInput
                                        id="login-identifier"
                                        type="text"
                                        autoComplete="username"
                                        placeholder={t(
                                            "auth.identifierPlaceholder"
                                        )}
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
                                        label={t("auth.usernameLabel")}
                                    >
                                        <IconInput
                                            id="register-username"
                                            type="text"
                                            autoComplete="username"
                                            placeholder={t(
                                                "auth.usernamePlaceholder"
                                            )}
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
                                        label={t("auth.emailLabel")}
                                    >
                                        <IconInput
                                            id="register-email"
                                            type="email"
                                            autoComplete="email"
                                            placeholder={t(
                                                "auth.emailPlaceholder"
                                            )}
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
                                label={t("auth.passwordLabel")}
                            >
                                <IconInput
                                    id="auth-password"
                                    type="password"
                                    autoComplete={
                                        mode === "login"
                                            ? "current-password"
                                            : "new-password"
                                    }
                                    placeholder={t("auth.passwordPlaceholder")}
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
                                    label={t("auth.confirmPasswordLabel")}
                                >
                                    <IconInput
                                        id="register-confirm-password"
                                        type="password"
                                        autoComplete="new-password"
                                        placeholder={t(
                                            "auth.confirmPasswordPlaceholder"
                                        )}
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
                                        <span>{t("auth.submitting")}</span>
                                    </>
                                ) : mode === "login" ? (
                                    t("auth.loginSubmit")
                                ) : (
                                    t("auth.registerSubmit")
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </main>
    );
}
