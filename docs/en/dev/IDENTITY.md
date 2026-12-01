<!-- translated-from: docs/dev/IDENTITY.md sha256:12b191bacff4 -->

# Names, identity, and codes

This document is for contributors who change identity, naming, and code (release ID) recognition code. It covers how to judge the reliability of metadata, how canonical names and aliases are registered, how duplicate people and labels are merged, how codes are recognized in file names, how to confirm that a work returned by a source is the same release, who counts as a creator, and which spelling to use for label names. For the parsers of individual sites, see [Writing a source parser](PARSER_CONTRACT.md). For the source chain, see [How the source chain works](SCRAPING_INTERNALS.md). For avatars and logos, see [Avatars and logos](AVATARS_AND_LOGOS.md). For one-off maintainer harvest scripts, see [Maintainer harvest scripts](../../maintain/HARVESTS.md). For terms, see the [Glossary](GLOSSARY.md).

Summary for users:

- People and labels are shown preferably by a sourced, commonly used Simplified Chinese name; when there's no reliable Chinese translation, the Japanese is kept. Former stage names, romanizations, and Traditional Chinese spellings are all kept as aliases, so any of them finds the entry in search.
- Aliases you add yourself on a profile page can be undone. Aliases left by scraping and merging record why this person looks the way they do and can't be deleted with one click.
- When one person is stored as two entries, you can merge an actress or label pair on the profile page. The database is backed up before the merge, and the merge can't be undone.
- Codes are recognized only from the file's own evidence: quality prefixes, version suffixes, and promotional domains are stripped first, and digit strings that aren't valid month-day dates aren't treated as codes.
- When the code returned by a source doesn't match the code queried, that metadata isn't written to your work.

## Metadata reliability

Fetch results keep their source and the basis for each judgment. Metadata that code rules can determine and that can be withdrawn in bulk by source is saved directly according to [ADR-0052](../../adr/0052-entity-results-land-when-evidence-is-sufficient.md). LLM output, source conflicts, and results with several possibilities only produce [candidates](GLOSSARY.md).

- Every site is only a reference, each with its own reliability; names on a profile page may have been altered by repost channels. You can't judge metadata as correct from the site name alone.
- Two unrelated sources stating the same fact is the strongest evidence; anything only one source says is always a candidate. Wikis edited by different maintainers on the same hosting platform don't count as independent of each other.
- When two sides conflict, don't rank them by site name; check whether the fact can be corroborated by another source. The same applies to the side already written to the [ledger](GLOSSARY.md), which was also once just one source's judgment. A conflict can't always be settled "in favor of the ledger", nor always "in favor of the new source".
- Scripts that need human confirmation output a CSV of metadata awaiting confirmation, and human decisions are saved as files that can be read again. Writing `entity.canonical_name`, `asset.studio`, `entity_link`, or avatar files follows the `peach-ledger-write` skill; metadata awaiting confirmation is never treated as a confirmed result.
- When evidence gathering fails, write "not obtained" instead of filling the gap with guesses. Record "searched, the site doesn't have it", "found but login required", and "not searched" separately.

### Manual metadata and identity boundaries

When you change metadata editing, candidate approval, or source refresh, state separately who owns the source facts, the manual values, and the final displayed values. Manual approval doesn't delete source evidence. Source refresh doesn't overwrite protected fields and reuses the existing field ownership and review mechanisms ([ADR-0165](../../adr/0165-item-edits-are-user-owned.md)).

Clearing a field, removing manual protection, and restoring the source value are three separate operations. Restoring needs a traceable source value; without evidence, you can't fake a successful restore with an empty value or a guess. Changing the display name or avatar, adjusting which videos belong to whom, and merging person or work identities are also separate operations; identity or links must not be changed covertly by changing a displayed value.

## Canonical names and aliases

