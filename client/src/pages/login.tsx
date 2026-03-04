import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Lock } from "lucide-react";
import logoSrc from "@assets/PIM-PAM_Logo_Transparent_1772526432809.png";

interface LoginProps {
  onAuthenticated: () => void;
}

export default function Login({ onAuthenticated }: LoginProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "pag") {
      sessionStorage.setItem("authenticated", "true");
      onAuthenticated();
    } else {
      setError(true);
      setPassword("");
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ backgroundColor: "#1C2027" }}
    >
      <div className="w-full max-w-sm px-6">
        <div className="flex flex-col items-center gap-8">
          <div className="flex items-center gap-3">
            <img
              src={logoSrc}
              alt="PIM-PAM Logo"
              className="h-12 object-contain"
              data-testid="img-login-logo"
            />
            <div className="flex flex-col leading-tight">
              <span className="text-lg font-semibold" style={{ color: "#ffffff" }}>
                Public Asset Governance
              </span>
              <span className="text-sm -mt-0.5" style={{ color: "#9ca3af" }}>
                Functional Analysis
              </span>
            </div>
          </div>
          <form onSubmit={handleSubmit} className="w-full space-y-4">
            <div className="relative">
              <Lock
                className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
                style={{ color: "#9ca3af" }}
              />
              <Input
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(false);
                }}
                className="pl-10 h-12 text-sm"
                style={{
                  backgroundColor: "#ffffff",
                  borderColor: error ? "#d73a3a" : "#CED3DF",
                  color: "#1C2027",
                }}
                data-testid="input-password"
                autoFocus
              />
            </div>
            {error && (
              <p
                className="text-xs text-center"
                style={{ color: "#d73a3a" }}
                data-testid="text-error"
              >
                Incorrect password. Please try again.
              </p>
            )}
            <Button
              type="submit"
              className="w-full h-12 text-sm font-medium"
              style={{ backgroundColor: "#4345AA" }}
              data-testid="button-login"
            >
              Access Dashboard
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
