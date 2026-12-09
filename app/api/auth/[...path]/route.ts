import { isEmailAllowed } from "@/lib/allowed-emails";
import { auth } from "@/lib/auth";
import { pool } from "@/lib/db";
import { demoAccountByEmail, resolveDemoLogin } from "@/lib/demo-account";
import { ensureDemoAccount } from "@/lib/demo-provision";

type Context = { params: Promise<{ path: string[] }> };

export function GET(request: Request, context: Context) {
  return auth().handler().GET(request, context);
}

function originOf(request: Request) {
  return request.headers.get("origin") || request.headers.get("referer")?.split("/").slice(0, 3).join("/") || new URL(request.url).origin;
}

export async function POST(request: Request, context: Context) {
  // Registrace jen pro e-maily z env ALLOWED_EMAILS; přihlášení existujících účtů beze změny.
  const { path } = await context.params;
  if (path.join("/").endsWith("sign-up/email")) {
    const body = await request.clone().json().catch(() => ({}));
    if (!isEmailAllowed(String(body.email ?? ""), process.env.ALLOWED_EMAILS)) {
      return Response.json({ message: "Registrace je jen pro pozvané" }, { status: 403 });
    }
  }
  // Přihlášení jménem demo účtu (např. „fyzioterapeutka.klara“, aliasy „demoN“, „demo“) přeložíme na demo účet; jeho heslo je jen v env DEMO_PASSWORD.
  if (path.join("/").endsWith("sign-in/email")) {
    const body = await request.clone().json().catch(() => ({}));
    const login = resolveDemoLogin(String(body.email ?? ""), String(body.password ?? ""), process.env.DEMO_PASSWORD);
    if (login.email !== body.email) {
      const headers = new Headers(request.headers);
      headers.delete("content-length");
      const demoRequest = () =>
        new Request(request.url, { method: "POST", headers, body: JSON.stringify({ ...body, ...login }) });
      const response = await auth().handler().POST(demoRequest(), context);
      if (response.status !== 401 && response.status !== 403) return response;

      // Pojistka: demo účet chybí nebo nesedí heslo / ověření e-mailu → založit (opravit) a přihlásit znovu.
      const account = demoAccountByEmail(login.email)!;
      const { result, detail } = await ensureDemoAccount({
        account,
        password: login.password,
        authBaseUrl: process.env.NEON_AUTH_BASE_URL!,
        origin: originOf(request),
        query: (sql, params) => pool().query(sql, params),
      }).catch((error: Error) => ({ result: "chyba" as const, detail: error.message }));
      console.log(`demo účet ${account.login}: ${result}${detail ? ` (${detail})` : ""}`);
      if (result === "existuje" || result === "chyba") return response;
      return auth().handler().POST(demoRequest(), context);
    }
  }
  return auth().handler().POST(request, context);
}
