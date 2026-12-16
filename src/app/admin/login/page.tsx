import LoginForm from "@/components/admin/LoginForm";

export default function LoginPage() {
  return (
    <section className="mx-auto flex min-h-svh max-w-sm flex-col justify-center gap-6 px-4 py-10">
      <div className="text-center">
        <p className="font-display text-4xl leading-none">LILA</p>
        <p className="mt-2 text-base">Entrar al panel</p>
      </div>
      <LoginForm />
    </section>
  );
}