- Canonical names should preferably be a sourced, commonly used Simplified Chinese name; when there's no reliable Chinese translation yet, the Japanese is kept. Former stage names, romanizations, kana, and Traditional Chinese names become aliases. Not having a qualifying avatar doesn't block a verified name from being written to the ledger.
- "This page has only one actress" isn't evidence: the library has many BEST compilations, and pages with no search results also render recommended articles. Exact matching of codes takes precedence over any "unique" inference, and "unique" counts only when two codes confirm it.
- r18.dev's romanized field renders a person's several stage names as "current name (former name, former name)", which are split on ingestion by `peach.entities.split_composite_person_name`. The same literal shape is also used in the library for label disambiguation, character origins, and dedup suffixes, so it can only be narrowed by the signature "space before the parenthesis, comma-separated inside, romanized on both sides".
- A fully repeated string like `XX XX` is duplicated node text from the source, not a valid alias. Collapse fully repeated strings before a person's name goes into a CSV or an entity.
- To decide whether "the library already has this name", include romanizations: read `canonical_name` and `entity_alias` directly. `peach.entities.name_chain` drops romanizations by design (querying Japanese sites with romanizations is wasted effort), so it can't serve as the "already have" criterion.
- Zero-width characters in upstream names are stripped in exactly one place, `canonicalize_entity_name`, not fixed separately in each script. Missing one stores the same person as two entries and makes her unsearchable by name. Strip U+200B, U+200C, U+2060, and U+FEFF. Don't strip U+200D: emoji family and profession sequences depend on it to join.

Aliases fall into three classes by source, and in the interface only the class users add themselves can be undone (source `user:alias`, write endpoint `/api/entity-alias`):

- Aliases left by scraping (`r18:performer` and so on) and merging (`merge:*`, `avdb-actor-mapping@<version>`) record why this entity looks the way it does, and can't be deleted with one click.
- Free text is saved to the alias table; the canonical name can only be chosen from names this profile already has (`/api/entity-name`).
- When the spelling to add to an actress or label is already another entity's canonical name, `/api/entity-alias` doesn't write an alias. It returns both identities and their direct video counts, and the profile page uses them to confirm whether to merge first. Other entity kinds still report a name collision as an error; this entry point doesn't merge across kinds.
- The avatar gallery is queried by each name in the full name chain and takes the union, so one missing alias row means one batch of missing candidates.

## Merging duplicate people and labels

A unique constraint conflict on `entity(kind, normalized_name)` is usually not a bug but a sign of the same person's old and new stage names, or two spellings of the same label.

General rules:

- Merging goes through `peach.entities.merge_entity`: keep the side with more works, migrate relationships, aliases, external references, links, and search terms, and keep all former names as aliases. Merging is irreversible, and the foreign key check should return zero after a merge.
- `/api/entity-merge` on the profile page accepts only pairwise merges of actresses or labels. It keeps the side with more direct videos, or the current page on a tie. Before writing it backs up the whole database, and in one transaction it migrates relationships, syncs the flat projections, and checks for new foreign key violations. This entry point doesn't merge avatars, person images, or label logo files, and doesn't support cross-kind merges or merging three at once.
- The merged-away id leaves a tombstone in `entity_redirect` pointing to the kept side, and chained merges are flattened to one hop. Follow sources, subscriptions, and discovery links are repointed with the merge. Entry points that fetch by id first look up the live entity, then the tombstone, through `entities.resolve_entity_id` ([ADR-0088](../../adr/0088-entity-merge-leaves-a-redirect.md)).
- `entity_external_ref` keeps only one row per source. A second row from the same source is dropped and reported, never silently overwritten.
- A merge must sync the flat `asset.creator`, `asset.studio`, and `performer:` tag projections. Otherwise a deleted entity still fakes links on the detail page, and the next scrape rebuilds the old entity from the projection.

People:

