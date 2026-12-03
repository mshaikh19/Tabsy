const CRED_KEY = "tabsy_biometric_cred";
const ENABLED_KEY = "tabsy_biometric_enabled";
const DEFAULT_THRESHOLD_MINOR = 830000; // ₹8,300

export async function biometricAvailable() {
  try {
    if (!window.PublicKeyCredential || !navigator.credentials) return false;
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

export function biometricEnabled() {
  return localStorage.getItem(ENABLED_KEY) === "true";
}

export function setBiometricEnabled(on) {
  if (on) localStorage.setItem(ENABLED_KEY, "true");
  else {
    localStorage.removeItem(ENABLED_KEY);
    localStorage.removeItem(CRED_KEY);
  }
}

export async function enrollBiometric(user) {
  const credential = await navigator.credentials.create({
    publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      rp: { name: "Tabsy", id: window.location.hostname },
      user: {
        id: crypto.getRandomValues(new Uint8Array(16)),
        name: user?.email || "tabsy-user",
        displayName: user?.name || "Tabsy User",
      },
      pubKeyCredParams: [
        { alg: -7, type: "public-key" },
        { alg: -257, type: "public-key" },
      ],
      authenticatorSelection: {
        authenticatorAttachment: "platform",
        userVerification: "required",
        residentKey: "preferred",
      },
      timeout: 60000,
      attestation: "none",
    },
  });
  localStorage.setItem(
    CRED_KEY,
    JSON.stringify({ id: credential.id, rawId: Array.from(new Uint8Array(credential.rawId)) }),
  );
  setBiometricEnabled(true);
  return credential;
}

export async function verifyBiometric() {
  const stored = JSON.parse(localStorage.getItem(CRED_KEY) || "null");
  if (!stored) return false;
  const assertion = await navigator.credentials.get({
    publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      allowCredentials: [{ id: new Uint8Array(stored.rawId), type: "public-key", transports: ["internal"] }],
      userVerification: "required",
      timeout: 60000,
    },
  });
  return !!assertion;
}

/**
 * Runs a biometric step-up before a payment when enabled and above the threshold.
 * Returns true when the payment may proceed. On devices without biometrics it
 * returns true (the caller should fall back to a device PIN / password).
 */
export async function stepUpIfNeeded(amountMinor, thresholdMinor = DEFAULT_THRESHOLD_MINOR) {
  if (!biometricEnabled()) return true;
  if (amountMinor <= thresholdMinor) return true;
  if (!(await biometricAvailable())) return true;
  try {
    return await verifyBiometric();
  } catch {
    return false;
  }
}