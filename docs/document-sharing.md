# Sharing collaborative documents

CList shares Collab, Slides and LaTeX documents through invitations. You choose a
reading or editing link, then copy it, send it to Chat, post an announcement through
publishing accounts, or publish it in your public stream. Creating a link and
announcing it are separate actions.

## Share a document

Open an owner document in its editor and choose Share. New invitation-based
documents show Create reading link and Create editing link. Creating a link does
not post it anywhere. Check current settings reads settings; it does not open an
announcement composer.

First Share from a local Collab draft now retains its text and references while
connecting, using the existing document state. If setup fails before handoff, the
local editor remains available. A different remote document with the same name is
not silently overwritten or merged. This preservation change has focused automated
coverage; its dedicated browser/live check is recorded in the progress map.

Reading links open rich text, Slides presentations or live LaTeX source in CList's
Read pane. Editing links open the corresponding editor. PDF is optional LaTeX export,
not the shared source view. The server's standalone tools currently support rich text
only; Claude's hosted Slides/LaTeX viewer request remains a future handoff.

Treat invitation URLs as access keys. Anyone holding an editing link can edit;
recipients do not need a CList account. Copy new links before reloading:the server
cannot recover their private proof. Existing links remain valid, but after reload
Share may list them without offering Copy because CList no longer has that proof.
You can explicitly create another link.

The hosted-editor checkbox controls availability of the server's standalone editor.
Turning it off leaves editing through CList available. It does not revoke editing
invitations or change reading access, and it is not a ban on arbitrary compatible
clients. Revoke link removes that invitation's document access. It cannot withdraw
copies of previously published announcements.

Older documents retain the earlier Co-edit link and Read-only link panel. They are
not silently converted to invitation-based documents. New documents created directly
in the Collab editor use the new panel too; Chat creation is not required.

## Send a link to Chat

With a discussion open, choose Chat beside the selected invitation. Main and pop-out
Chat show an Read in CList action. The advertised role is a description; the document
server checks actual access when the recipient opens it.

Start document in Chat asks for a title and Collab, Slides or LaTeX. It creates a
blank document and an editing invitation; it does not copy the transcript. Existing
destination content gets Open/Save/Cancel review. When no peer send is accepted,
creation still succeeds:a local invitation card and Copy editing link remain
available. Peer dispatch does not prove that another person read the invitation.

## Post an announcement to publishing accounts

Choose Post beside the selected invitation. Edit the announcement, choose Post to
open the existing account picker, select destinations and use the final Publish
action. Cancel returns to the document. The announcement has its own title/body;
it does not inherit private tags, references, reply targets or local-page identity.

Long announcements preserve the complete invitation URL. A destination whose limit
cannot fit the link reports failure without posting a broken link. Destination
results remain separate. Partial or unconfirmed results keep the composer open;
review them before another action. Previously attempted destinations are protected
within that composer. Nothing is automatically retried. Newer draft edits survive
a completed publication.

## Publish to your public stream

Choose Public stream beside the selected invitation. Select an enabled CListBin
account, enter a message and choose Publish publicly. Opening or closing this
confirmation panel does not publish anything.

This stream is public, not followers-only. Anyone reading it can obtain the selected
reading or editing invitation. CList does not need or retrieve a list of your followers.
It reuses the existing public pages outbox, preserving earlier published page entries.

After success, Open public stream shows the JSON outbox. Look for the document title
and clistAnnouncement entry containing the selected link. If this is your first
stream, use the existing Me identity setup/Update DID action to advertise the outbox.
CList does not update identity or document access automatically.

Check published stream reads the result without posting again. Save stream settings,
when offered, saves discovery metadata without uploading again. Update existing
stream rebuilds known catalog resources from the saved announcement source; it
cannot create replacement resources. If a newly created catalog's identity was
lost with its response, inspection is required rather than an automatic repeat.

## Read announcements from someone you follow

Open Following and choose Read announcements beside a person. CList reads that
person's public identity profile and its advertised outbox on this explicit action.
There is no background polling. Missing outbox and empty announcement results are
explained; ordinary published-page entries are not mistaken for document invitations.

Current discovery supports CList did:web user profiles and the first200 inline
outbox entries, with a warning when more are omitted. Other identity methods,
pagination and announcement retraction controls remain future work. Read in CList
uses the original selected invitation; revoked or expired access remains a server
decision.

## Validation and remaining work

User checks have confirmed rich-text reading/editing links, main/pop-out Chat
opening, no-peer creation/link copying, announcement Cancel preserving the document,
Following/Unfollow, and public reading-link publication/stream inspection. Automated
client tests use mocked service boundaries; they are separate from server protocol
and live multi-user evidence.