- Cross-kind duplicates between creator and performer don't use the "side with more works" rule. They're merged automatically only when both non-empty sets of works are identical, and either a performer alias exactly matches the creator name, or the creator name is made of the performer's real name and an account alias.
- `r18:performer` and `javbus:performer` are cast metadata from official releases, so the performer is kept. The generic `performer` is a flattened compatibility assertion, so the creator is kept.
- For the conditions under which two actresses are merged automatically when a name column lists them as the same person, see [ADR-0064](../../adr/0064-name-columns-listing-two-entities-merge-them.md).

Labels (`scripts/merge_studio_name_variants.py`; for usage, see [Maintainer harvest scripts](../../maintain/HARVESTS.md)):

- The comparison key for spelling variants (`AVS collector's` versus `AVS collector’s`) is NFKC plus symbol folding, and not a single kana may be lost: an ASCII-only fold would reduce both `シロウトTV` and `ラグジュTV` to `tv` and merge two real labels.
- For a Japanese name and a romanized name (`ムーディーズ` versus `MOODYZ`), the only identity guarantee is a shared code prefix. Prefixes belong to labels and are evidence that can be verified locally; transliteration plays no part in the decision. If more than two labels collide, always hand it to a person.
- When a source joins two spellings in one string (`プレステージプレミアム(PRESTIGE PREMIUM)`), the library's own alias table serves as evidence.
- After a merge, logos must be reattached: logos are stored under the name `logo_key(canonical_name)`, so the discarded side's logo is claimed by no one and the kept side's large slot stays empty.

## Automatic registration of actress aliases and profiles

Follow-up tasks after a processing job register actress aliases and profiles automatically by deterministic rules. Every write carries a batch number and can be withdrawn in bulk by source with `scripts/revert_auto_landing.py`.

**Alias fill-in** (`peach.performer_alias_followup`, [ADR-0055](../../adr/0055-performer-aliases-land-from-two-name-sites.md), [ADR-0063](../../adr/0063-alias-followups-enter-av-neme-by-page-name-and-retry-unfetched.md)):

- The source is recorded as `auto:performer-alias@<task id>`. Spellings taken by another entity are recorded but not written.
- It reads only the 別名 (alias) row of the minnano-av profile table and the name field in the プロフィール (profile) section of av_neme person pages. On the minnano-av search page, each of one person's aliases takes its own row, so uniqueness is judged after deduplicating by site id.
- av_neme series pages and month pages also write "名前(女優名)" (name (actress name)), so a page counts as a person page only when the page name equals the main name. Old pages of renamed people don't have プロフィール as the first section and aren't read.
- Short single names don't enter the name chain ([ADR-0072](../../adr/0072-short-given-names-stay-out-and-alias-stock-starts-without-avatars.md)).
- For actresses with FC2 works, the fc2cmadb 女優 (actress) field is asked first: go from her own work page to that person on the site, and take only the site's main name. The list of former names mixes in sellers' product names and isn't taken ([ADR-0061](../../adr/0061-fc2cmadb-cast-lists-name-the-woman-behind-a-nickname.md)).
- GirlsDelta's directory has too few entries that faces can confirm, so it serves only as a single-person corroborating link and isn't used for automatic registration.

**Actress profile fill-in** (`peach.performer_profile_followup`, [ADR-0067](../../adr/0067-performer-profiles-land-in-their-own-table.md)):

