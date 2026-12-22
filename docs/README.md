# CList documentation

JavaScript files are grouped by service and feature; see the [directory guide](js-organization.md).

AI coding tools must begin each coding session with
[CList first principles for AI](ai/first-principles.md), the compact design context
derived from the [full article](first-principles-for-learning.md).

Future integrations must follow [Service loading guidance for AI](ai/service-loading.md)
to preserve startup optimization; see also [Adding a service](adding-a-service.md).

Account-aware JavaScript loading is planned in the
[AI implementation plan and progress map](ai/selective-loading-plan.md).
Current startup behaviour remains documented in [Startup sequence](startup.md).
Priority guest-first startup now follows the separate [fast-startup progress map](ai/fast-startup-plan.md).
The additional [identity, migration and administration loading plan](ai/management-loading-plan.md) records the next implemented groups and validation status.
The [S01 findings and baseline protocol](selective-loading.md) and
[complete script snapshot](ai/selective-loading-inventory.md) record the initial audit.

Future service requests and confirmed letter categories are tracked in the
[Planned services support list](planned-services.md).
See [Sharing collaborative documents](document-sharing.md) for the current user workflow.
Multi-file LaTeX development follows the [incremental project plan](ai/latex-project-plan.md),
including [Claude’s initial server audit/contract request](ai/latex-project-claude-request.md).
[Common collaborative editor functions](collaborative-editor-functions.md) records
existing patterns and verified shared APIs as they are extracted for reuse.
Collaborative document sharing follows the [AI plan and progress map](ai/document-sharing-plan.md),
with the [adopted contract](ai/document-sharing-contract.md) and
[SH03 server implementation request](ai/document-sharing-sh03-server-request.md).
The [SH01 investigation](ai/document-sharing-sh01-audit.md) keeps source,
live read-only and user-browser evidence separate.
Broader planned work, including additional proxy servers, is in the [roadmap](roadmap.md).
To run your own CList service host with the Admin → Server view, follow
[Server monitoring for CList services](server-monitoring.md) (Beszel + server_status).

| Area | Audience | Starting point |
|---|---|---|
| This `docs/` directory | People using CList and service developers seeking an explanation | [Testing CList](testing.md) and [How CList publishes your work](publish_structure.md), including the service API and detailed technical reference |
| [AI instructions on GitHub](https://github.com/Downes/CList/tree/main/docs/ai) | AI coding tools working on CList | [Testing instructions](https://github.com/Downes/CList/blob/main/docs/ai/testing.md) and [publishing coding instructions](https://github.com/Downes/CList/blob/main/docs/ai/publishing.md); also follow [AGENTS.md](https://github.com/Downes/CList/blob/main/AGENTS.md) |

Human documentation belongs directly in this directory, deployed at
`/srv/www/clist.mooc.ca/docs`. Task-specific AI instructions belong in `ai/`.
Keep the human documentation and AI instructions synchronized when behaviour or
contracts change.

Existing architecture and technical references remain at the top level of this
directory, including [the combined publishing guide](publish_structure.md),
[service integration](adding-a-service.md), [reader workflow](reader-workflow.md),
and [data contracts](data-contracts.md).
They support both audiences. The human testing guide explains how to run checks;
the AI testing instructions define verification and reporting responsibilities.

For the current module boundaries, including calendar and additional editors, see
[Architecture](architecture.md) and [Editor structure](editors_structure.md).
Historical plans and dated test counts describe their recorded checkpoints; use
the latest testing checkpoint for current automated results.

ORCID identity association: [scope/progress](ai/orcid-association-scope.md) and
[withdrawn server request](ai/orcid-helper-implementation-request.md).

[Connecting ORCID:public client registration and account settings](orcid.md).
