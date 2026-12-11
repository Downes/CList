# Chat loading audit and incremental map

S10h3d,2026-12-10. Chat31 is now demand-only; user omission validation pending.

| Entry/consumer | Existing contract and next requirement |
|---|---|
| Main Chat menu | index openChatButton now calls common openChatFromMenu. Ready handler returns session synchronously; missing handler uses existing startup.ensureGroups. Final dynamicp2p.js evaluation registers open:playChat. No Peer/session is created during registration. |
| Existing-chat menu toggle | chatButton toggles the overlay. Preserve hide/show semantics; cover before omission. |
| Feed Share to chat | ui.js calls shareToChat(itemID); dynamicp2p_share.js opens Chat and captures/queues item data. Before any new loading wait, capture the original item and connected-row/session ownership. Never reread another selected item after delivery. |
| Editor invites/direct share | editor-sharing.js/collab.js check active discussion and captured _p2pSession; sendCollabInvite returns a synchronous boolean. Preserve false when Chat inactive/unloaded; never replace it with a truthy Promise or auto-connect. |
| Etherpad send | etherpad_document.js captures active discussion/channels; unavailable Chat stays not-ready. Preserve captured owners and sendMessage semantics. |
| Annotation discovery | annotation-context.js checks typeof getPeerAnnotationStores, then reads current connected-peer stores. Missing Chat means no peer stores; never load/connect Chat for discovery alone. |
| Pop-out | Header calls openChatPopup; existing controller owns BroadcastChannel and window.open. Preserve user-gesture timing, opener ownership and cleanup. chat-popup.html has its own client/view scripts, outside this group. |
| Public chat | chat.html is an independent guest page with its own PeerJS/inline implementation. Preserve it separately; main-manifest omission is not evidence of guest-page behavior. |
| Auth/session teardown | Existing session/source guards and owned resources remain authoritative. Shared script readiness does not cancel PeerJS/library/mount work or prove immediate network teardown. Test loaded and unloaded login/logout cases before omission. |
| Create/Leave/list/heartbeat | S10h0-h2 ownership and wire-contract evidence remains required; do not bypass captured resolver/receipts. |

## Children

- h3a: audit + common main-menu readiness, fixture12 confirmed; user authorized progression.
- h3b confirmed:18 checks and normal feed-share/both menus. Capture view is common;31 implementation files remain eager.
- h3c confirmed:12 checks plus normal Chat/pop-out/annotation behavior; passive Node cases and independent page assets retained.
- h3d current: Chat31 onDemand through existing plan/loader.580 focused Node tests plus final49 focused rerun pass; actual31-script fixture29 and fresh normal menu/feed/auth/heartbeat/pop-out checks pending.

No new Chat switch, permission/category policy, service adapters or automatic connection
on account/catalogue discovery. Reuse common startup and existing MVC controllers.

Feed actions now call shareItemToChat; the late registered share handler passes the
captured source to existing enqueue. Capture source/row guards persist while queued
for PeerJS. Existing chat-only visibility policy is unchanged. Document Share behavior
is deferred separately; do not use that panel as evidence of feed sharing.

Current inventory387/foundation15/common241/all configured327; ten demand groups60
scripts. No new startup latency claim. Independent public/pop-out pages are unchanged;
mocked/asset evidence must not be equated with live guest/WebRTC operation.
