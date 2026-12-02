<!-- translated-from: docs/zh-CN/maintain/HARVESTS.md sha256:d7aecc5b4eb3 -->

# Maintainer collection scripts

**English** · [简体中文](../zh-CN/maintain/HARVESTS.md)

This is a handbook for the one-off collection and backfill scripts that maintainers run by hand: what each script does, what it reads, what it produces, whether it writes to the database, how to roll it back, and which rate limits to watch. In everyday metadata processing, newly registered people and labels are filled in automatically by follow-up tasks, so you don't need these scripts for that; they're kept for backfilling history, switching sources, and manual review. For the decision rules themselves, see [Names, identities, and codes](../dev/IDENTITY.md) and [Avatars and logos](../dev/AVATARS_AND_LOGOS.md); for the source chain, see [How the source chain works](../dev/SCRAPING_INTERNALS.md). For terms, see the [Glossary](../dev/GLOSSARY.md).

## Common conventions

- Before a real write, read `.claude/skills/peach-ledger-write/SKILL.md`; for rate limiting, resuming, and traffic budgets of long-running batch jobs, see `.claude/skills/peach-batch-jobs/SKILL.md`.
- Read-only by default: collection scripts only produce review CSVs, and writing to the database is a separate script with a separate authorization. Write scripts all use the same three parameters, `--db`, `--apply`, and `--backup`: without `--apply`, the database is opened with a read-only connection; with `--apply`, `--backup` is required, and the backup completes before any write.
- Batches written automatically are rolled back as a whole with `scripts/revert_auto_landing.py --source <source> [--batch <batch>]`, which likewise only lists the plan by default and requires `--backup` with `--apply`. For writes without a dedicated rollback source, restore from the backup taken before the write.
- Network requests use Peach's proxy settings (except those explicitly set to connect directly). If you hit a 403, a 429, or a bot check, stop the batch; don't bypass the check.
- When evidence gathering fails, write "not obtained", not "the site doesn't have it". For scripts that cache successful pages locally, rerunning after an interruption resumes, and cache hits cost no requests.
- Decision columns in review artifacts hold stable English IDs ([ADR-0162](../adr/0162-stored-values-use-english-ids.md)).

## Work metadata

### Video evidence from the Seesaa name-identification wikis

- **What it does**: Gets cast, title, and date candidates for a code from 素人系総合 Wiki (the amateur general wiki); the two name-identification wikis (av_neme, av_name) produce only actress candidates. The amateur chain in everyday metadata processing also asks these two sites ([ADR-0145](../adr/0145-amateur-chain-asks-the-name-wikis-for-the-cast.md)).
- **Input**: `scripts/scrape_codes.py --profile seesaa` (素人系総合 Wiki), or `--sources av_neme,av_name` to name the name-identification wikis; the two parameters are mutually exclusive. `--wiki-pages-file` prefetches index pages, so all works on the same page share one request.
- **Output**: A `metadata-field-candidates` CSV. Cover URLs, person page links, notes, and cross-platform IDs stay only in the raw snapshot and the candidate evidence; images aren't downloaded, and people or works aren't merged automatically.
- **Writes to the database**: No. Candidates are written only after they're approved on the review page.
- **How to roll back**: Nothing is written, so there's nothing to roll back.
- **Rate limits and notes**: `--wiki-max-requests` defaults to 80, with a separate quota per site; requests to the same host are limited to one every 2 seconds in total, and each page is at most 4 MiB. `--refresh` refetches pages. Direct connections from mainland China are refused, so a proxy is required; fetching several hundred pages in a row from the same exit gets temporarily refused. Codes are matched back exactly against the `NO` column of the works table, which filters out substring hits from on-site search (`AR-101` bringing back `GAR-101`). When a cast list contains `？`, `▲`, `--`, or empty links, the whole list is kept only as raw evidence.

Wikis on the Seesaa platform are edited by different maintainers and can't be treated as independent corroboration of each other. For which labels each site covers, see [Supported sources](../guide/SOURCES.md); page structure details are in the module docstring of `src/peach/sources/seesaa.py`. Other similar wikis that aren't integrated serve only as leads for manual verification.

### K-MIB official site works and actresses

