"use client";

import { useFormStatus } from "react-dom";

const CONFIRM =
  "Smazat všechny objednávky, přihlášky fyzioterapeutů a odpovědi po objednávce a nahrát znovu výchozí ukázková data? Hlášení ze zpětné vazby zůstanou.";

/** Tlačítko „Přegenerovat demo data“ s potvrzením; `action` je server action resetDemo (app/admin/actions.ts). */
export function ResetDemoButton({ action }: { action: () => Promise<void> }) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(CONFIRM)) event.preventDefault();
      }}
    >
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="btn">
      {pending ? "Přegenerovávám…" : "Přegenerovat demo data"}
    </button>
  );
}
