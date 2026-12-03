---
kind: howto
---

<!-- translated-from: docs/zh-CN/dev/CODE_SEARCH.md sha256:82089675a615 -->

# Code search guide

**English** · [简体中文](../zh-CN/dev/CODE_SEARCH.md)

This guide is for contributors who need to locate a capability in the code: first pick the capability in the [Codebase map](CODEBASE_MAP.md), then locate the implementation, callers, and tests by endpoint, symbol, or error.

Run the following read-only queries from the repository root. The examples use PowerShell quoting, and they work the same in macOS and Linux shells. An `rg` exit code of 1 means no match; don't take it as proof that a capability doesn't exist.

## Locate the implementation from a request

When you know the API path, search the named routes and dispatch tables first, then check frontend callers and tests. For example, to locate video details:

```powershell
rg -n -F '/api/item' src/peach frontend/src tests frontend/test
rg -n 'q_item|GET_HANDLERS|dispatch_api_get' src/peach/web_router.py src/peach/web_catalog.py src/peach/routes_api.py
```

A query may also match neighboring endpoints. Check the actual handler's key, parameters, and response; don't treat similar function names as the same entry point. For page paths, also search `frontend/src/react/router/`. For endpoint conventions, see the [API reference](API.md); for page addresses, see [Page addresses](ROUTES.md); for frontend layering, see [Frontend](FRONTEND.md).

## Trace a symbol's definition and consumers

First limit the search to the capability's folder, then widen it to callers and tests. For example, to check write transactions:

```powershell
rg -n 'class LedgerDatabase|def write_transaction' src/peach/repository.py src/peach/web_state.py
rg -n -F 'write_transaction(' src/peach/web_item_edit.py src/peach/field_owners.py tests/test_field_owners.py
```

If the import comes from `web_contract.py`, continue to the module that actually defines it. When you set up a mock, check where the consumer looks up the name. For large files, locate with `rg -n` first, then read the relevant function and its calling context instead of printing the whole file.

## Find files by capability

Prefer file-name filters, and don't recursively print dependencies, build output, or real data.

```powershell
rg --files src/peach tests -g '*metadata*' -g '*scraping*'
rg --files frontend/src frontend/test -g '*routes*' -g '*settings*'
rg -n '取消|暂停|task_control' docs src/peach/task_control.py tests/test_task_control.py
```

When a search finds nothing, try page text, the API path, domain synonyms, or configuration keys. Page text lives in `resources/locales/zh-CN/*.json`: search the text to find the key, then search the code for the key. When an old implementation has been renamed or replaced, check the successor table in the [Dependency policy](DEPENDENCY_POLICY.md). When you really need historical evidence, limit the scope by file or symbol:

```powershell
git log -5 --oneline -- src/peach/task_control.py
git log -5 --oneline -S 'READ_ONLY_POST_ROUTES' -- src/peach/web_router.py
```

## Find tests from a change

For test ownership, see [scope_registry.toml](../../scripts/scope_registry.toml); for the test selection logic, see [change_impact.py](../../scripts/change_impact.py) and [test_runner.py](../../scripts/test_runner.py). The tests listed in the map are only starting points for reading; actual coverage is decided by the current registry, the change scope, and the test entry point.

```powershell
rg -n -F 'test_task_control.py' scripts/scope_registry.toml
rg -n 'task_control|web_tasks' scripts/scope_registry.toml
rg -n 'write_transaction|RevisionConflict' tests/test_field_owners.py
```

For environment setup, test selection, and delivery, see [Testing](TESTING.md).
