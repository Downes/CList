# SH01 read-only request for the Collab server maintainer

Please inspect the currently deployed collab.mooc.ca implementation and report
findings. This is an audit, not authorization to modify/deploy anything. Do not
create/delete documents, change access, save edits, disclose credentials or make
test WebSocket connections that could create/persist resources.

Public Downes/collab latest listed commit is
ec0a2692ae5598c6fa13c267fead9e5c41a93102 (2026-10-24). Confirm the deployed commit
or relevant differences; don't assume the repository matches the running service.

Please answer:

1. Does allow_anonymous currently permit anonymous edit as well as read? What
   server-enforced rights prevent a read-link holder requesting edit mode?
2. Are there existing document-scoped editing invitations, distinct read/edit
   grants, revocation or expiry checks? List actual contracts if present.
3. What hosted read/edit interfaces exist for rich text, Slides and LaTeX? How is
   document format identified? Is there a content/read-render endpoint separate
   from metadata? For LaTeX, how is rendered-output freshness represented?
4. Can hosted standalone editing be enabled/disabled per document or invitation
   while embedded CList editing remains available? Explain enforceable behavior
   versus merely presenting/hiding UI. Public client labels/Origin alone do not
   prove which client software someone uses.
5. Are metadata/access route handling or encoded namespaced IDs different from
   the published api.js? Any explanation in existing logs for the previously
   reported metadata404, without exposing document content or secrets?

Desired future behavior:anyone holding an editing invitation may edit without a
CList account; independent reading invitations must not grant edit by changing a
URL suffix. User also wants an option for CList-only editing versus also offering
the hosted editor. Concrete protocol and default are not decided. Please identify
gaps and recommend a minimal contract; do not implement it in this audit.
