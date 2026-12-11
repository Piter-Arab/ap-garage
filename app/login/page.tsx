import { CarFront } from "lucide-react";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-primary px-4 py-10">
      <section className="w-full max-w-sm space-y-6 rounded-2xl border border-subtle bg-elevated p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-strong bg-surface">
            <CarFront className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-primary">
              AP Garage
            </h1>
            <p className="text-sm text-secondary">Zaloguj się do garażu</p>
          </div>
        </div>

        <LoginForm />
      </section>
    </main>
  );
}
