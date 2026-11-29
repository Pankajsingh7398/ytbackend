import React from "react";
import { SignIn, SignUp } from "@clerk/react";

export default function AuthPage({ isLogin = true }) {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-4">
      {isLogin ? (
        <SignIn routing="path" path="/login" signUpUrl="/signup" />
      ) : (
        <SignUp routing="path" path="/signup" signInUrl="/login" />
      )}
    </div>
  );
}
