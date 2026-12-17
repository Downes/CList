# ORCID in CList

Use **Accounts → Add Account → ORCID** to connect your iD. Existing CList login
is unchanged. You may enter an iD/profile URL manually, or sign in to ORCID so
CList can obtain the iD directly. You do not need an iD before starting sign-in.

## Sign in with ORCID

1. The standard local/hosted CList account form autofills public client ID
   `APP-NUH7R6B99S9SWU27`. Keep it for normal testing. Other hosted domains use their
   own registered application client ID; existing saved account overrides survive.
   Register the exact callback displayed there in ORCID Developer Tools. For the ORCID-compatible
   desktop hostname it is `https://localhost.mooc.ca:51888/redirect.html`; hosted CList uses
   `https://clist.mooc.ca/redirect.html`. Each independent deployment must have a
   client registration permitting its actual callback. Localhost/port acceptance
   still needs live provider validation; no server workaround is introduced.
   Launch with `--host localhost.mooc.ca` and open that address before sign-in.
   Updated desktop builds provision/upgrade the certificate for both local names.
2. Enter an account name/title and click **Sign in with ORCID**. ORCID opens a
   popup where you enter your email/password. **Register and connect with ORCID**
   starts with ORCID's registration screen for people who need a new iD.
3. ORCID returns to CList's existing callback page. CList verifies the signed
   identity token, then fills your iD into the original account form.
4. Click **Add Account** or **Save Changes** to save using normal encrypted account
   storage. Sign-in alone does not write the account. A client ID can also be
   saved before sign-in if you want to finish connecting later.

Only `openid` scope and `response_type=id_token` are requested. No API access token,
client secret, token exchange, proxy or intermediary server. The short-lived ID
token stays transient and is discarded after verification; it is not persisted
in account records, browser storage, logs or URLs after callback handling.

Saved account data contains type ORCID, title, grouped orcidId, optional public
clientId and empty permissions. Manual iD entry still needs no developer setup.
Saved iDs are not portable identity proofs; no persistent verified status is claimed.
Changes to the form, account view or CList session expire pending sign-in results.

## Public profile and editing

Open **Me → Identity → ORCID** to select a saved account and read its public
biography, employment, education, funding and works. The panel's **Sign in with
ORCID** opens the same account setup form. Use **Edit account / iD** to open the
normal Accounts list and select an existing account to edit or sign in again.

**Sign in / edit on ORCID** opens ORCID's own editor. Closing it refreshes the
captured account if it is still current. Only public data can be read. JSON,
BibTeX and Markdown CV exports remain available; BibTeX summaries omit unknown
contributors rather than inventing authors. Removing an account in CList does
not remove its ORCID record or sign out of ORCID.

No automatic DID AKA or publication metadata changes.

## Choose whether to include ORCID in your DID

Open **Me → Identity → Public Accounts**. Select your saved ORCID account and click
**Update DID** to include its canonical profile URL under `alsoKnownAs` in your
public DID document. **View DID document**, below the DID status message, lets
you inspect the published file and remains available after update feedback. The same option is available in the normal ORCID account
form; saving that flag alone does not publish a DID update.

Uncheck ORCID and click **Update DID** to remove that account's profile link.
Other links remain. Uncheck/update before deleting the account or changing its iD
if you want its old published link removed. This is your declared public identity
link, not a stored ORCID authentication proof. Local-only CList storage has no
hosted DID document to update. Public profile reads remain
anonymous, direct and on demand. ORCID sign-in code has its own on-demand group;
the account schema does not load the verifier at startup.

Protocol: [ORCID OpenID discovery](https://orcid.org/.well-known/openid-configuration).

## Instance configuration

The client ID is public, not a credential. Standard domain defaults live in
`defaults.js` → `CList.defaults.ORCID_CLIENT_IDS`, keyed by exact hostname. Unknown
hosts receive no standard ID. An explicit `CList.config.orcidClientId` overrides
the domain default (empty disables it). Host administrators can deploy their own
map/override now. A CList instance setting in the admin UI is planned; current
App Settings manages external service servers and does not yet persist instance
configuration. No secrets or new server dependency are introduced by autofill.

## Optional ORCID credit on standalone HTML pages

Open **Accounts**, edit your ORCID account, and set **Include my ORCID as a creator
(HTML pages only; keeps DID and existing credits)**. Save the account. The setting
starts off for new and older accounts; it is separate from your public DID choice.
It is configured here once, not displayed or requested again in Post.

When enabled, **To Web Page** adds the saved ORCID credit to new HTML publications
automatically. Other formats skip it. Enable it on only the ORCID account you want
to use; if more than one is enabled, correct the settings rather than silently
choosing an identity. Changing the preference while a publication is preparing
expires the old consent and requires an explicit retry.

The published HTML gains supplemental structured metadata. Your DID remains the
primary creator identifier and ORCID is an additional link. Existing author
credits, citations and structured data are preserved; the editor text is unchanged.
The original DID/ORCID pairing is retained on Republish so the old creator's ORCID
is not reassigned to another publisher. Turning off the preference stops adding it
to new pages; it does not strip existing attribution from older documents.
Ordinary social/blog posts and native file exports are unchanged.

To inspect it, open the published HTML and View Page Source (Ctrl+U in Firefox).
Find `data-clist-creator`: the JSON block's creator `@id` is your DID and `sameAs`
is your ORCID URL. This metadata need not appear as visible text on the page.