- Profiles are written to `performer_profile`, with the source recorded as `auto:performer-profile@<task id>`.
- The source order is the minnano-av profile page, then the avbase talent page ([ADR-0136](../../adr/0136-avbase-talent-page-backs-up-performer-profiles.md)). When minnano-av is obtained, it replaces the whole row avbase wrote. avwikidb provides only site ids and cross-checks.
- FANZA metadata on avbase talent pages may be outdated, so only the original text is kept. The alias list on avwikidb actress pages mixes in other names the site has merged (including male actors' names) and isn't taken.
- When the birth date or height disagrees with that row of the profile table, it's recorded only in the conflict field of the external id, without overwriting.
- Details of profile page structure are in each parser's docstring.

The actress profile fill-in also searches javdb actor cards by name and binds the site's actor id, used by the external links on the person page ([ADR-0081](../../adr/0081-performer-profile-followup-binds-javdb-actor-ids.md)).

## Recognizing codes from file names

- Codes are assigned only to videos in a directory. Release directories mix in forum promo material, downloader ads, and cover images. If the code is written onto them, they pose as files of this release, and junk review also keeps them out of the queue because they "carry a real code".
- When a code directory is treated as a creator, the decision can rely only on file-level evidence: whether the media file names in the directory parse to the same code (`scripts/audit_code_creators.py`). Anything doubtful is always left for review. Cells written by this step are signed `script:code-creators`, and cells the user has changed aren't overwritten.
- Promotional clips in release directories are scored by `scripts/find_ads.py`, which outputs only a CSV for a person to handle.
- Quality prefixes (`HD`, `FHD`, `4K`, `1080P`) and version suffixes (`-C`, `-CH`, `-UC`, `-SUB`) aren't part of the code; strip both layers before matching. The interface projects versions as "Chinese subs", "Uncensored", "Uncensored leak", and "Decensored", and the original file name and code are kept for file operations. Compact spellings missing the hyphen are restored only when studio, release date, or person / label / series evidence is also present.
- Uncensored editions come in three tiers. Releases from uncensored studios (date-style, HEYZO, Tokyo-Hot, S Model, and so on) are "Uncensored". Ones explicitly marked `流出`, `leak`, or `leaked` are "Uncensored leak". Ones explicitly marked `破解`, `AI去码`, `-LTX`, `-UMR`, or `-C-U` are "Decensored", and `-C-U` doesn't also count as Chinese subs. Codes from censored studios that carry only `-U`, `-UC`, `-UN`, `uncensored`, or the tag 无码 (uncensored) also count as decensored; releases like FC2 that may be uncensored to begin with are still "Uncensored". JavDB's 無碼流出 (uncensored leak) is a work-level tag that stays only in source snapshots and isn't used to judge local files.
- Promotional domains appear at the start, at the end, and inside square brackets around codes (`www.98t.la@ABW-358-U`, `ABP-762-fuckbe.com`, `[xxx.cc]ABC-123`). Code extraction and directory deduplication share one layer, `strip_promo_markers`, rather than each stripping half.
- Words that only describe "what kind of file this is" (`IMG`, `VID`, `NO`, `PART`, and so on), quality words, and repost site identifiers each have their own list in `catalog_rules`, applied in turn during extraction. Check new entries against real file names for false matches first. When a creator nickname happens to have this shape, don't add them to the list one by one; that leads to a list that never converges.
- On upgrade, codes misread from file names under old rules (phone recording timestamps, truncated "name_date") are cleaned up automatically. Only rows that have no owner or were written by the file name scan, and that current rules don't recognize, are cleaned, and the cleanup can be withdrawn in bulk ([ADR-0126](../../adr/0126-upgrade-effective-repairs.md)).

### Date-style codes

- In amateur date-style codes (`MMDDYY_NNN`, `MMDDYY-NNN`), the separator is the studio identifier and is part of the identity: 一本道 (1pondo), パコパコママ (Pacopacomama), and カリビアンコムPR (Caribbeancom PR) use `_`, while カリビアンコム (Caribbeancom) uses `-`. The same day and serial number are two different videos.
- So normalization, identity comparison, and query variants in `catalog_rules` always keep the separator as is and never generate a variant with the other spelling. Only when a source gives a plain digit string without a separator do both count as a match.
- Spellings in file names found in the wild drift, so when stripping the code to display a title, both separators are let through; the value written into the code keeps the one the file name gave.
- The six digits must form a valid `MMDDYY`. If only the digit count mattered, `125735_816` in the phone recording `VID_20220818_125735_816` (December 57) would become a 一本道 code.

### Tokyo-Hot

The canonical spelling is lowercase: main series `n1234` and `k1234` are zero-padded to four digits, and the Red Hot spin-off is written `red-123`. The numbering uses only one letter, so its shape can't rule out names like `no0037_01`. It's therefore recognized only at the start of a name, or when the name already contains `tokyo-hot`. How the `k` and `red` lines are written on source sites is not obtained.

### Western release identifiers

Western releases are named "label or series + release date" (`DorcelClub.24.12.02.Christy.White.XXX.1080p`). This is an identity, not a code: `catalog_rules.western_release_identity` gives `DORCELCLUB.2024-12-02`, and code extraction always returns empty. Two-digit years are expanded with 70 as the cutoff, and four-digit years are kept as is. It's recognized only at the start of a token, never searched for mid-string; otherwise `E078. Redhead.Sucking.Big.Cock.And.Hard.Sex.2019.10.15` would get the series name `Sex`.

## Confirming a source returned the same release

- A code returned by a source counts as a hit only after it's compared with the code queried. javbus searches with the code as a keyword and takes the first result, so when it finds nothing it returns someone else's similar release (`SA-104 → AVSA-104`, `AR-301 → STAR-3016`).
- Use `catalog_rules.same_release_code()` for the comparison. It normalizes only benign differences: verified prefix aliases, DMM's `h_` marker, zero padding, and remake suffix letters. Sources that don't give a code aren't blocked (missing evidence isn't counter-evidence).
- Zero padding has exceptions. For letter segments registered in `SHORT_SERIAL_PREFIXES`, the short number and the zero-padded number are two releases (`MCDV-24` uncensored, `MCDV-024` censored), and numbers under three digits keep their original spelling. Letter segments registered in `SERIAL_WIDTHS` are zero-padded to the official width, and `HEYZO` is fixed at four digits ([ADR-0133](../../adr/0133-short-serial-and-korean-mib-prefix-provenance.md)).
- The review queue removes candidates by the same check; a row whose candidates are all removed doesn't enter the queue at all ([ADR-0035](../../adr/0035-javbus-is-a-fallback-and-official-replaces.md)).
- javbus is a fallback source: when another site has a value for the same field, its value doesn't count as evidence. For fields whose remaining sources after removal are all official, automatic writes can replace an existing value in the library; community sources still only fill empty fields (ADR-0035).
- Korean MIB codes (`catalog_rules.KOREAN_MIB_PREFIXES`) never ask JAV sources for either metadata or covers: `HA-101` and `MY-102` collide with Japanese releases that have exactly the same code, and code verification still passes, so the only option is not to ask for the whole prefix. Scraping, scanning, page cover fetches, cover batches, and log-based recovery, all five entry points, block them with `is_korean_mib_code()` (ADR-0133). Cross-work cover checks compare both the letter segment and the number segment.
- `catalog_rules.code_query_variants()` only expands search terms. Every result is checked against the original code in the library, and cached and network results are checked alike.
- The same code on JavDB may map to several source IDs, and you can't treat them as the same work based on code, runtime, or search order. First collect the matching source IDs; only if there's exactly one, fetch the details, and if there are several, report the ambiguity. Details, images, and resources keep using the source ID confirmed this time. When JavDB has an original title, it takes precedence, and the display title is kept separately as evidence.

