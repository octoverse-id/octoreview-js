# Versioning policy

Octoreview JavaScript SDK follows [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

## Release line policy

This SDK ships `0.x` releases until the server's first consumer integration passes, then
`1.0.0`. octonomy-php's "no 0.x" rule is deliberately not copied.

## Node version

Node 20 or newer (`engines`); CI tests 20, 22 and 24, and builds and loads both module formats
on 20.

## Server compatibility

| SDK | Server contract |
| --- | --- |
| unreleased (`main`) | `docs/openapi.yaml` at the commit in `testdata/contract/SOURCE` (server `main` at `e52520b`, released as `1.3.0`); `ratings.aggregate` needs server `1.3.0` or newer |
| `0.1.0` | server `1.0.0-rc.3` (`docs/openapi.yaml` at `20aca25`); its integration suite also passes against `1.0.0-rc.4`, `1.0.0` and `1.2.0` |

## The server image CI runs against

`SERVER_IMAGE` in the Makefile pins the `integration` job to one published image of the
server: `ghcr.io/octoverse-id/octoreview:sha-e52520bf432b299100b764da00d437de5a2dd420`, the server's `main` at the
namespace rating aggregate's merge (`0.1.0` shipped against `1.0.0-rc.3`; `1.0.0-rc.4` added
ETag/304 on review and rating reads; `1.2.0` was the last release pinned). Between releases it
may pin a `sha-<commit>` image of the server's `main` branch like this one; the pin moves to
`1.3.0` once that is tagged. A bump PR moves it (and refreshes
`testdata/contract` and `testdata/fixtures` with `make vendor-contract SERVER=<commit>` and
`make fixtures`). The weekly `contract-drift`
workflow runs the same suite against `:edge` and opens an issue when it fails.

## Rules

- Pre-1.0 breaking changes need a CHANGELOG migration note with before/after code.
- `docs/versioning.md` keeps a server/SDK compatibility table once the first release exists.
- Deprecated fields and methods keep working, with a warning, for at least one minor release.
- Version bumps and tags happen only in a `release/<version>` PR (see `docs/release.md`).
