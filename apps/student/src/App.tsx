import { Alert, Button, Card, FormField, Input } from "@prepmaster/ui";
import { LogIn } from "lucide-react";
import { strings } from "./strings";

export function App() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <Card className="flex w-full max-w-md flex-col gap-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-section-title font-bold text-white">
            {strings.brandMark}
          </span>
          <div>
            <h1 className="text-section-title text-primary">{strings.appName}</h1>
            <p className="text-meta text-muted">{strings.subtitle}</p>
          </div>
        </div>

        <Alert variant="info">{strings.phaseNotice}</Alert>

        <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
          <FormField label={strings.regNumberLabel} htmlFor="reg-number">
            <Input id="reg-number" placeholder={strings.regNumberPlaceholder} autoComplete="off" />
          </FormField>
          <FormField label={strings.pinLabel} htmlFor="pin">
            <Input id="pin" type="password" placeholder={strings.pinPlaceholder} maxLength={6} />
          </FormField>
          <Button type="submit" disabled>
            <LogIn className="h-4 w-4" aria-hidden="true" />
            {strings.signInButton}
          </Button>
        </form>
      </Card>
    </main>
  );
}
