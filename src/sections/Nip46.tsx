import { Callout } from '../components/Callout';
import { CodeBlock } from '../components/CodeBlock';
import { PageHeader } from '../components/PageHeader';
import { Pill } from '../components/Pill';

const NIP46_CONNECT = `import { generateSecretKey } from "nostr-tools";
import { BunkerSigner, parseBunkerInput } from "nostr-tools/nip46";

// A fresh client/session key for THIS device and sign-in. It is never the member's key.
const sessionSecretKey = generateSecretKey(); // Uint8Array(32)

const bp = await parseBunkerInput(bunkerUrl); // bunker://<pubkey>?relay=…&secret=…
if (!bp) throw new Error("Invalid or unreachable bunker:// URL");

// Verified against nostr-tools 2.10.4: constructor takes the client secret and BunkerPointer.
const signer = new BunkerSigner(sessionSecretKey, bp);
await signer.connect();
const pubkey = await signer.getPublicKey(); // the member's hex pubkey

// Build and sign a NIP-98 HTTP authorization (kind 27235) without ever seeing a private key.
const toHex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");

const toBase64 = (text: string) =>
  typeof Buffer !== "undefined"
    ? Buffer.from(text, "utf8").toString("base64")
    : btoa(unescape(encodeURIComponent(text)));

export async function nip98Authorization(
  method: string,
  url: string,
  bodyText = "",
): Promise<string> {
  const tags: string[][] = [
    ["u", url],
    ["method", method.toUpperCase()],
  ];
  if (bodyText) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(bodyText));
    tags.push(["payload", toHex(new Uint8Array(digest))]);
  }
  // signEvent() sends {"method":"sign_event","params":[event]} over the bunker relay;
  // the signer signs with the member's key and returns the verified event.
  const signed = await signer.signEvent({
    pubkey,
    kind: 27235,
    created_at: Math.floor(Date.now() / 1000),
    tags,
    content: "",
  });
  return "Nostr " + toBase64(JSON.stringify(signed));
}

// Example: authenticated GET with no body.
const url = "https://belfry.example.org/api/v1/me";
const auth = await nip98Authorization("GET", url);
const me = await fetch(url, { headers: { Authorization: auth } });

// Other signer methods exposed by BunkerSigner:
//   signer.signEvent(template), signer.nip44Encrypt(pubkey, plaintext),
//   signer.nip44Decrypt(pubkey, ciphertext), signer.nip04Encrypt/Decrypt, signer.getRelays()
// Close the subscription when your app no longer needs the signer.
await signer.close();`;

const NIP46_METHODS = [
  'connect',
  'get_public_key',
  'sign_event',
  'nip44_encrypt',
  'nip44_decrypt',
  'nip04_encrypt',
  'nip04_decrypt',
  'ping',
  'get_relays',
  'switch_relays (null)',
  'derive_secret (own apps / wallet only)',
];

export function Nip46() {
  return (
    <div className="section">
      <PageHeader
        num="04"
        kicker="NIP-46 & Bunker Protocol"
        title="Remote signing over a bunker:// session."
        lead={
          <>
            Every Sign in with Belfry session ends in a <code>bunker://</code> URL on the bunker relay{' '}
            <code>wss://bunker.&lt;domain&gt;</code>. Connect a fresh client key as the NIP-46 client so
            the member’s signer can sign events on your app’s behalf — without your app ever seeing a
            private key.
          </>
        }
        pills={
          <>
            <Pill tone="lime">bunker:// URL</Pill>
            <Pill tone="neutral">wss://bunker.&lt;domain&gt;</Pill>
            <Pill tone="neutral">BunkerSigner (nostr-tools)</Pill>
            <Pill tone="orange">NIP-98 kind 27235</Pill>
          </>
        }
      />

      <Callout type="info" title="Where the bunker URL comes from">
        <p>
          The token response from <code>/connect/token</code> contains a <code>bunker_url</code> on the
          bunker relay <code>wss://bunker.&lt;domain&gt;</code>. Headless sessions return the same URL
          from <code>/api/v1/session/verify</code>, and DM sessions deliver it as a{' '}
          <code>["bunker", "bunker://…"]</code> gift-wrap message.
        </p>
      </Callout>

      <h2 id="sign-in-nip46">NIP-46 bunker:// remote signing</h2>
      <p>
        The token response contains a <code>bunker://</code> URL on the bunker relay{' '}
        <code>wss://bunker.&lt;domain&gt;</code>. Connect with a fresh client key as the NIP-46 client;
        the signer binds the connection to the first key that connects (or to <code>client_pubkey</code>{' '}
        sent in the token request). Unclaimed connections expire after 600 seconds
        (<code>SIGNER_UNCLAIMED_SECONDS=600</code>).
      </p>
      <CodeBlock
        code={`bunker://<connection pubkey>?relay=wss://bunker.<domain>&secret=...`}
        lang="text"
        title="Bunker URL shape"
      />
      <CodeBlock
        code={NIP46_CONNECT}
        lang="ts"
        title="Complete BunkerSigner (nostr-tools) + NIP-98 signing without a private key"
      />

      <h2 id="sign-in-methods">Signer methods</h2>
      <div className="pill-list">
        {NIP46_METHODS.map((m) => (
          <Pill key={m} tone="neutral">{m}</Pill>
        ))}
      </div>
      <p>
        From then on <code>get_public_key</code> returns the person’s key and <code>sign_event</code>{' '}
        signs with it: what your app publishes is theirs, under <code>xavier@belfry.sh</code>. Outside
        apps cannot have NIP-98 events signed for the belfry’s own hosts. Belfry API calls from an app use
        NIP-98 signed with the member key through this session.
      </p>

      <h2 id="nip46-connection-lifecycle">Connection lifecycle</h2>
      <ul className="check-list">
        <li>
          Use one fresh client/session key per device and sign-in. Never reuse it across people or
          store it as if it were the member’s key.
        </li>
        <li>
          The first <code>connect</code> request claims the unclaimed bunker session; if you passed{' '}
          <code>client_pubkey</code> during token exchange, only that key can claim it.
        </li>
        <li>
          The member can revoke the session from their account page on the belfry. Signing out locally
          means forgetting both the <code>bunker://</code> URL and the client key.
        </li>
        <li>
          Close the NIP-46 subscription when your app no longer needs the signer
          (<code>signer.close()</code>) so the relay connection is released.
        </li>
      </ul>

      <Callout type="warn" title="NIP-98 through the session">
        <p>
          Belfry API calls signed with NIP-98 use kind <strong>27235</strong> with <code>u</code>,{' '}
          <code>method</code> and optional <code>payload</code> tags, encoded as{' '}
          <code>Authorization: Nostr &lt;base64 event&gt;</code>. Sign that event through{' '}
          <code>signer.signEvent()</code> — the member key stays inside the signer.
        </p>
      </Callout>
    </div>
  );
}
