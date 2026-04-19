import { Button } from "@better-t-app/ui/components/button";
import { Input } from "@better-t-app/ui/components/input";
import { Label } from "@better-t-app/ui/components/label";
import { useForm } from "@tanstack/react-form";
import { Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import z from "zod";

import { authClient } from "@/lib/auth-client";

import Loader from "./loader";

const schema = z
  .object({
    name: z.string().min(2, "お名前は2文字以上で入力してください"),
    email: z.email("有効なメールアドレスを入力してください"),
    password: z.string().min(8, "パスワードは8文字以上で入力してください"),
    confirmPassword: z.string().min(8, "確認用パスワードを入力してください"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "パスワードが一致しません",
    path: ["confirmPassword"],
  });

export default function SignUpForm() {
  const navigate = useNavigate();
  const { isPending } = authClient.useSession();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const form = useForm({
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
    onSubmit: async ({ value }) => {
      await authClient.signUp.email(
        { email: value.email, password: value.password, name: value.name },
        {
          onSuccess: () => {
            navigate({ to: "/dashboard" });
            toast.success("アカウントを作成しました");
          },
          onError: (error) => {
            toast.error(error.error.message || "登録に失敗しました");
          },
        },
      );
    },
    validators: { onSubmit: schema },
  });

  if (isPending) return <Loader />;

  const fieldClass =
    "bg-transparent border-0 border-b-2 border-border rounded-none focus-visible:border-primary focus-visible:ring-0 px-0 h-10";
  const labelClass =
    "font-sans text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground";

  return (
    <div className="min-h-[calc(100svh-4rem)] flex items-center justify-center px-4 py-8 bg-surface">
      <div className="w-full max-w-md">
        <div className="bg-surface-lowest rounded-3xl shadow-[0_0_40px_oklch(0.15_0.005_120/0.06)] p-8 sm:p-10">
          <div className="text-center mb-8">
            <h1 className="font-serif text-3xl font-medium text-primary mb-1">新規登録</h1>
            <p className="font-sans text-sm text-muted-foreground">あなただけの花図鑑を作ろう</p>
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); form.handleSubmit(); }}
            className="space-y-6"
          >
            {/* Name */}
            <form.Field name="name">
              {(field) => (
                <div className="space-y-1">
                  <Label htmlFor={field.name} className={labelClass}>お名前</Label>
                  <Input
                    id={field.name} name={field.name} autoComplete="name"
                    value={field.state.value} onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className={fieldClass}
                  />
                  {field.state.meta.errors.map((error) => (
                    <p key={error?.message} className="text-xs text-destructive mt-1">{error?.message}</p>
                  ))}
                </div>
              )}
            </form.Field>

            {/* Email */}
            <form.Field name="email">
              {(field) => (
                <div className="space-y-1">
                  <Label htmlFor={field.name} className={labelClass}>メールアドレス</Label>
                  <Input
                    id={field.name} name={field.name} type="email" autoComplete="email"
                    value={field.state.value} onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className={fieldClass}
                  />
                  {field.state.meta.errors.map((error) => (
                    <p key={error?.message} className="text-xs text-destructive mt-1">{error?.message}</p>
                  ))}
                </div>
              )}
            </form.Field>

            {/* Password */}
            <form.Field name="password">
              {(field) => (
                <div className="space-y-1">
                  <Label htmlFor={field.name} className={labelClass}>パスワード</Label>
                  <div className="relative">
                    <Input
                      id={field.name} name={field.name}
                      type={showPassword ? "text" : "password"} autoComplete="new-password"
                      value={field.state.value} onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      className={`${fieldClass} pr-10`}
                    />
                    <button type="button" onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      aria-label={showPassword ? "パスワードを隠す" : "パスワードを表示する"}>
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {field.state.meta.errors.map((error) => (
                    <p key={error?.message} className="text-xs text-destructive mt-1">{error?.message}</p>
                  ))}
                </div>
              )}
            </form.Field>

            {/* Confirm Password */}
            <form.Field name="confirmPassword">
              {(field) => (
                <div className="space-y-1">
                  <Label htmlFor={field.name} className={labelClass}>パスワード（確認）</Label>
                  <div className="relative">
                    <Input
                      id={field.name} name={field.name}
                      type={showConfirm ? "text" : "password"} autoComplete="new-password"
                      value={field.state.value} onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      className={`${fieldClass} pr-10`}
                    />
                    <button type="button" onClick={() => setShowConfirm((v) => !v)}
                      className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      aria-label={showConfirm ? "パスワードを隠す" : "パスワードを表示する"}>
                      {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {field.state.meta.errors.map((error) => (
                    <p key={error?.message} className="text-xs text-destructive mt-1">{error?.message}</p>
                  ))}
                </div>
              )}
            </form.Field>

            <form.Subscribe selector={(s) => s.isSubmitting}>
              {(isSubmitting) => (
                <Button type="submit" disabled={isSubmitting}
                  className="w-full rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-sans font-semibold h-11 mt-2">
                  {isSubmitting ? "登録中..." : "アカウントを作成"}
                </Button>
              )}
            </form.Subscribe>
          </form>

          <p className="mt-6 text-center font-sans text-sm text-muted-foreground">
            すでにアカウントをお持ちの方は{" "}
            <Link to="/login" className="text-primary underline underline-offset-4 hover:opacity-80 transition-opacity">
              サインイン
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
