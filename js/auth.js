import { auth } from "../APIs/firebase-config.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";
import { showToast } from "./toast.js";
import { isDemoCredentials } from "./demo-account.js";

export function authErrorMessage(error, context = "signup") {
  switch (error?.code) {
    case "auth/weak-password":
      return "Use at least 6 characters for your password.";
    case "auth/email-already-in-use":
      return "This email already has an account. Try signing in instead.";
    case "auth/invalid-email":
      return "Enter a valid email address, like you@example.com.";
    case "auth/user-not-found":
      return "No account exists with this email.";
    case "auth/wrong-password":
      return "That password isn't right. Please try again.";
    case "auth/invalid-credential":
      return "That email and password don't match. Check both and try again.";
    case "auth/too-many-requests":
      return "Too many attempts. Take a short break and try again.";
    case "auth/network-request-failed":
      return "We couldn't connect. Check your internet connection and try again.";
    case "auth/unauthorized-domain":
      return "This website isn't authorised for sign-in yet.";
    default:
      if (context === "reset") return "We couldn't send the reset email right now. Please try again.";
      return context === "signup"
        ? "We couldn't create your account right now. Please try again."
        : "We couldn't sign you in right now. Please try again.";
  }
}

export async function credentialCheck() {
  const email = document.getElementById("signEmail")?.value.trim() || "";
  const pass = document.getElementById("signPassword")?.value || "";
  const passConfirm = document.getElementById("passConfirm")?.value || "";
  const fullName = document.getElementById("fullName")?.value.trim() || "";
  const agreeCheck = document.getElementById("agreeCheck");

  if (!fullName) {
    showToast.warning("Tell us your name so we know what to call you.", {
      title: "Name missing",
    });
    document.getElementById("fullName")?.focus();
    return false;
  }
  if (!email) {
    showToast.warning("Enter your email address to create an account.", {
      title: "Email missing",
    });
    document.getElementById("signEmail")?.focus();
    return false;
  }
  if (pass.length < 6) {
    showToast.warning("Your password needs at least 6 characters.", {
      title: "Password too short",
    });
    document.getElementById("signPassword")?.focus();
    return false;
  }
  if (pass !== passConfirm) {
    showToast.error("The two passwords don't match. Please try again.", {
      title: "Passwords don't match",
    });
    document.getElementById("passConfirm")?.focus();
    return false;
  }
  if (!agreeCheck?.checked) {
    showToast.warning("Please agree to the Terms of Service and Privacy Policy to continue.", {
      title: "One more thing",
    });
    agreeCheck?.focus();
    return false;
  }

  const createBtn = document.getElementById("createAccountBtn");
  const originalText = createBtn?.querySelector("span")?.textContent || createBtn?.textContent || "";
  if (createBtn) {
    createBtn.disabled = true;
    const label = createBtn.querySelector("span");
    if (label) label.textContent = "Creating account…";
    else createBtn.textContent = "Creating account…";
  }

  try {
    await createUserWithEmailAndPassword(auth, email, pass);
    return true;
  } catch (error) {
    console.error("Authentication error:", error);
    showToast.error(authErrorMessage(error, "signup"), {
      title: "Couldn't create account",
    });
    return false;
  } finally {
    if (createBtn) {
      createBtn.disabled = false;
      const label = createBtn.querySelector("span");
      if (label) label.textContent = originalText;
      else createBtn.textContent = originalText;
    }
  }
}

// TO SIGN UP
export async function handleSignUpSubmit(e) {
  if (e && e.preventDefault) e.preventDefault();
  try {
    return await credentialCheck();
  } catch (err) {
    console.error("Sign-up error:", err);
    showToast.error("Something unexpected happened. Please try again.", {
      title: "Sign up failed",
    });
    return false;
  }
}

// TO LOGIN
// Returns { credential, error }. For the public recruiter demo account, a missing
// account is created on the first successful demo login and then signed in.
export async function signInUser(email, password, { allowDemoProvisioning = false } = {}) {
  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    return { credential, error: null };
  } catch (error) {
    const canProvisionDemo = allowDemoProvisioning && isDemoCredentials(email, password);
    const accountNotFoundCodes = [
      "auth/user-not-found",
      "auth/wrong-password",
      "auth/invalid-credential",
      "auth/invalid-login-credentials",
    ];

    if (canProvisionDemo && accountNotFoundCodes.includes(error?.code)) {
      try {
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        return { credential, error: null, provisioned: true };
      } catch (createError) {
        // The email exists, so the prefilled demo password no longer matches it.
        if (createError?.code === "auth/email-already-in-use") {
          return { credential: null, error: { code: "auth/invalid-credential" } };
        }
        return { credential: null, error: createError };
      }
    }

    return { credential: null, error };
  }
}

export function showEnterStatus(status) {
  if (status === "login") {
    showToast.success("You're signed in. Pick a saved place or add a new one to see its forecast.", {
      title: "Welcome back",
    });
  } else if (status === "signup") {
    showToast.success("Your account is ready. Add a place to see your first forecast.", {
      title: "Welcome to Bluehour",
      duration: 5200,
    });
  } else if (status) {
    showToast.info(status);
  }
}
