import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { z } from "zod";
import { Eye, EyeOff, LogIn, UserPlus, BookOpen, AlertCircle } from "lucide-react";
import { DatallyIcon } from "@/components/DatallyLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { signIn, signUp, type AppUser } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
});
const registerSchema = z.object({
  name: z.string().min(2, "Mínimo 2 caracteres"),
  email: z.string().email("E-mail inválido"),
  institution: z.string().optional(),
  password: z.string().min(6, "Mínimo 6 caracteres"),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, { message: "Senhas não coincidem", path: ["confirmPassword"] });

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

interface LoginPageProps { onLogin: (user: AppUser) => void; }

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [, setLocation] = useLocation();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [serverError, setServerError] = useState("");
  const { toast } = useToast();

  const loginForm = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });
  const registerForm = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  async function handleLogin(data: LoginForm) {
    setLoading(true); setServerError("");
    try {
      const user = await signIn(data.email, data.password);
      toast({ title: `Bem-vindo(a), ${user.name}!`, description: "Login realizado com sucesso." });
      onLogin(user);
      setLocation("/");
    } catch (e: any) {
      const msg = e.message || "Erro de conexão";
      setServerError(
        msg.includes("Invalid login") ? "E-mail ou senha incorretos" :
        msg.includes("Email not confirmed") ? "Confirme seu e-mail antes de entrar" :
        msg
      );
    } finally { setLoading(false); }
  }

  async function handleRegister(data: RegisterForm) {
    setLoading(true); setServerError("");
    try {
      const user = await signUp(data.email, data.password, data.name, data.institution);
      toast({ title: "Conta criada!", description: `Bem-vindo(a), ${user.name}! Boas práticas!` });
      onLogin(user);
      setLocation("/");
    } catch (e: any) {
      const msg = e.message || "Erro de conexão";
      setServerError(
        msg.includes("already registered") ? "Este e-mail já está cadastrado" : msg
      );
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: "linear-gradient(135deg, #0a1628 0%, #0d2340 40%, #0a2233 70%, #071820 100%)" }}>
      {/* Background decorativo Datally */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl" style={{ background: "#2ec4b615" }} />
        <div className="absolute bottom-1/4 right-1/3 w-80 h-80 rounded-full blur-3xl" style={{ background: "#2b7be015" }} />
        <div className="absolute top-2/3 left-1/2 w-64 h-64 rounded-full blur-3xl" style={{ background: "#2ec4b610" }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo Datally */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ background: "linear-gradient(135deg, #2ec4b6, #2b7be0)", boxShadow: "0 0 32px #2ec4b640" }}>
            <DatallyIcon size={38} />
          </div>
          <h1 className="text-2xl font-bold"
            style={{ background: "linear-gradient(90deg,#2ec4b6,#4db6e4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            datally analytics
          </h1>
          <p className="text-sm mt-1" style={{ color: "#4db6e4" }}>Verbas Rescisórias — FACCAT 2026</p>
          <p className="text-slate-400 text-xs mt-0.5">Prática de Processo do Trabalho</p>
        </div>

        <Card className="border-slate-700/50 bg-slate-800/80 backdrop-blur-sm shadow-2xl">
          <CardHeader className="pb-4">
            {/* Tabs Login / Registrar */}
            <div className="flex bg-slate-700/50 rounded-lg p-1 gap-1">
              <button
                onClick={() => { setMode("login"); setServerError(""); }}
                style={mode === "login" ? { background: "linear-gradient(90deg,#2ec4b6,#2b7be0)" } : {}}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-all ${
                  mode === "login"
                    ? "text-white shadow-md"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <LogIn className="w-4 h-4" /> Entrar
              </button>
              <button
                onClick={() => { setMode("register"); setServerError(""); }}
                style={mode === "register" ? { background: "linear-gradient(90deg,#2b7be0,#2ec4b6)" } : {}}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-all ${
                  mode === "register"
                    ? "text-white shadow-md"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <UserPlus className="w-4 h-4" /> Registrar
              </button>
            </div>
            <CardTitle className="text-white text-base mt-4">
              {mode === "login" ? "Acesse sua conta" : "Crie sua conta"}
            </CardTitle>
            <CardDescription className="text-slate-400 text-xs">
              {mode === "login"
                ? "Entre com seu e-mail e senha para continuar"
                : "Registre-se gratuitamente para acessar o sistema"}
            </CardDescription>
          </CardHeader>

          <CardContent>
            {/* Erro do servidor */}
            {serverError && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="flex items-center gap-2 text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 mb-4 text-sm"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                {serverError}
              </motion.div>
            )}

            {/* FORMULÁRIO LOGIN */}
            {mode === "login" && (
              <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
                <div>
                  <Label htmlFor="login-email" className="text-slate-300 text-xs">E-mail</Label>
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="seu@email.com"
                    className="mt-1 bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-blue-500"
                    {...loginForm.register("email")}
                    data-testid="input-login-email"
                  />
                  {loginForm.formState.errors.email && (
                    <p className="text-red-400 text-xs mt-1">{loginForm.formState.errors.email.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="login-password" className="text-slate-300 text-xs">Senha</Label>
                  <div className="relative mt-1">
                    <Input
                      id="login-password"
                      type={showPass ? "text" : "password"}
                      placeholder="••••••••"
                      className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-blue-500 pr-10"
                      {...loginForm.register("password")}
                      data-testid="input-login-password"
                    />
                    <button type="button" onClick={() => setShowPass(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200">
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {loginForm.formState.errors.password && (
                    <p className="text-red-400 text-xs mt-1">{loginForm.formState.errors.password.message}</p>
                  )}
                </div>
                <Button
                  type="submit"
                  className="w-full text-white font-medium border-0"
                  style={{ background: "linear-gradient(90deg,#2ec4b6,#2b7be0)" }}
                  disabled={loading}
                  data-testid="button-login"
                >
                  {loading ? "Entrando..." : (
                    <span className="flex items-center gap-2"><LogIn className="w-4 h-4" /> Entrar</span>
                  )}
                </Button>
              </form>
            )}

            {/* FORMULÁRIO REGISTRO */}
            {mode === "register" && (
              <form onSubmit={registerForm.handleSubmit(handleRegister)} className="space-y-3">
                <div>
                  <Label className="text-slate-300 text-xs">Nome completo</Label>
                  <Input
                    type="text"
                    placeholder="Maria da Silva"
                    className="mt-1 bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-purple-500"
                    {...registerForm.register("name")}
                    data-testid="input-register-name"
                  />
                  {registerForm.formState.errors.name && (
                    <p className="text-red-400 text-xs mt-1">{registerForm.formState.errors.name.message}</p>
                  )}
                </div>
                <div>
                  <Label className="text-slate-300 text-xs">E-mail</Label>
                  <Input
                    type="email"
                    placeholder="seu@email.com"
                    className="mt-1 bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-purple-500"
                    {...registerForm.register("email")}
                    data-testid="input-register-email"
                  />
                  {registerForm.formState.errors.email && (
                    <p className="text-red-400 text-xs mt-1">{registerForm.formState.errors.email.message}</p>
                  )}
                </div>
                <div>
                  <Label className="text-slate-300 text-xs">Instituição (opcional)</Label>
                  <Input
                    type="text"
                    placeholder="Ex: FACCAT"
                    className="mt-1 bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-purple-500"
                    {...registerForm.register("institution")}
                  />
                </div>
                <div>
                  <Label className="text-slate-300 text-xs">Senha</Label>
                  <div className="relative mt-1">
                    <Input
                      type={showPass ? "text" : "password"}
                      placeholder="Mínimo 6 caracteres"
                      className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-purple-500 pr-10"
                      {...registerForm.register("password")}
                      data-testid="input-register-password"
                    />
                    <button type="button" onClick={() => setShowPass(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200">
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {registerForm.formState.errors.password && (
                    <p className="text-red-400 text-xs mt-1">{registerForm.formState.errors.password.message}</p>
                  )}
                </div>
                <div>
                  <Label className="text-slate-300 text-xs">Confirmar senha</Label>
                  <Input
                    type={showPass ? "text" : "password"}
                    placeholder="Repita a senha"
                    className="mt-1 bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-purple-500"
                    {...registerForm.register("confirmPassword")}
                    data-testid="input-register-confirm"
                  />
                  {registerForm.formState.errors.confirmPassword && (
                    <p className="text-red-400 text-xs mt-1">{registerForm.formState.errors.confirmPassword.message}</p>
                  )}
                </div>
                <Button
                  type="submit"
                  className="w-full text-white font-medium border-0"
                  style={{ background: "linear-gradient(90deg,#2b7be0,#2ec4b6)" }}
                  disabled={loading}
                  data-testid="button-register"
                >
                  {loading ? "Criando conta..." : (
                    <span className="flex items-center gap-2"><UserPlus className="w-4 h-4" /> Criar conta gratuita</span>
                  )}
                </Button>
              </form>
            )}

            {/* Footer */}
            <div className="mt-4 pt-4 border-t border-slate-700/50 flex items-center justify-center gap-2 text-xs" style={{ color: "#4db6e470" }}>
              <BookOpen className="w-3 h-3" />
              Prática de Processo do Trabalho 2026/1
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-slate-600 text-xs mt-4">
          Desenvolvido por{" "}
          <span className="font-semibold" style={{ background: "linear-gradient(90deg,#2ec4b6,#2b7be0)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Datally Analytics</span>
          {" "}&middot;{" "}
          <a href="https://www.perplexity.ai/computer" target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-400">Perplexity Computer</a>
        </p>
      </motion.div>
    </div>
  );
}