The Slides reader and Read in CList pane visibility are user-confirmed (PASS:34). LaTeX reading,
Slides/LaTeX hosted tools, forwarding controls for invitation holders,
format-aware owner document browsing need further work or specific validation. Local-draft promotion is implemented
and user confirmed PASS:33 checks and sharing works properly. These remain tracked in the [AI progress map](ai/document-sharing-plan.md).
The server API documents passive invitation revalidation every5 seconds; a detailed
maintainer test report for the invitation enforcement matrix is still outstanding.


## Reading shared slides

Click Share on the Slides toolbar, create a reading link, then Read in CList.
For a local deck, first Share connects that deck without discarding its content.
Log in first. A local deck gets a fresh sharing identity; its display title is separate.
Creation failures keep the local deck and display an error. Existing server documents
are not overwritten to share a new local deck.
The slides appear in Read with Previous/Next buttons and live content updates.
Reading does not replace the document in Write or offer editing controls. The
reading invitation controls access; it does not use your owner account credentials.
The server currently offers standalone tools for rich text only.

Reading invitation rows for rich text and Slides include Read in CList alongside
Copy and announcement actions. It opens the reading view and closes the sharing
panel after success. Editing invitation forwarding remains separate future work.

Read in CList reveals the Read pane even when Write was maximized. The editable
document stays in Write. A recipient can use the reading invitation in their own
CList; current reader support covers rich text and Slides. Shared collection/list
reading through this invitation contract is future work.


## Reading shared LaTeX

A LaTeX reading invitation opens the live source in Read, without editing controls.
Source updates appear there; your document in Write remains intact. PDF is strictly
an optional export, not the shared document's reading view. Export PDF sends the
captured source to the existing compiler using your CList sign-in and offers a
Download PDF link. Source reading needs no sign-in. No compile request happens just
from opening the reading link. Later source changes mark the PDF export out of date;
the source remains visible throughout. User confirmed the source-reading fixture
(PASS:25) and normal LaTeX reading link. Optional live PDF export is separate.


## Forwarding a reading invitation

A shared document's Read view offers Copy reading link. It copies the same reading
invitation you used, so another recipient gets the same reading permission and
expiry/revocation limits. It does not create another invitation or offer owner
settings. The invitation remains private until you choose to copy/send it. Copying
does not itself post or send anything. Editing-link forwarding is separate work.


## Forwarding an editing invitation

After opening a document through an editing invitation inside CList, choose Share.
The panel offers the same editing link with Copy, Chat when a discussion is open,
and Post. It has no owner settings or new-link controls. Anyone receiving it gets that invitation's existing edit access and
expiry/revocation limits. It does not create an independent invitation. Switch to
another document or session and old controls expire. Owner-mode Share remains the
place for managing access. Post uses the existing announcement composer; Cancel preserves the document.
No new invitation is created by copying or announcing the existing one.


## Reusing invitations and adding them to Chat

Each Create reading/editing link adds another independent invitation. Reuse an
existing invitation's Copy or Chat action when its private link is still available;
revoke unneeded invitations explicitly. Share shows counts and a scrollable history.
No old invitation is removed automatically. After reload, an old invitation may be
listed without its private link; the server cannot recover that secret.

Share -> Chat adds a card in your current chat even if nobody else is connected.
Local-only feedback means nobody received it; it is not queued for people who join
later. Peer acceptance, uncertain delivery and local preview are separate outcomes.
You can use Open in CList on the local invitation card to open it through its
invitation access rather than owner mode.


Chat invitation cards are session-only and disappear when CList reloads. Reusing a
card means reusing it within that session. To test after a reload, create/open the
chat and test invitation card afterward. No durable Chat history is implied.


## Announcing a reading invitation

In a shared Read view, Share reading link opens Copy, Chat (if a discussion is open)
and Post for that same reading invitation. It does not create a new link, grant edit
access or expose owner settings. Post uses the existing announcement composer;
Cancel preserves Read and Write. The Write editor can contain a different document.
Source reading never requires compiling/exporting PDF. Start Chat after any reload;
old Chat cards are not restored.


## Opening saved documents

Load -> Collab documents checks a selected document's recorded format before opening
Collab, Slides or LaTeX. It keeps the document's exact identity and uses the existing
draft review. Older documents without format metadata ask you which editor to use;
Cancel makes no editor change and choosing does not convert access policy. Documents
missing or inaccessible on the server are not recreated by selecting a stale row.
This does not add content previews or change what the server lists.


Current consolidated validation (2026-12-12):2239 Node tests pass; the combined
22-fixture/481-check browser run and normal CList smoke are user-confirmed. Server list metadata and hosted
Slides/LaTeX-source viewers remain separate work. This does not establish a complete
live multi-user authorization or delivery matrix.
