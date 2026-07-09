import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { auth, googleProvider } from "@/lib/firebase";
import { signInWithPopup } from "firebase/auth";
import { useState } from "react";
import { FaGoogle } from "react-icons/fa"; // Make sure react-icons is installed

export function GoogleAuthButton() {
  const { firebaseLoginMutation } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const idToken = await result.user.getIdToken();
      
      // Send the ID token to our backend for verification and session creation
      firebaseLoginMutation.mutate(idToken);
    } catch (error: any) {
      console.error("Google sign-in error:", error);
      // We will let the mutation handle the toast if the server fails,
      // but if the popup fails, we could handle it here.
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full flex items-center justify-center gap-2"
      onClick={handleGoogleLogin}
      disabled={isLoading || firebaseLoginMutation.isPending}
    >
      <FaGoogle />
      {isLoading || firebaseLoginMutation.isPending ? "Connecting..." : "Continue with Google"}
    </Button>
  );
}
