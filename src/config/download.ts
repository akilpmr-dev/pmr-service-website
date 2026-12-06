/**
 * PMR SERVICES desktop installer: official, verified release details.
 *
 * Sources (checked 2026-12-05, read-only):
 * - Owner-confirmed release details (version, file, size, platform, SHA-256, update policy).
 * - GitHub release "v2.3.4" in the public repository pmr-services/pmr-services-releases:
 *   published, not a draft or pre-release, marked "latest"; one asset with this exact file name,
 *   96,137,982 bytes, GitHub-computed digest equal to the SHA-256 below.
 * - Release build info for 2.3.4: same SHA-256 and size; not code-signed.
 * - Installer configuration (electron-builder NSIS): assisted installer, per-user install,
 *   installation folder can be changed, desktop and Start menu shortcuts named "PMR SERVICES".
 *
 * Do NOT change the URL or checksum without verifying the new GitHub release asset first.
 */
export const release = {
  product: "PMR SERVICES",
  version: "2.3.4",
  fileName: "PMR-SERVICES-Setup-2.3.4-x64.exe",
  sizeBytes: 96137982,
  sizeLabel: "About 91.7 MB",
  platform: "Windows 64-bit (x64)",
  host: "Official GitHub Releases",
  downloadUrl:
    "https://github.com/pmr-services/pmr-services-releases/releases/download/v2.3.4/PMR-SERVICES-Setup-2.3.4-x64.exe",
  releasePageUrl: "https://github.com/pmr-services/pmr-services-releases/releases/tag/v2.3.4",
  sha256: "078A3289037071477441ED8DCB04F4EF65D5E67725BFD9F159EC4DC162CC99D9",
  updateType: "Optional update",
  updateNotification: "Notify only",
  codeSigned: false,
} as const;

/** Owner-confirmed supported operating systems. No hardware minimums are published. */
export const supportedOs = ["Windows 10 (64-bit)", "Windows 11 (64-bit)"] as const;

/** Owner-confirmed official installation support (WhatsApp). No other contact details are published. */
export const installSupport = {
  label: "WhatsApp Support",
  display: "+91 93453 04355",
  message: "Hello PMR SERVICE, I need help installing PMR SERVICES 2.3.4.",
  url: "https://wa.me/919345304355?text=Hello%20PMR%20SERVICE%2C%20I%20need%20help%20installing%20PMR%20SERVICES%202.3.4.",
} as const;
