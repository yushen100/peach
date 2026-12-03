<!-- translated-from: docs/zh-CN/adr/0184-self-hosted-chatgpt-authorization.md sha256:bf48d7b35823 -->

# ADR-0184: Use a dedicated ChatGPT authorization on a NAS

**English** · [简体中文](../zh-CN/adr/0184-self-hosted-chatgpt-authorization.md)

- Status: Accepted
- Date: 2026-12-01
- Revises: [ADR-0180](0180-ai-library-tasks-and-official-connections.md) (ChatGPT subscription support moves to self-hosted NAS installs, with controlled sharing for devices on a direct private-network connection)

## Context

The loopback callback in [ADR-0180](0180-ai-library-tasks-and-official-connections.md) works for the desktop computer that runs Peach. A browser that opens a NAS and the container run on different hosts, so the browser can't reach the container's loopback address.

## Decision

Desktop Peach connects over SSH to the container the user names. The container provides a persistent host identifier and a random nonce for this authorization, and the desktop browser completes authorization for that host identifier. Desktop Peach passes this round's authorization to the container through standard input on the same SSH connection. The container verifies the signature, audience, expiry, nonce, and usage rights, and saves the connection once a refresh with the issuer succeeds. The NAS handles refreshes. An existing connection must be disconnected explicitly by an administrator before a new one can be moved in. [OpenAI self-hosted authorization guide](https://developers.openai.com/siwc/token-sharing-open-source/self-hosted-vms)

## Consequences

Subscriptions on Windows, macOS, and Docker are all available to devices on a direct private-network connection. Password mode reuses the registered browser sign-in; in sign-in-free mode, the administrator chooses whether to share the current subscription quota. Device sessions obtained with an API passphrase, other API keys, and public forwarding entry points keep their own access scopes.

The NAS management form in desktop Peach reuses the local OpenSSH keys and confirmed host fingerprints, and calls only the target container's subscription operations. The desktop form can connect, view status, turn sharing on or off, and disconnect. The container CLI keeps the share and disconnect operations. A NAS browser on a direct HTTPS or loopback entry point can also request to manage the existing subscription. The NAS keeps a random credential in an HttpOnly, SameSite=Strict cookie and signs its digest and ten-minute expiry. The administrator approves a pairing code issued by the same NAS from the desktop over SSH, and the NAS stores only the approved browser's digest and expiry time. Management rights last one day, and a newly approved browser replaces the previous one. The authorization doesn't grant general configuration, API keys, or remote command execution.