- **What it does**: Asking JAV catalog sites about codes from the Korean MIB always gives wrong results, and the official site k-mib.com is the only trustworthy source. The script fills in work metadata, covers, actress links and avatars, and label links and logos from snapshots of the official site.
- **Input**: `scripts/harvest_kmib.py`, which reads snapshots under `sources/k-mib/` in the data directory; `--fetch` goes online to fill in snapshots (skipping existing ones), and `--refresh` refetches.
- **Output**: `kmib-catalog.csv` (all works on the site compared with the library; codes in the library that the official site doesn't have are recorded as "not obtained"), `kmib-performers.csv`, and `kmib-metadata-field-candidates.csv`; `--apply` also produces avatar and logo candidate CSVs.
- **Writes to the database**: Not by default. With `--apply`, it automatically backs up the database before writing, then fills in empty codes, automatically approves official site candidates under the narrow exception of [ADR-0018](../adr/0018-narrow-auto-apply-for-empty-scraped-fields.md) (filling empty fields only), installs missing covers, installs official site links and avatars for actresses already linked to MIB works, and installs the official site link and logo for MIB.
- **How to roll back**: Restore from the database backup created automatically before `--apply`.
- **Rate limits and notes**: The interval between requests to the same host defaults to 1.5 seconds (`--interval`), and a 403 or 429 stops the batch immediately. Candidate keys carry a `:kmib` suffix to avoid the existing rejection decisions for JAV mismatches of these codes. The Actor field of partner labels often holds the label name, so it's recorded as the maker based on the label name and the code prefix. Categories are projected only onto the existing vocabulary; unlisted ones go to review with the candidates. Two-word romanized stage names fail the stage-name shape check and go to manual review. After installing covers, run `scripts/detect_cover_faces.py` to fill in framing records.

### Online identification of videos without codes

- **What it does**: Generates an online verification worklist for videos without codes (resources from Twitter, Telegram, and so on), then merges the verification results into field candidates. Videos with codes still go through `scrape_codes.py`.
- **Input**: `scripts/identify_resources.py worklist` (optionally with `--location`, `--root`, `--paired-only`, `--sparse-only`, `--limit`, `--out`) reads the database only. It generates search spellings from file names (the name as is, with promotional prefixes and suffixes removed, separators replaced by spaces, English split into words by case, and trailing quality tags stripped), marks companion images in the same directory that can serve as posters, and sorts entries by the number of existing metadata fields, fewest first; `--sparse-only` keeps only entries with no metadata at all. After someone verifies them online, they fill the results back into a CSV as `asset_id,field,value,source_url,confidence,note`, then merge it with `ingest --results <CSV>`.
- **Output**: Merged into `library-metadata-field-candidates.csv`, which the review page reads; the candidate source is recorded as `websearch`, pinned to the specific file path.
- **Writes to the database**: No. The script makes no network requests and doesn't write to the database; candidates are written only after they're approved on the review page.
- **How to roll back**: Nothing is written, so there's nothing to roll back.
- **Rate limits and notes**: Fields are limited to title, original_title, performers, studio, series, and release_date.

### Auditing code folders and promotional clips

- `scripts/audit_code_creators.py`: Finds code folders that were treated as creators. It decides only by whether the media file names in the folder parse to the same code, and leaves doubtful ones in a review CSV (`--review-csv`). `--apply` requires `--backup`; writes are signed `script:code-creators`, and cells the user has changed aren't overwritten. Restore from the backup.
- `scripts/find_ads.py`: Scores promotional clips in release folders by criteria and only outputs a CSV for someone to act on; it doesn't write to the database.

### Creator identity research

- **What it does**: For creators whose identity needs verification, fetches pages directly by page name from sougouwiki and av_neme, using the canonical name, the name with the code prefix removed, and the file name prefix. If a page with the same name lists works by three or more performers, the creator is judged to be a release brand.
- **Input**: `scripts/research_creator_identity_wikis.py --output <manifest>` (`--entity` names one), which reads the database only; the page cache, 404 memory, and source cooldowns are shared with the service.
- **Output**: An identity list. Page fetch failures other than a missing page are recorded as not obtained and don't enter the list.
- **Writes to the database**: The research doesn't. Writing uses `scripts/apply_entity_identity_research.py`: without `--apply`, `--findings` and `--plan` freeze a preview; `--apply` requires `--backup`, `--manifest`, and `--plan`, and integrity and foreign keys are checked before and after the write.
- **How to roll back**: `apply_entity_identity_research.py --restore <receipt> --manifest <new receipt> --apply --backup <path>`. Identity assertions written by the automatic follow-up task are rolled back as a whole with `revert_auto_landing.py --source script:creator-identity-wiki`.
- **Rate limits and notes**: `--max-requests` defaults to 80. The "creator identity lookup" follow-up task at the end of a processing task automatically looks up newly registered and existing creators by the same decision ([ADR-0098](../adr/0098-creator-identity-followup.md)); changing an entity's kind still requires the user's review.

## Actress names

### javdb Chinese names and aliases

- **What it does**: Gets an actress's Chinese name (the current-name field) and other spellings (the field below the current name) from the javdb actor page. Chinese translations of former stage names exist only on profile pages, and the library usually has none of them.
- **Input**: `scripts/harvest_javdb_cn_names.py --db <database> --out <CSV>`. `--scope` defaults to `kana` (people whose canonical name contains kana), and `all` extends it to people who already have a Chinese canonical name; `--only` names one person by any spelling in their name chain or by entity ID; `--aliases` also collects the alias field as candidates in the same run; `--refresh` refetches.
- **Output**: A review CSV. Values of the decision column: `ok`, `japanese-only` (the site has only the Japanese name), `login-required`, `former-name`, `renamed`, `unrelated-names`, `ambiguous`, `missed`, `fetch-failed`. The alias output also has `several-pages` (the search found several pages, so no alias is produced), `taken` (the spelling belongs to another entity), and `nothing-new` (checked, no new spelling). The `origin` column of alias candidates records whether the spelling came from the current-name field or the alias field.
- **Writes to the database**: Collection doesn't. Write aliases with `scripts/apply_alias_candidates.py --candidates <CSV> --revision <batch> --apply --backup <path>`; `--accept` defaults to `ok`. Existing spellings, spellings that belong to another entity, rows whose canonical name has changed (the snapshot is stale and should be refetched), and rows whose entity no longer exists or is no longer an actress aren't written. Switching canonical names goes through `scripts/localize_performer_names.py`.
- **How to roll back**: The alias source is recorded as `javdb-actor-page@<batch>`; the batch number must be given on the command line so the whole batch can be located by source. Or restore from the `--backup` backup.
- **Rate limits and notes**: The default interval is 5 seconds (`--interval`). The current-name field and the other spellings must be collected separately; two names side by side in the current-name field can be two stage names, and if the first run of kanji can't be found on the other side, the result is `unrelated-names`. Comparing names requires folding character forms twice: opencc handles only traditional and simplified Chinese, and Japanese shinjitai (`永瀬`/`永濑`) are folded separately by `peach.kanji`. `?locale=zh-CN` switches only the interface language; actress names are still the site's original text. Both of a person's 有碼 (censored) and 無碼 (uncensored) records enter the decision; the 無碼 one often requires a login, while the 有碼 one is public and gives the Chinese name, so no account is registered.

### javdatabase names

- **What it does**: Gets romanized candidates for an actress's original Japanese name and former stage names.
- **Input**: `scripts/harvest_javdatabase_names.py --database <database> --output <CSV>`; the entry point is codes in the library (`--codes` sets how many per person, 2 by default).
- **Output**: A review CSV with the decisions `ok`, `held`, `ambiguous` (matches several people in the library and needs manual disambiguation), `missed`, `no-codes`, and `unmatched`.
- **Writes to the database**: No.
- **How to roll back**: Nothing is written, so there's nothing to roll back.
- **Rate limits and notes**: The default interval is 1.5 seconds. The site has one page per stage name, and slugs don't map one-to-one to people, so addresses can't be built from names; a person page is accepted only when at least one of its names is already in that person's name chain. It isn't used for label names.

### Site IDs in historical evidence

- **What it does**: Registers the javdb actor IDs and minnano-av actress IDs found in already retrieved evidence as external IDs, for the external links on person pages.
- **Input**: `scripts/backfill_performer_entry_ids.py --out <CSV>`, which reads the javdb page cache (`--javdb-cache`) and the review CSVs from roster and Chinese-name collection (`--csv`, can be given more than once). It makes no network requests at all.
- **Output**: A review CSV.
- **Writes to the database**: `--apply` requires `--backup`.
- **How to roll back**: Restore from the backup.
- **Rate limits and notes**: Names are matched against the whole name chain, and the matching cards must all belong to the same person (at most one each for 有碼 and 無碼); otherwise the row is recorded as "same name on the site".

## Actress social media and agencies

### Social media links from directory sources

- **What it does**: Collects actress social media links site-wide from directory sources, matches them back to people in the library by name offline, and checks once more that X accounts are alive. The sources are laoshi.ink, bstar-pro.com, the jae.tokyo actress directory, and javdb actor pages.
- **Input**: `scripts/harvest_directory_links.py --database <database> --output <CSV>`; `--source` selects `laoshi`, `bstar`, `jae`, `javdb`, or `all`; `--no-probe` skips the liveness check; `--refresh` refetches.
- **Output**: `<output>` contains only installable `ok` rows; `<stem>-review.csv` contains all decisions; jae also produces `<stem>-portraits.csv` with portrait candidates, which `harvest_social_avatars.py` reads. Decision values: `ok`, `held` (the library already has the same account; `twitter.com` and `x.com` count as the same host, and handles are case-insensitive), `conflict` (the library has a different account on the same platform; reported only, not installed), `ambiguous` (a page's names match more than one person), `missed`, and `fan-account` (the X display name says it's a fan account; goes to review only). Liveness results: `alive`, `gone` (possibly dead; goes to review only), and `unverified` (logged-out pages of Instagram, TikTok, and YouTube give no signal).
- **Writes to the database**: No. Install with `scripts/install_entity_links.py --input <CSV> --apply --backup <path>`.
- **How to roll back**: Restore from the backup taken by `install_entity_links.py` before writing.
- **Rate limits and notes**:
  - HTML is cached by URL under `state/directory-links/<source>/` in the data directory, so decisions can be replayed offline; raising `--limit` resumes the run, and no checkpoint parameter is needed.
  - The site's own social media accounts are first subtracted from each page's outbound links, and old template links in HTML comments don't count as the person's.
  - The X liveness check reads the og tags of the logged-out page; when they're missing, it fetches a control account. Only if the control is normal is the account judged possibly dead; if the control is empty too, that's rate limiting, and the result is recorded as not obtained.
  - A link the page explicitly describes as a blog counts as a blog regardless of host name; host names are always lowercased; labels on official links follow domain ownership, not the agency name.
  - Direct connections to jae.tokyo get reset, so Peach's proxy must be configured.
  - **javdb rate limits**: javdb accumulates a quota per exit IP. Once it's exceeded, the whole site returns 403 and the ban lasts several days, and before the ban it sends no `Retry-After` and doesn't slow down. So javdb pages are fetched at least 5 seconds apart; this is the source minimum in code, and `--interval` can only raise it. The script also shares a queue under `state/source-slots/` in the data directory with the service process's metadata processing. A 403, 429, or 503 ends the whole source, and pages already fetched still go into the decisions. After the ban period, rerun to resume.
  - javdb has no enumerable actress directory, so the entry point is the name chain in the library, and the whole chain is searched before giving up; on profile pages, only the `section-addition` block is read for social media buttons. javdb round avatars are only 250×250 and don't enter the avatar competition.
  - javmodel.com has no accounts owned by the actresses themselves and isn't a social media source.

### minnano-av social media and agencies

- `scripts/harvest_performer_links.py --db <database> --output <CSV>`: Searches minnano-av by name and trusts only the redirect from a unique hit; "related actresses" in the body of the search page don't count. It only outputs a CSV and doesn't write to the database. 「所属事務所」 (agency) and 「公式サイト」 (official site) are two different facts in separate rows, and the agency name is recorded separately in entity metadata.
- `scripts/normalize_link_hosts.py --database <database>`: Collapses renamed sites (`twitter.com` → `x.com`) into one host in entity links; rows with only the old spelling are rewritten, and when both spellings exist, the row with the old spelling is deleted. `--apply` requires `--backup`; it's idempotent. Restore from the backup.
- `scripts/repair_link_labels.py`: Corrects the labels of official links already in the database by domain ownership, writing the review CSV to `--review-csv`; `--apply` requires `--backup`. Restore from the backup.

### Agencies

- **What it does**: Creates agencies as entities and registers actresses' current affiliations.
- **Input and writes**:
  - `scripts/install_agencies.py`: Installs agency names from entity metadata as `kind='agency'` entities, with one affiliation per person; a transfer overwrites it. The text outside parentheses is the current name, and the reading in parentheses and `旧・` or `元・` (former) after the parentheses are aliases; when a former name collides with another agency's current name, no alias is written. An agency's official site is taken from the members' official links whose label equals the agency's own name, using the domain root address.
  - `scripts/harvest_agency_rosters.py`: Fetches one agency's minnano-av roster at a time, which takes two orders of magnitude fewer requests than searching person by person. The site ID is obtained and checked from the actress pages of known members, and once registered, the next run doesn't need to ask again. Paging continues until a page has no new people, because after the last page the site keeps returning a duplicate next page. Decisions: `new`, `known`, `elsewhere` (already affiliated with another agency, left for a person to decide), `ambiguous` (duplicate names), `not-in-ledger`, `missed`, and `rejected`. `--apply` fills in only people whose affiliation is empty.
  - `scripts/resync_performer_agency.py`: Handles transfers. `--agency` selects a whole agency and `--only` names a person; it asks the actress page's 「所属事務所」 (agency) again and overwrites only the agency name in entity metadata; entities and affiliations still land through `install_agencies.py`. Searches cover the whole name chain. When that field on the site is empty, the result is `no-agency-on-site`, and the value in the library isn't cleared.
  - `scripts/reject_agency.py --input <review CSV>`: Rejects agencies that shouldn't be recorded (after retiring, some actresses move to a personal management company, and the field then names her own company). The rejection is recorded on the person and the affiliation is removed; if the agency has no one left, the entity is deleted. When the `replacement` column holds the verified agency from her AV years, she's reassigned to it in the same run. The three paths that write metadata, create entities, and fill in rosters all skip rejected agencies.
- **Writes to the database**: `--apply` of all four scripts writes, and requires `--backup`.
- **How to roll back**: Restore from the backup.
- **Rate limits and notes**: Rosters and transfers default to a 1.5-second interval. When one agency splits into two, both write 「旧・某某」 (formerly so-and-so), and the collector refuses to identify either one as the agency that split. For a company whose current site no longer opens, you can register a Wayback snapshot as the official link, with the label `官网存档（YYYY-MM）`.

## Actress avatars

### Gap audit and image backfill

- `scripts/audit_performer_portraits.py`: Finds actresses without avatars and the best source in the Gfriends gallery, downloads and measures each image, puts qualifying images into the candidate cache, and also lists orphaned avatars left under old IDs after merges. It has no database write path. Size requirements can be adjusted with `--min-long-side` and `--min-short-side`, 500 and 300 by default; `--resume` resumes.
- `scripts/fill_portrait_gaps.py --sheet <mapping table>`: Among people who have never had an avatar installed, those whose name chain matches exactly one image in the gallery get it installed directly; those with several matches get none, and a comparison sheet is produced with the candidate images side by side next to links to her works. Installing an image is the same as manually changing the avatar on the profile page, with the same evidence, cache, and framing records. Dry-run by default; only `--apply` writes avatar files, and it doesn't write to the database.
- `scripts/harvest_social_avatars.py`: Goes from verified X accounts to link-in-bio pages, expands social media links, and fetches the highest-resolution avatar; it produces a link install queue, a review CSV, and an avatar candidate CSV. `--apply` writes only winners with a wider face into the avatar directory, and `--force` lets existing avatars join the competition too, but doesn't overwrite unless the face is larger. It doesn't write to the database; links are still installed by `install_entity_links.py`.
- `scripts/detect_avatar_faces.py`: Fills in framing records for avatars (`--redo` recomputes); detection and the record format are defined by `peach.avatar_face`. The cover counterpart is `scripts/detect_cover_faces.py`.

Avatar file writes have no dedicated rollback command; back up the avatar directory yourself before writing to disk in bulk.

### Watermark removal

- **What it does**: Crops out or repairs site watermarks on avatars.
- **Input**: `scripts/scrub_avatar_watermarks.py`, which by default only inspects and doesn't write; manual boxes go into the CSV that `--marks` points to (columns `file,x,y,w,h`).
- **Output**: A candidate CSV plus a set of side-by-side annotated images.
- **Writes to the database**: No. `--apply` rewrites avatar files.
- **How to roll back**: `--apply` moves the original image together with `.ct`, `.provenance.json`, and `.face.json` into `avatars-superseded/`, adds a `watermark_scrubbed` section to the provenance record, and recomputes the framing record for the new image; to roll back, move them back from the archive.
- **Rate limits and notes**: Detection can't catch semi-transparent watermarks, so look at the annotated images and add boxes before `--apply`. For the rules, see [Avatars and logos](../dev/AVATARS_AND_LOGOS.md).

## Label names, official sites, and logos

### Original Japanese label names

- **What it does**: Uses codes of a label's works to query javbus work pages, reads the 「製作商」 (maker) field, and replaces romanized label names with the original Japanese names. For the naming rules, see [Names, identities, and codes](../dev/IDENTITY.md).
- **Input**: `scripts/localize_studio_names.py --database <database> --output <CSV>`; for each label it tries to get codes with two different prefixes (`--codes`), at most `--depth` (3 by default) per prefix, with later ones used only when the earlier one can't be fetched.
- **Output**: A review CSV with the decisions `rename`, `keep-katakana`, `keep-latin`, `keep-japanese`, `makers-differ`, `missed`, and `not-applicable`. Pure katakana is only the default decision; when a person changes the decision based on how the label names itself, they edit the verdict column directly.
- **Writes to the database**: Collection doesn't. `scripts/apply_studio_name_localization.py --plan <CSV> --apply --backup <path>` processes only `rename` rows: it changes the canonical name, demotes the old spelling to an alias, syncs the flat `asset.studio`, and renames logo files at the same time with `--logo-root`. Rows whose review artifact is stale (the current name has changed or the entity has been merged) or whose Japanese name collides with another label are reported only, not changed.
- **How to roll back**: Restore from the backup.
- **Rate limits and notes**: javbus has an age gate, so work pages need the confirmation cookie, and requests must go through a proxy. A 404 on a code page says only that the page is missing, not that the label can't be found.

### Merging duplicate labels

- `scripts/merge_studio_name_variants.py`: Finds duplicate labels in three groups: spelling variants, Japanese and romanized names (with a shared code prefix as evidence), and combined names; the review artifact is written to `--review-csv`. `--apply` requires `--backup` and also rewrites the flat `asset.studio`; `--logo-root` moves logos according to the review artifact, filling in only the variants the kept side is missing and leaving existing ones untouched byte for byte, with `.ct` and `.provenance.json` moving with the images. Merges are irreversible; restore from the backup.

### Label official sites and social media

- `scripts/harvest_studio_sites.py --db <database> --output <CSV>`: Guesses domains from label names to find official sites and outputs a review CSV (both `ok` and `weak` are left for a person to look at); installation goes through `install_entity_links.py`. It filters out parked pages, pages that say they're unavailable, and generic sites whose title only echoes the domain. HTTP status codes are the site's answer and aren't retried; only transport-layer errors are retried. Domains can't be inferred for labels without Latin letters in their names, so feed manually found addresses with `--seeds`. `--min-assets` is only the threshold for a full scan; when `--only <canonical name>` names a label, the work count is ignored, and a name mismatch fails directly. Official sites on which the label name doesn't appear, so that ownership can only be confirmed manually, are registered in `studio_sites.CONFIRMED_SITES`, one row each with the address, confirmation date, and reason; it replaces only the "the page names the label itself" check. When the library records a romanized name and the site uses only the Japanese name, change the name in the library instead of adding it to this table.
- `scripts/find_studio_socials.py --db <database> --output <scan table> --review-output <link review table>`: Finds label social media from existing official sites, deduplicates accounts case-insensitively, and lists what's missing. Only anchors to account home pages count; posts, share buttons, and script strings don't. Age gates are followed only through affirmative entries on the same site (judged by anchor text, not by URL); HTTP failures and cross-domain redirects are recorded as not obtained. `--resume` reuses rows with account evidence. It doesn't write to the database; after confirming ownership, hand the results to `install_entity_links.py`. Not every account on an official site can be attributed to the label automatically: store customer service, actresses, and other labels under the same company each have their own owner.
- When searching manually for a label's official site and X account, use the Japanese name, not the romanized one.

### Social avatars as logo candidates

- `scripts/fetch_studio_avatar_candidates.py --input <CSV> --output <CSV>`: Handles must be given explicitly with `--handles`; `--guess-handles` only produces candidates marked `needs_confirmation`. After unavatar.io resolves the platform CDN address, the image is downloaded from the CDN and measured, and the provenance record keeps both. It only outputs candidates and doesn't write to the database. For the rules, see [Avatars and logos](../dev/AVATARS_AND_LOGOS.md).

### Label directories

- **What it does**: Gets official wordmarks from the label directories of distribution platforms and publishers themselves, and produces reviewable `LOGO_SOURCES` candidates.
- **Input**: `scripts/harvest_maker_directories.py --db <database> --out <CSV>`; `--directory` selects `mgstage`, `prestige`, or `kmp`; `--matched-only` writes only matched rows.
- **Output**: A review artifact. By default it also writes rows that don't match the library, so it works the same against another library.
- **Writes to the database**: No. Writing into `LOGO_SOURCES` still happens only after a person has looked at each image.
- **How to roll back**: Nothing is written, so there's nothing to roll back.
- **Rate limits and notes**: Store directory entry points, not image addresses: image addresses often carry timestamps, and only a fresh run gets the current ones. Directories give Japanese names while the library records romanized names, so matching uses four paths: slug normalization, Japanese names, romanized names against aliases, and unique prefix candidates; names that normalize to an empty string are treated as incomparable. When a directory entry doesn't match, the library usually doesn't have that label. MGStage needs the age confirmation parameter, and `【独占】` (exclusive) is a sales status, not a label name; Prestige goes through the API rather than scraping the empty client-rendered shell page; KMP is mostly SVG, and label images are told apart from the site's own logo by path.

Directories not covered by the script:

- Mousouzoku's own release catalog and the jae.tokyo exhibition label directory are written into `LOGO_SOURCES` after a person has looked at each image. The three years of jae.tokyo pages each have a different structure; when a label appears in several years, take the year with the most pixels, and match unmatched names by how the label names itself. Official site links on directory detail pages are classified one by one: catalog sites and distribution platforms go into `catalog`, a label page on the parent company's site counts as official, and on-site search strings, filter lists, and distribution platform home pages aren't installed; each link is checked for liveness before installation.
- The FANZA label list gives only Japanese names and site IDs, without logo images, so it's a name source, not a logo source; javtiful is an aggregator site, and its images can't be used as logos.

### Designated logo source tables

Manually designated logo sources are written in `LOGO_SOURCES`, `WORDMARK_SOURCES`, and `ICON_SOURCES` in `src/peach/studio_words.py`, and host-level icon exceptions in `HOST_OVERRIDES` in `src/peach/site_icons.py`. The three tables are divided by shape; for the rules, see [Avatars and logos](../dev/AVATARS_AND_LOGOS.md). Changing a table goes through a code PR:

- For each added row, state the source and why the discovery flow isn't enough; add it only after you've looked at each image and can tell which label it is.
- Don't choose by pixel count; turn each one into a square image and look before choosing.
- Labels whose addresses changed are automatically picked up as targets again on the next `harvest_studio_icons.py` run.

### Fetching and installing label logos

- **What it does**: Fills in logos for labels or agencies; all decisions live in `peach.studio_icons`. Newly registered labels are filled in automatically by the label follow-up task; this entry point is kept for backfilling history, switching designated sources, and agencies.
- **Input**: `scripts/harvest_studio_icons.py --database <database>`; `--only` names one, `--kind` defaults to `studio`, `--avatars` reads a local list of Instagram avatar addresses (manual input, not a general parser), and `--no-face-gate` turns off the portrait check.
- **Output**: A review CSV (with a `content_aspect` column; for status values, see [Avatars and logos](../dev/AVATARS_AND_LOGOS.md)) and candidate PNGs.
- **Writes to the database**: No. `--install` writes `ok` and `padded-wordmark` rows to `<safe>.icon.img` and `<safe>.logo.img` under `--logo-root`; `<safe>.img` is written only when it doesn't exist yet.
- **How to roll back**: Logo files have no dedicated rollback command; back up the logo directory yourself before installing. Logos installed by the automatic follow-up task are rolled back with `revert_auto_landing.py --source auto:studio-mark`.
- **Rate limits and notes**: The default interval is 1.5 seconds. Rows whose content ratio is near the upper limit need a person to look at the contact sheet before deciding.

### Normalizing installed logos

- `scripts/normalize_studio_logos.py`: Normalizes every `*.img` under the logo directory (including `.icon.img` and `.logo.img`) into an opaque square image; vector images get a square background through an outer SVG wrapper. By default it only reports (`--report`); `--apply` requires a separate `--backup` directory, and original images and their companion files are backed up before being replaced atomically. It's idempotent, and normalization starts from the backed-up original recorded in the record. To roll back, move the files back from the backup directory.
