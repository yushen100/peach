<!-- translated-from: docs/zh-CN/adr/0129-name-and-logo-policy.md sha256:d444bf6975ad -->

# ADR-0129: The name and logo policy is a separate document, and the source license doesn't change

**English** · [简体中文](../zh-CN/adr/0129-name-and-logo-policy.md)

- Status: Accepted
- Date: 2026-10-28
- Relations: Supplements the license decision in phase 4 of ADR-0023; the license itself doesn't change

## Context

ADR-0023 only settled the source license. The AGPL governs copyright in the code; it doesn't say how the name and icon may be used, and it doesn't stop derived versions from putting affiliate referral links in their descriptions. Peach had never written down conditions for using the name and icon, and it hadn't said whether the icon files are licensed under the AGPL.

The repository already has outside contributors, so the code copyright doesn't belong to a single holder. Adding an AGPL section 7 additional term to `LICENSE` would involve these contributors' code; "Peach" is also a common word and isn't a registered trademark at present.

## Decision

1. The conditions for using the name and icon are written in `docs/TRADEMARKS.md`; the full text of `LICENSE` doesn't change, and the policy isn't an AGPL additional term. The policy states clearly that it doesn't affect anyone's rights to the code under the AGPL.
2. Distributing unmodified copies, platform packaging only, referring to Peach in articles, and derived versions stating where they come from all need no permission. When a modified version is distributed or provided as a network service, it must use its own name and icon and must not imply official endorsement.
3. Peach's name, icon, official repository, and official website aren't used for advertising, affiliate referral links, or paid recommendations. Renamed derived versions promote themselves under their own names and are outside the policy's scope.
4. The marks are managed by the owners of the GitHub organization Peach (account `peach-mitao`), who interpret the policy on behalf of the project. The policy identifies them by the GitHub organization owner role and doesn't name individuals, so adding or removing owners doesn't require changing the policy; repository collaborators and code contributors don't gain rights to the marks through their permissions or contributions. Documentation and the interface don't use the ™ or ® symbols.
5. `docs/TRADEMARKS.md` is added to the required governance file list in `ReleaseFilesTests`, and the license sections of the bilingual README link to it.

## Consequences

What the policy can govern is versions that keep using Peach's name or icon, relying on public statements and community norms. GitHub trademark complaints usually require a registration number, so the unregistered "Peach" can't be used to get the platform to act on impersonating versions; if the platform's involvement is needed, the trademark has to be registered first. Renamed derived versions can still put promotions in their own README, which the AGPL allows.

The policy only applies to use after it's published, and rights to code already distributed don't change. If the trademark is registered later, or the marks are transferred to an entity outside the GitHub organization, add a new ADR and update `docs/TRADEMARKS.md` accordingly.