The prefix equivalence table and the query table are two separate tables:

- Verified LUXU, BAZX, HA, and several MGStage prefixes can be normalized; other numeric prefixes are kept.
- Registering a row requires evidence for each group: compare title, runtime, cast, and cover between the MGStage product page and r18.dev; avbase groups both stores' entries as the same work; and in the library, that letter segment belongs to only one label.
- The full number in MGStage's official product detail path can corroborate its display id that omits the prefix. Covers, titles, and search URLs aren't grounds for identity.
- When DMM or r18.dev gives only a `content_id`, the label segment in it can verify the bare code, but it can't erase the MGStage prefix in the query. `390JAC-040` (MGStage distribution) and `JAC-040` (a different DVD compilation) must not be merged by the bare number.
- Variants that can't be proven return `identity_mismatch`. The raw snapshot is kept, but no field candidates are generated.

## Who counts as a creator

- A creator is the channel owner, not the person on camera. In file names, only `RT_@X - body…`, an explicitly labeled `女主@X` (female lead @X), and a Chinese name in the body can create a creator. A run of bare `@A @B @C` at the end is mutual promotion, and `📷：@X` is the photographer; neither creates one. Directory names serve only as candidate evidence for a creator ([ADR-0013](../../adr/0013-folder-names-are-candidate-evidence.md)).
- A release platform is neither a label nor a creator. On platforms like FC2 and myfans, the creator is the account of the actual seller. The platform itself is only a source entity, its links are registered as `catalog`, and `studio_sites.PLATFORM_ENTITIES` classifies it as a platform directly without looking for a "label website".
- An actress credited on an FC2 work has a performer identity, and the platform must not be recorded as the creator in passing; otherwise every seller's works on that platform would be filed under the same "creator".
- Repost channel watermarks aren't creator watermarks, and directory names can be disguises. Priority: on-screen watermark > online reverse lookup of the work name > file name text.
- Before applying creator-level tags, check the distribution of subdirectories under the file paths to confirm the creator isn't an aggregate directory. Giving an aggregate directory a single style tag would mark a batch of unrelated works as the same style.
- Releases named for rotating performers are labels or series and can't be taken as a personal account from the directory name alone. `classification.numbered_cast_shape` recognizes three naming patterns (prefix + number + person name, performer combination-number-title, and camel-case joined names plus a number). It reports only when one account has at least 3 works, more than half of the files match, and there are at least 3 performers; the prefix pattern also requires 3 of them to be performers already in the library. An account where the same person appears in most of the matching files is a personal or couple account. The attribution audit reports it as `label_shape`, which only enters review and doesn't generate a repair plan.
- For creators whose identity is pending verification, look up the page name on Japanese reference sites (sougouwiki, av_neme). General search engines don't index these sites, so a "not obtained" from searching general engines alone doesn't count as having looked. A page with the same name that lists works by 3 or more performers is recorded as a release name. The **Creator identity lookup** follow-up task at the end of a processing job looks this up automatically by the same rule ([ADR-0098](../../adr/0098-creator-identity-followup.md)); changing the entity type still goes through user review. Identity, occupation, and role in a work are recorded separately ([ADR-0095](../../adr/0095-entity-classification.md)).

## Original Japanese label names

A label's original Japanese name is looked up, not transliterated: romaji back to Japanese has no unique answer (`Hon Naka` could be `本中` or `ほんなか`). For how to look it up and the scripts, see [Maintainer harvest scripts](../../maintain/HARVESTS.md). The naming rules:

- Rename only when the source gives kanji or hiragana (`Celeb no Tomo → セレブの友`).
- Pure katakana is by default just the loanword spelling of an English brand, so the original English name is kept (`ムーディーズ` doesn't replace `MOODYZ`). This is only the default: romaji and free translations made by code sites don't count as English, and only an English name the label itself uses is kept. When the label's official website or official X account calls itself by a katakana name and the Latin name is only its romaji, it's also changed back to Japanese (`Akinori → アキノリ`). Labels whose official website itself writes a Latin name keep it (`BALTAN`, `GENEKI`).
- When the source also writes in Latin and the difference is only spaces and symbols, it doesn't count as a rename.
- Western labels with no JAV codes in the library, and FC2-PPV, are recorded as "not applicable"; don't write "not obtained", which would pose as a failed lookup.
- When different codes give different makers, hand it to a person: two companies are mixed under one label name in the library.
- When no code under any of a label's prefixes can be found, suspect the library's data first: often English file names or videos with Korean performers have been given a JAV label name that shares the prefix.
- Use the same standard when merging duplicate labels: if the Japanese side contains kanji or hiragana, keep the Japanese side; if it's pure katakana, keep the English side.
