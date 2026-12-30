/// <reference path="../reader/reader-types.js" />
// Shared JSDoc contracts for CList's plain JavaScript. No runtime code.
// Read docs/data-contracts.md before extending these definitions.

/**
 * Transient collection storage session, outside all presentation state.
 * @typedef {Object} CListCollectionSession
 * @property {string} storeUrl
 * @property {string|null} username
 * @property {string|null} token
 * @property {CryptoKey|null} encKey
 * @property {(function():boolean)|null} [isCurrent]
 */
/**
 * Normalized stored/legacy collection with storage identity and UI name alias.
 * Unknown record/member extensions remain open; credentials are not record fields.
 * @typedef {Object.<string, *> & {key:string,id:(string|null),title:string,name:string,
 * items:CListCollectionMember[],publishedUrls:CListPublishedCollectionUrl[]}} CListCollectionBrowseRecord
 */
/**
 * @typedef {Object} CListCollectionBrowseState
 * @property {number} generation
 * @property {string} phase
 * @property {string|null} selectedKey
 * @property {string|null} confirmKey
 * @property {boolean} busy
 * @property {string|null} error
 */
/**
 * @typedef {Object} CListCollectionImportState
 * @property {number} generation
 * @property {string} phase
 * @property {boolean} busy
 * @property {string|null} error
 */
/**
 * @typedef {Object} CListCollectionOpeningState
 * @property {number} id
 * @property {string} phase
 * @property {boolean} busy
 * @property {string|null} error
 */
/**
 * @typedef {Object} CListCollectionMembershipState
 * @property {boolean} busy
 * @property {string} phase
 * @property {string|null} error
 */

/**
 * Private capture for one Dropbox file operation. Never store in CList.state.
 * @typedef {Object} CListDropboxSession
 * @property {CListServiceUseGuard} [serviceUse] Original service lifetime, outside presentation state.
 * @property {string} username
 * @property {string} storeUrl
 * @property {string} token Storage-session token; distinct from data.id (Dropbox access token).
 * @property {string} key Original account key.
 * @property {string} expectedValue Original decrypted account JSON; advanced only by this operation's refresh.
 * @property {CListAccountData} data Detached account including service extensions.
 * @property {string|null} permission
 */
/**
 * Safe Dropbox upload receipt, independent of later panel/session changes.
 * @typedef {Object} CListDropboxSaveReceipt
 * @property {string} name
 * @property {string} path
 * @property {string|null} id
 * @property {string|null} rev
 */
/**
 * @typedef {Object} CListDropboxSaveState
 * @property {boolean} busy
 * @property {string} phase
 * @property {string|null} error
 * @property {CListDropboxSaveReceipt|null} receipt
 */
/**
 * Dropbox picker presentation. Bodies, accounts and tokens stay in private captures.
 * @typedef {Object} CListDropboxLoadState
 * @property {number} generation
 * @property {string} phase
 * @property {boolean} busy
 * @property {number} count
 * @property {string|null} selected Selected filename only.
 * @property {string|null} error
 */

/**
 * Prepared local file export. Never contains editor APIs, handles or credentials.
 * @typedef {Object} CListLocalFileOutput
 * @property {string} value Exact serialized file contents.
 * @property {string|undefined} name Suggested original/native filename.
 * @property {boolean} raw Native or unwrapped loaded file.
 * @property {string} mimeType
 * @property {string|undefined} title
 */
/**
 * @typedef {Object} CListLocalFileReceipt
 * @property {'saved'|'downloaded'|'cancelled'} status Downloaded means browser handoff only.
 * @property {string} [name]
 */
/**
 * Local-save progress only; transient captures and session credentials stay private.
 * @typedef {Object} CListLocalFileSaveState
 * @property {boolean} busy
 * @property {string} status
 * @property {{status:string,receipt:(CListLocalFileReceipt|null),metadataError:(string|null)}|null} [result]
 * @property {string|null} [error]
 */
/**
 * My Pages presentation state. Page records, encryption keys and delete receipts are private captures.
 * @typedef {Object} CListMyPagesState
 * @property {number} generation
 * @property {string} phase
 * @property {'date'|'title'|'format'} sortKey
 * @property {'asc'|'desc'} sortDir
 * @property {number|'All'} pageSize
 * @property {number} pageIndex
 * @property {'load'|'delete'|null} busy
 * @property {string|null} error
 */

/**
 * Global write-pane tags and session-scoped collection suggestions. No credentials/keys.
 * @typedef {Object} CListWriteTagsState
 * @property {string[]} selected Exact, case-preserving selected tags.
 * @property {string[]|null} collections Null until a successful read; reset on storage/session changes.
 * @property {string} query Unsubmitted global input draft.
 * @property {boolean} dropdown
 * @property {string|null} offer Captured candidate for optional collection creation.
 * @property {number} version Control lifetime; replaced input/offer callbacks expire.
 * @property {number} requestId Collection-read lifetime.
 * @property {boolean} loading
 * @property {boolean} creating
 * @property {{name:string,status:('pending'|'created'|'exists'|'failed'),error:(string|null)}|null} creation
 * @property {string|null} error
 */

/**
 * Reference panel lifecycle, separate from CList.state.references data.
 * @typedef {Object} CListReferencesPanelState
 * @property {number} generation Render/control lifetime; old rows cannot mutate a replacement list.
 * @property {boolean} open Controller-owned visibility, not inferred from DOM classes.
 * @property {boolean} busy One controller Annotate/collection-helper dispatch at a time.
 * @property {number} actionId Monotonic asynchronous action identity.
 */

/**
 * Generic Save destination panel state. Saver/account/content captures are transient.
 * @typedef {Object} CListSavePanelState
 * @property {number} panelId Monotonic destination-list generation.
 * @property {number} operationId Monotonic save-dispatch generation.
 * @property {boolean} busy Retained across list rebuilds until the dispatched saver settles.
 * @property {'ready'|'saving'|'complete'|'failed'} phase Saver settlement, not proof of a remote write.
 * @property {string|null} destination Selected destination label, never credentials or body content.
 * @property {string|null} error
 */

/**
 * Captured loaded-page properties used by page/collection publication; extensible.
 * @typedef {Object.<string, *> & {kind: string, id?: string, pageKey?: string,
 * service?: string, accountInstance?: string, serviceId?: string, url?: string,
 * title?: string, mimeType?: string, collectionKey?: string, format?: string,
 * revision?: number, references?: CListReference[], authorDid?: string|null,
 * creatorOrcid?: string, creatorDid?: string|null}} CListWebPageSource
 */

/**
 * @typedef {Object} CListWebPageRequest
 * @property {string} title
 * @property {string} content Captured viewable editor output.
 * @property {string} [creatorOrcid] Explicitly chosen canonical public creator URI; additive to authorDid.
 * @property {string|null} [creatorDid] DID paired with this ORCID credit; retained original creator on republish.
 * @property {string} mimeType
 * @property {CListWebPageSource|null} page Captured before awaiting the editor.
 * @property {string|null} authorDid
 * @property {string} service
 */

/** @typedef {CListAccountSession & {authorDid: (string|null)}} CListWebPageSession */

/**
 * Encrypted page:* payload, separate from native PageStore documents.
 * @typedef {Object} CListPublishedPageRecord
 * @property {string} id
 * @property {string} title
 * @property {string} url
 * @property {string} service
 * @property {string} mimeType
 * @property {string} accountInstance
 * @property {string} publishedAt
 * @property {string|null} authorDid
 * @property {string} [serviceId]
 * @property {string} [creatorOrcid] Optional public ORCID attribution from an explicit standalone HTML publication.
 * @property {string|null} [creatorDid] Original DID paired with this supplemental ORCID credit, independent of current publisher/authorDid.
 * @property {string} [derivedFrom]
 */

/**
 * Successful publication is separate from the subsequent metadata write.
 * @typedef {Object} CListWebPageOutcome
 * @property {'published'|'unconfirmed'} status
 * @property {string|null} url
 * @property {string} id
 * @property {CListWebPageSource|null} loadedPage
 * @property {{publicationUrl: string, format: string}|null} localPublication
 * @property {string|null} metadataError
 * @property {boolean} forked
 */

/**
 * @typedef {Object} CListWebPageDependencies
 * @property {function(string): {assert: function():void}} [captureService] Original transient service lifetime.
 * @property {{publish?: Function, update?: Function}} adapter Existing bin adapter.
 * @property {CListAccountData} account Transient account properties, outside operation state.
 * @property {function(): string} createId
 * @property {function(): string} now
 * @property {function(string, string, string, string, Object=): string} embedIdentity
 * @property {function(CListPublishedPageRecord): Promise<string>} saveRecord
 * @property {function(string, string, Object): Promise<{id: string, pageKey: string, forked: boolean}>} touchRecord
 * @property {function(string, Object): Promise<void>} recordLocalPublication
 * @property {function(): void} assertSession
 */

/**
 * Transient AT Protocol session; selected-account publishing does not reuse reader credentials.
 * @typedef {Object} CListBlueskySession
 * @property {string} accessToken
 * @property {string} did
 * @property {string} pds
 */

/**
 * Credentials captured by the panel before data operations. Never persisted.
 * @typedef {Object} CListAccountSession
 * @property {string} storeUrl
 * @property {string} token
 * @property {CryptoKey} encKey
 * @property {function(): boolean} [isCurrent] Optional owner-lifetime guard, checked before readiness, hooks, encryption and persistence.
 * @property {function(string,string): Promise<void>} [put] Optional captured encrypted-account persistence dependency.
 */

/**
 * @typedef {Object} CListAccountSaveRequest
 * @property {string} key Storage key, separate from the service's credential id.
 * @property {CListAccountData} data Parsed properties, retaining service extensions.
 */

/**
 * @typedef {{label:string,text:string}} CListAccountHelpItem
 */

/**
 * Service-owned help metadata. No account values or credentials.
 * @typedef {{label:string,url?:string,path?:string}} CListAccountGuideLink Exactly one of an absolute url or instance-relative path.
 */

/** @typedef {{label:string,text:string,links:CListAccountGuideLink[],steps?:{text:string,links?:CListAccountGuideLink[]}[]}} CListAccountGuideStage */
/** @typedef {{create:CListAccountGuideStage,connect:CListAccountGuideStage,instance?:{label:string,placeholder:string,suggestions?:{label:string,value:string}[]}}} CListAccountOnboarding */

/**
 * @typedef {{intro?:string,introAction?:{label:string,action:'exportAccountData',suffix:string},fields:CListAccountHelpItem[],create:CListAccountHelpItem[],edit:CListAccountHelpItem[],onboarding?:CListAccountOnboarding}} CListAccountHelp
 */

/**
 * @typedef {Object} CListAccountSchema
 * @property {string} type
 * @property {CListAccountHelp} [accountHelp] Service-owned modal field and action explanations.
 * @property {boolean} [instanceFromKey]
 * @property {{label: string, placeholder?: string, default?: string}} kvKey
 * @property {Array<{key: string, label: string, editable?: boolean,
 * inputType?: string, placeholder?: string, default?: string|boolean}>} fields
 */

/**
 * @typedef {Object} CListAccountFormCallbacks
 * @property {function(): void} close
 * @property {function(string): (CListAccountFlow|null)} getAccountFlow
 * @property {function(string, CListAccountData): void} updateAccount
 */

/**
 * @typedef {Object} CListAccountForm
 * @property {function(CListAccountSchema, string, Object): void} build
 * @property {function(boolean=): CListAccountSaveRequest} read Capture form values; validates by default.
 * @property {function(): boolean} isDirty
 * @property {function(boolean): void} setDirty
 */

/**
 * Scoped interface for service-owned form controls. Includes no credentials.
 * @typedef {Object} CListAccountFormContext
 * @property {HTMLElement} root This panel, never the document.
 * @property {HTMLElement} container Schema fields container.
 * @property {'create'|'edit'} mode
 * @property {string} key
 * @property {CListAccountData} data Detached initial account properties.
 * @property {function(): boolean} isDirty
 * @property {function(): boolean} isCurrent Captured form generation, visible form and original login lifetime.
 * @property {function(): void} close
 * @property {function(string): (CListAccountFlow|null)} getAccountFlow
 * @property {function(CListAccountData): void} updateAccount Synchronize service-side changes into the form and panel data.
 */

/**
 * Optional extensions registered at CList.accountHooks[serviceType].
 * prepareSave has no DOM access; view hooks belong to the service's UI module.
 * @typedef {Object} CListAccountHooks
 * @property {function(CListAccountData): (CListAccountData|Promise<CListAccountData>)} [prepareSave]
 * @property {function(CListAccountFormContext): void} [decorateForm]
 * @property {function(CListAccountData): string} [didAlias] Pure canonical public identity URL; service-owned validation, no network or credentials.
 * @property {function(CListAccountSaveRequest, CListAccountReauthorizationOptions=): (void|Promise<void>)} [reauthorize]
 */

/**
 * One mounted account panel's interface to service-specific account UI.
 * @typedef {Object} CListAccountFlowContext
 * @property {HTMLElement} container Service form container, scoped to this panel.
 * @property {function(): void} back Return to the account type picker.
 * @property {function(): void} finish Close the add-account flow.
 * @property {function(): CListAccountRecord[]} getAccounts Current panel accounts.
 * @property {function(): Promise<CListAccountRecord[]>} reloadAccounts Refresh panel accounts.
 * @property {function(string): Promise<void>} refreshList Refresh the account list for a store URL.
 */

/**
 * Factory result cached separately for each panel. Factories perform no I/O.
 * @typedef {Object} CListAccountFlow
 * @property {function(): void} open Render and wire the service's add form.
 * @property {function(Object): Promise<void>} [manageChannels] Discord's shared add/edit channel UI.
 */

/**
 * Ciphertext returned by the KV storage facade; decrypt before parsing.
 * @typedef {Object} CListEncryptedKVRecord
 * @property {string} key
 * @property {string} value Encrypted value, not JSON text.
 */

/**
 * Account wrapper used in CList.accounts and returned by getAccounts().
 * @typedef {Object} CListAccountRecord
 * @property {string} key
 * @property {string} value Decrypted JSON text; use parseAccountValue().
 */

/**
 * Trusted recognition metadata, independent of runtime schemas/permissions.
 * Contains no credentials, service URLs or executable handlers.
 * defaultsKey names the window.CList.defaults address a type needs; blank there means not offered.
 * @typedef {{type:string,label:string,icon:string,readerGroup?:string,defaultsKey?:string,readable?:(account:CListAccountData)=>boolean}} CListAccountTypeDescriptor
 */

/** Trusted local editor discovery; contains no executable handler, account or content.
 * requiresDefaults lists window.CList.defaults addresses it needs; any blank one hides it.
 * @typedef {{key:string,group:string,label:string,icon:string,contentTypes:ReadonlyArray<string>,requiresRegistration:boolean,requiresDefaults?:ReadonlyArray<string>}} CListEditorFeatureDescriptor */
/** @typedef {Object} CListEditorFeatureCatalog
 * @property {function(CListEditorFeatureDescriptor):CListEditorFeatureDescriptor} register
 * @property {function(string):(CListEditorFeatureDescriptor|null)} get
 * @property {function():CListEditorFeatureDescriptor[]} list
 */

/** Search discovery only, independent of reader request/row handler implementations.
 * @typedef {{key:string,group:string,label:string,icon?:string,logoSrc?:string,requiresLogin:boolean,requiresAccount:boolean,partialSearch?:boolean}} CListSearchProviderDescriptor */
/** @typedef {Object} CListSearchProviderCatalog
 * @property {function(CListSearchProviderDescriptor):CListSearchProviderDescriptor} register
 * @property {function(string):(CListSearchProviderDescriptor|null)} get
 * @property {function():CListSearchProviderDescriptor[]} list
 */

/**
 * Trusted extensible metadata registry, not service dispatch or authorization.
 * @typedef {Object} CListServiceCatalog
 * @property {function(CListAccountTypeDescriptor):CListAccountTypeDescriptor} registerAccountType
 * @property {function(*):(CListAccountTypeDescriptor|null)} getAccountType
 * @property {function():CListAccountTypeDescriptor[]} listAccountTypes
 * @property {function(*):boolean} offered
 */

/**
 * Parsed account properties. Service-specific properties remain open-ended.
 * Optional fields may be missing on older records. Parsing is not validation.
 * @typedef {Object.<string, *> & {type?: string, instance?: string,
 * title?: string, permissions?: string, id?: string, serviceUrl?: string,
 * database?: string, collectionSlug?: string, collectionId?: string,
 * collectionItems?: string, includeCreator?: boolean, pwsOwnerDid?: string,
 * pwsStage?: ('prepared'|'attempted'|'denied'|'connected'), pwsPreparedUrl?: string}} CListAccountData
 */

/**
 * Known member properties plus arbitrary source-specific properties.
 * url is the website/resource URL; feed is the subscription URL.
 * A contains membership references a nested collection through collectionId.
 * This describes today's inline member representation, not a new storage model.
 * @typedef {Object.<string, *> & {title?: string, url?: string, feed?: string,
 * author_name?: string, summary?: string, membershipId?: string, role?: string,
 * collectionId?: string, localOnly?: boolean, mimeType?: string}} CListCollectionMember
 */

/**
 * @typedef {Object} CListCollectionIdentity
 * @property {string} key KV storage key.
 * @property {string} id Collection identifier.
 */

/**
 * Public collection draft summary. Members, credentials, callbacks and expansion stay private.
 * @typedef {Object} CListCollectionDraftState
 * @property {number} generation
 * @property {number} count
 * @property {boolean} busy Row resource action pending.
 */

/**
 * Etherpad connection presentation only; API keys, headers and pad names stay private.
 * @typedef {Object} CListEtherpadConnectionState
 * @property {'ready'|'loading'|'failed'} phase
 * @property {'none'|'account'|'guest'} mode
 * @property {number} count
 */

/**
 * Etherpad operation presentation. Bodies, targets, credentials and receipts stay private.
 * @typedef {Object} CListEtherpadDocumentState
 * @property {string} phase
 * @property {boolean} busy
 * @property {'none'|'accepted'|'rejected'|'uncertain'} receipt
 */

/**
 * @typedef {Object} CListPublishedCollectionUrl
 * @property {string} url
 * @property {string} format Collection format identifier.
 * @property {string} service
 * @property {string} accountInstance
 * @property {string} publishedAt ISO timestamp.
 * @property {string} [serviceId] Identifier used by the publishing service.
 * @property {string} [id] Associated published resource identifier.
 */

/**
 * User account backing a feed collection; never the shared public definition.
 * @typedef {Object} CListFeedBinding
 * @property {string} key
 * @property {string} type
 * @property {string} serviceUrl Configured service URL.
 * @property {string} database
 * @property {string} [requestBase] Effective request URL.
 */

/**
 * Editor input may not yet have a persistent identity.
 * @typedef {Object} CListEditorCollection
 * @property {string} name
 * @property {CListCollectionMember[]} items
 * @property {string|null} [key]
 * @property {string|null} [id]
 * @property {CListPublishedCollectionUrl[]} [publishedUrls]
 * @property {CListFeedBinding|null} [feedAccount]
 */

/**
 * Current decrypted collection payload; legacy bare arrays are also read.
 * The storage key belongs to the enclosing KV record.
 * @typedef {Object} CListStoredCollection
 * @property {string} id
 * @property {string} title Stored name (the editor calls this name).
 * @property {CListCollectionMember[]} items
 * @property {CListPublishedCollectionUrl[]} publishedUrls
 */

/**
 * @typedef {Object} CListCollectionSaveFields
 * @property {string} name
 * @property {string} formatId
 */

/**
 * Snapshot captured before saving; later editor changes do not change it.
 * @typedef {Object} CListCollectionSaveRequest
 * @property {string} name
 * @property {string} formatId
 * @property {CListCollectionIdentity} identity
 * @property {CListCollectionMember[]} items
 * @property {CListPublishedCollectionUrl[]} publishedUrls
 * @property {CListFeedBinding|null} feedAccount
 */

/**
 * Transient credentials passed separately from saved data and request state.
 * @typedef {Object} CListSaveSession
 * @property {string} token
 * @property {CryptoKey} encKey
 */

/**
 * @typedef {Object} CListCollectionSaveResult
 * @property {string} key
 * @property {string} id
 * @property {string} name
 * @property {CListCollectionMember[]} items
 * @property {CListPublishedCollectionUrl[]} publishedUrls
 * @property {CListFeedBinding|null} feedAccount
 */

/**
 * @typedef {CListCollectionSaveResult & {activeUpdated: boolean}} CListCollectionSaveOutcome
 */

/**
 * @typedef {{type: 'Mastodon', statusId: string} |
 * {type: 'Bluesky', uri: string, cid: string}} CListReplyToken
 */

/**
 * Source attribution captured when an item enters the editor.
 * @typedef {Object} CListReference
 * @property {string|null} service
 * @property {string} author_name
 * @property {string} author_id
 * @property {string} feed
 * @property {string} url
 * @property {string} title
 * @property {string} created_at Source ISO timestamp, or empty string.
 * @property {string} cited_at Capture ISO timestamp.
 * @property {string|null} id DOM item identifier; standalone annotation drafts have no item.
 * @property {string} summary
 * @property {string} [image]
 * @property {CListReplyToken|null} replyToken
 */

/**
 * Captured after awaiting the active editor's content API.
 * @typedef {Object} CListPublicationRequest
 * @property {string} [requiredLink] Announcement link that must remain complete; never replace with another publication URL.
 * @property {string} title
 * @property {string} content Packaged post including references, or native body for page-only publication.
 * @property {CListReference[]} references
 * @property {string[]} [tags] Captured before awaiting editor output.
 * @property {string[]} selectedAccountKeys
 * @property {string[]} [pageAccountKeys] Explicit selected standalone web-page destinations.
 * @property {{type:string,value:string}} [pageOutput] Native editor representation for those destinations.
 * @property {string} accountStoreUrl
 * @property {string|null} [localPageId] Local page captured before awaiting editor content.
 */

/**
 * One ordinary-post destination, with no credentials or UI controls.
 * @typedef {Object} CListPublishingDestination
 * @property {string} key
 * @property {string} destination Display title or service name.
 * @property {string} service
 * @property {'pending'|'publishing'|'published'|'failed'|'skipped'|'unconfirmed'} status
 * @property {string[]} warnings
 * @property {string} [url]
 * @property {string} [error]
 * @property {CListAnnotationReceipt[]} [targetResults]
 * @property {CListPublisherProgress} [progress]
 */

/**
 * @typedef {{stage: string, completed?: number, total?: number}} CListPublisherProgress
 */

/**
 * @typedef {{type: 'started', destinations: CListPublishingDestination[]} |
 * {type: 'destination', result: CListPublishingDestination} |
 * {type: 'target-result', key: string, destination: string, receipt: CListAnnotationReceipt} |
 * {type: 'warning', key: string, destination: string, message: string} |
 * {type: 'progress', key: string, destination: string, progress: CListPublisherProgress}} CListPublishingUpdate
 */

/**
 * Complete means every destination was attempted; inspect individual statuses.
 * @typedef {Object} CListPublishingOutcome
 * @property {string|null} primaryUrl First confirmed publication URL.
 * @property {CListPublishingDestination[]} destinations Ordered results.
 */

/**
 * Safe operation summary stored at CList.state.publishing.operation.
 * @typedef {CListPublishingOutcome & {
 * status: 'capturing'|'publishing'|'complete'|'failed'|'cancelled', error?: string
 * }} CListPublishingOperation
 */

/**
 * Existing publisher registry entry, passed into the ordinary-post workflow.
 * @typedef {Object} CListPostPublisher
 * @property {function(string, string): string} [construct]
 * @property {function(CListAccountData, string, string, CListReference[], CListPublisherOptions): Promise<CListPublisherResult>} publish
 */

/**
 * Private captured authorization, outside stored requests and presentation state.
 * @typedef {{current: function():boolean, assert: function():void}} CListServiceUseGuard
 */
/**
 * Optional data notifications; service operations never display them directly.
 * @typedef {Object} CListPublisherOptions
 * @property {string} [requiredLink] Complete link to preserve when shortening an announcement.
 * @property {string[]} [tags]
 * @property {function():void} [assertCurrent] Captured caller/service guard; audited service adapters check before preparation requests and POST, never discard accepted receipts afterward.
 * @property {CListAnnotationSession} [annotationSession] Transient; never stored in operation summaries.
 * @property {function(CListAnnotationReceipt): void} [onTargetResult]
 * @property {function(CListPublisherProgress): void} [onProgress]
 * @property {function(string): void} [onWarning]
 * @property {CListPoll} [poll] Attach a poll; only for publishers with pollLimits().
 */

/**
 * @typedef {{options: string[], multiple: boolean, expiresIn: number}} CListPoll expiresIn in seconds
 * @typedef {{maxOptions: number, maxOptionLength: number, minExpiration: number, maxExpiration: number, maxCharacters: ?number}} CListPollLimits
 */

/**
 * @typedef {{parent: {uri: string, cid: string}, root: {uri: string, cid: string}}} CListBlueskyReply
 */

/**
 * Dependencies of the workflow. The HTML text converter is an output conversion,
 * not a control reader. onUpdate receives detached summaries without credentials.
 * @typedef {Object} CListPublishingDependencies
 * @property {function(string): (CListServiceUseGuard|undefined)} [captureService] Captures private service authorization before asynchronous destination work.
 * @property {CListAccountRecord[]} accounts
 * @property {Object.<string, CListPostPublisher>} publishers
 * @property {function(CListAccountRecord): (CListAccountData|null)} parseAccount
 * @property {function(string): string} toText
 * @property {function(CListAccountData,string,CListServiceUseGuard=):Promise<CListWebPageOutcome>} [publishPage] Captured standalone page publication for selected page accounts.
 * @property {CListAnnotationSession} [annotationSession]
 * @property {function(CListPublishingUpdate): void} [onUpdate]
 */

/**
 * Ordinary publisher return value; null means no published URL was returned.
 * @typedef {string|null} CListPublisherResult
 */

/**
 * Bin publisher result, distinct from an ordinary publisher's URL string.
 * @typedef {Object} CListBinPublisherResult
 * @property {string} url
 * @property {string} [serviceId]
 */

/**
 * @typedef {{storeUrl: string, token: string}} CListAnnotationSession
 * Transient credentials; never include in operation summaries or receipts.
 */
/**
 * @typedef {Object} CListAnnotationRequest
 * @property {string} body Captured editor HTML/text, obtained through its API.
 * @property {Array<{url: string, selector?: Object}>} targets Unique valid references.
 * @property {string[]} tags
 * @property {string} visibility
 * @property {string} motivation
 */
/**
 * @typedef {Object} CListAnnotationReceipt
 * @property {string} targetUrl
 * @property {'created'|'failed'|'uncertain'} outcome
 * @property {string|null} annotationId May be opaque; never assume it is a link.
 * @property {string|null} annotationUrl HTTP(S) browser link, if supplied.
 * @property {string} [error]
 */
/**
 * @typedef {Object} CListAnnotationOutcome
 * @property {CListAnnotationReceipt[]} results
 * @property {number} created Confirmed writes, including accepted responses without links.
 * @property {number} failed Explicit failures.
 * @property {number} uncertain Writes that may have reached the server.
 * @property {string|null} url First available annotation link.
 */

/**
 * @typedef {Object} CListAnnotationDependencies
 * @property {function(Object): Promise<Object>} create Explicit service transport.
 * @property {function(): void} [assertSession] Check before each write.
 * @property {function(CListAnnotationReceipt): void} [onTargetResult] Detached data only.
 */


/**
 * Shared by collection Post and To Web Page; account loading follows draft capture.
 * @typedef {Object} CListCollectionPublicationRequest
 * @property {string} name
 * @property {string} formatId
 * @property {CListCollectionIdentity} identity
 * @property {CListCollectionMember[]} items Raw membership snapshot; flatten only for export.
 * @property {CListPublishedCollectionUrl[]} publishedUrls
 * @property {CListWebPageSource|null} page Captured loaded collection publication.
 * @property {Array<{key: string, account: CListAccountData}>} targets Transient accounts; never put in operation summaries.
 * @property {boolean} [republish] Direct update uses the original format and touches metadata only.
 * @property {string|null} overwriteKey Only the matching captured destination, after a choice.
 */
/**
 * @typedef {Object} CListCollectionPublicationOutcome
 * @property {string|null} primaryUrl First full-content destination URL.
 * @property {CListPublishingDestination[]} destinations
 * @property {CListPublishedCollectionUrl[]} publishedUrls
 * @property {boolean} metadataSaved
 * @property {string|null} metadataError External publication is retained if recording fails.
 */
/**
 * @typedef {Object} CListCollectionPublishingDependencies
 * @property {function(string): (CListServiceUseGuard|undefined)} [captureService] Captured before flattening or earlier destination waits.
 * @property {Object.<string, CListPostPublisher>} publishers
 * @property {Object} bins Existing bin adapters; preserve their separate signatures.
 * @property {Object} formats Existing collection serializers.
 * @property {function(CListCollectionMember[], string): Promise<CListCollectionMember[]>} flatten
 * @property {function(): void} assertSession Before each external or metadata write.
 * @property {function(CListCollectionPublicationRequest, CListPublishedCollectionUrl[]): Promise<void>} save
 * @property {function(CListCollectionPublicationRequest): Promise<void>} [touch] Required for direct Republish; preserves saved membership.
 * @property {function(): string} now
 * @property {function(Object): void} [onUpdate] Detached destination/warning/progress data.
 */

/**
 * Collection publication capture can precede encryption-key loading.
 * @typedef {{storeUrl: string, token: string, encKey?: CryptoKey|null}} CListCollectionPublicationSession
 */

/**
 * Retained per-entry result, scoped to the captured public account-store identity.
 * No credentials; a WeakMap keys these receipts by the original member object.
 * @typedef {{owner: string, sourceUrl: string, result: CListWebPageOutcome}} CListLocalEntryReceipt
 */

/**
 * @typedef {Object} CListPublishingPanelOptions
 * @property {string[]} selectedKeys Detached controller selection.
 * @property {boolean} busy
 * @property {function(string): string[]} onToggle Return the updated controller selection.
 * @property {function(): *} onPublish
 * @property {boolean} [allowPages] Whether this editor supports standalone page selection.
 * @property {boolean} [allowPws] Whether this editor has a supported or dynamic PWS output.
 * @property {?{actionsTip?: string, actions: Array<{key: string, label: string, icon?: string, run: function(): *}>,
 *   emptyMessage?: string, standard: boolean, standardTip?: string}} [editorOptions]
 *   Editor-supplied destinations from editorHandlers[x].getPostOptions(); standard:false hides
 *   the account list and Publish button.
 */

/**
 * Native annotation file; publishable editor content remains the HTML body alone.
 * @typedef {Object} CListAnnotationFile
 * @property {'clist-annotation-v1'} format
 * @property {string} body
 * @property {CListReference} target Standalone draft fields are retained even without a URL.
 * @property {CListReference[]} references Convergent targets, with the primary URL first.
 */
/**
 * Optional editor local-file export, separate from publication/native getContent.
 * Incoming Markdown uses this string representation shape with text/markdown;
 * shared loading explicitly converts it before delivering HTML to HTML/Collab.
 * @typedef {{type: string, value: string, name?:string}} CListEditorFileContent
 */

/**
 * Safe editor-file loading state. File bodies, page records and callbacks are transient.
 * @typedef {Object} CListEditorLoadState
 * @property {number} id Monotonic operation generation.
 * @property {'recognizing'|'choosing-editor'|'choosing-collection'|'reviewing'|'loading'|'complete'|'cancelled'|'failed'} phase
 * @property {string|null} target Selected editor key, or collection.
 * @property {string|null} error
 */

/**
 * Load source/blank control state. Handler, account and body captures are transient.
 * @typedef {Object} CListEditorControlsState
 * @property {number} id Monotonic panel generation.
 * @property {'sources'|'loading-source'|'routing'|'template'|'blank-choices'|'blank-check'|'blank-review'|'blanking'|'complete'|'cancelled'|'failed'} phase
 * @property {string|null} target Selected blank editor key, if any.
 * @property {string|null} error
 */
/**
 * Display values for the existing loaded-page/publication controls.
 * @typedef {Object} CListLoadedPagePresentation
 * @property {string|undefined} documentTitle
 * @property {string} label
 * @property {string} url
 * @property {boolean} hasPublicationLocation
 * @property {string|null} notice Transient load confirmation, emitted by the controller.
 */

/**
 * In-memory switch state. Credentials and queued/transferred bodies remain transient.
 * @typedef {Object} CListEditorSwitchState
 * @property {number} id Monotonic mount request generation.
 * @property {'idle'|'pending'|'mounting'|'complete'|'failed'} phase
 * @property {string|null} target Editor/account identity key requested.
 * @property {string|null} active Last successfully mounted editor/account identity key.
 * @property {Object.<string, {page: CListWebPageSource|null, references: CListReference[]}>} parked Detached metadata; never editor bodies.
 * @property {string|null} error
 */

/**
 * A stored calendar event; the single source of truth for calendar-based
 * events in CList. Stored at KV key `calendar:{id}`.
 * @typedef {Object} CListCalendarEvent
 * @property {string} id uuid, used as the KV key suffix: `calendar:{id}`
 * @property {string} title
 * @property {string} start ISO 8601 datetime
 * @property {string} [end] ISO 8601 datetime; omitted for a point-in-time event
 * @property {boolean} [allDay]
 * @property {string} [location]
 * @property {string} [description]
 * @property {string} [sourceType] Set when another feature created this event.
 * @property {string} [sourceId]
 * @property {CListReference[]} [references] Cited/pulled-in sources, same shape as every
 *     other editor's references list (see CListReference above).
 * @property {number} created epoch ms
 * @property {number} updated epoch ms
 */

/**
 * Calendar browser UI state, mirroring CListCollectionBrowseState.
 * @typedef {Object} CListCalendarBrowseState
 * @property {number} generation
 * @property {string} phase
 * @property {string|null} confirmId
 * @property {boolean} busy
 * @property {string|null} error
 * @property {Set<string>} visibleKeys Toggled-on calendar sources: '__own__'
 *   plus each visible Calendar account key. In-memory only, not
 *   persisted; defaults to all sources visible.
 * @property {Object.<string, string>} sourceErrors Per-source fetch error
 *   message, keyed by account key, for subscriptions whose last refresh failed.
 */

/** @typedef {{key:string,did:string}} CListFollowingEntry Exact stored key, separate from displayed decrypted DID. */
/**
 * @typedef {Object} CListFollowingState
 * @property {number} panelId
 * @property {number} requestId
 * @property {'idle'|'loading'|'ready'|'failed'} phase
 * @property {string|null} error
 * @property {number} pendingCount
 */

/** @typedef {CListAnnotationSession & {username:string,local:boolean,mode:string}} CListDidIdentitySession Transient read-only owner capture. */
/** @typedef {{key:string,title:string,type:string,public:boolean}} CListDidPublicAccount Safe account-list projection; never credentials. */
/** @typedef {{requestId:number,phase:('idle'|'loading'|'ready'|'failed'),error:(string|null)}} CListIdentityReadLane */
/** @typedef {{panelId:number,identity:CListIdentityReadLane,accounts:CListIdentityReadLane}} CListIdentityDisplayState */

/** @typedef {{panelId:number,requestId:number,phase:('idle'|'fetching'|'signing'|'verifying'|'complete'|'failed'),error:(string|null)}} CListIdentityProofState Safe UI summary; no keys, signatures or tokens. */

/** @typedef {{panelId:number,phase:('preparing'|'publishing'|'confirmed'|'uncertain'|'failed'),error:(string|null)}} CListIdentityPublicationState Safe summary; no credentials or receipts. */
/** @typedef {{publicKeyJwk:JsonWebKey,didKey:string,service:Object[],alsoKnownAs:string[]}} CListDidPublicationPayload Public identity transport; no private key. */
/** @typedef {{didKey:string,existing:boolean,warning?:string}} CListDidPublicationReceipt Public accepted/reconciled identity information. */

/** @typedef {{id:number,phase:('ready'|'verifying'|'rejected'|'confirmed'|'cancelled'|'expired'|'failed'|'action-failed'),error:(string|null)}} CListPasswordConfirmationState Generic UI summary; never passwords or verifier/session keys. */

/** @typedef {{panelId:number,phase:('preparing'|'generating'|'storing'|'stored'|'uncertain'|'failed'),error:(string|null)}} CListDidGenerationState Safe first-time generation summary. */
/** @typedef {{didKey:string,existing:boolean}} CListDidKeyReceipt Accepted or reconciled stored identity; no key material. */
/** @typedef {{assertCurrent:()=>void,getKey:()=>Promise<CryptoKey|null>,get:()=>Promise<{key:string,value:string}|null>,add:(value:string)=>Promise<void>}} CListPwsIdentityStorage Private captured account context; value is ciphertext only. */
/** @typedef {{did:string,keyId:string,sign:(message:string)=>Promise<string>,signProofBytes:(bytes:Uint8Array)=>Promise<string>}} CListPwsSigner Private, session-bound PWS signing capability; signature is standard base64. Not serializable account data or public state. */
/** @typedef {{label:string,current:()=>boolean,file?:boolean,account?:CListAccountData,list?:(current:()=>boolean)=>Promise<Object[]>,read:(selected:Object,current:()=>boolean)=>Promise<CListDocumentCopy>}} CListDocumentCopySource Local-only source adapter; selection records and credentials must never enter the peer protocol. Optional account denotes a supported hosted access-grant source. */
/** @typedef {{version:1,title:string,content:string,contentType:string,references:CListReference[]}} CListDocumentCopy Portable detached text-encoded document, no storage credentials, local identity or executable reply actions. */
/** @typedef {{title:string,text:string,references?:CListReference[]}} CListPwsDocumentContent Plain UTF-8 document, kept transiently in the selected local operation or owned reader. */
/** @typedef {{key:CryptoKey,publicKey:string}} CListPwsDocumentExchange Non-extractable ephemeral private key and base64 P-256 public point; never serialize the private key. */
/** @typedef {{id:string,url:string,keyId:string,digest:string,signature:string}} CListPwsOwnedDocumentDescriptor Signed owner-only document descriptor, no capability. */
/** @typedef {{encrypted:true,capability:Object,recipientKey:string,senderKey:string,salt:string,wrapIv:string,wrappedKey:string,digest:string,signature:string}} CListPwsDocumentReceipt Signed, recipient-bound encrypted content-key receipt. */
/** @typedef {{id:string,role:('owner'|'recipient'),title:string,owner:string,recipient:(string|null),url:string,expires:(string|null),state:('saved'|'expired'|'revoked'|'uncertain'|'private'|'storage-unconfirmed'),canOpen:boolean,canRevoke:boolean}} CListPwsDocumentSummary Owner/recipient library projection, no raw key or capability. */
/** @typedef {{id:string,recipient:string,url:string,expires:string,state:('issued'|'expired'|'uncertain'|'revoked'),canRevoke:boolean}} CListPwsGrantSummary Local owner-only summary; no capability or key material. */
/** @typedef {{origin:string,id:string,url:string}} CListPwsSpaceLocator Canonical HTTPS Space address, without credentials, query or fragment. */

/** @typedef {{panelId:number,phase:('idle'|'preparing'|'confirming'|'generating'|'storing'|'publishing'|'stored'|'uncertain-storage'|'complete'|'failed'),error:(string|null)}} CListDidRotationState Safe UI summary; no keys/plans. */
/** @typedef {{storedValue:string,doc:(Object|null)}} CListDidRotationSnapshot Transient original ciphertext and parsed public DID, never plaintext keys. */
/** @typedef {{storedValue:string,didKey:string,publicKeyJwk:JsonWebKey}} CListDidRotationPrepared Transient replacement ciphertext and public identity. */

/** @typedef {{panelId:number,phase:('idle'|'preparing'|'confirming'|'removing-key'|'removing-document'|'partial'|'complete'|'failed'),error:(string|null)}} CListDidRemovalState Safe UI summary; no target material. */
/** @typedef {{storedValue:(string|null),documentIdentity:(string|null),keyRemoved:boolean,documentRemoved:boolean}} CListDidRemovalPlan Transient ciphertext/public fingerprint plus accepted/absence receipts. */

/** @typedef {{panelId:number,revision:number,selected:Object.<string,boolean>}} CListDidIdentitySelection Safe public checkbox state, no source records. */
/** @typedef {{panelId:number,revision:number,items:Array<{key:string,public:boolean,sourceValue:string}>}} CListDidAccountSelectionSnapshot Transient source ciphertext binding, never persisted or placed in UI state. */
/** @typedef {{panelId:number,phase:('saving'|'checking'|'publishing'|'partial'|'complete'|'failed'),error:(string|null)}} CListDidAccountUpdateState Safe operation summary. */

/** @typedef {{url:string,username:string,password:string,register:boolean}} CListMigrationInput Transient captured form values; password cleared after preparation. */
/** @typedef {{source:string,destination:string,username:string,local:boolean,accountCount:number,systemCount:number,hasDid:boolean,conflictCount:number,didConflict:boolean}} CListMigrationPreview Public labels/counts only. */
/** @typedef {{panelId:number,phase:('idle'|'preparing'|'ready'|'checking'|'executing'|'failed'|'finished'),message:string,preview:(CListMigrationPreview|null),overwrite:boolean,registration:('created'|'uncertain'|'rejected'|null)}} CListMigrationPreparationState Safe UI projection, no secrets or record bodies. */
/**
 * Private prepared execution handoff. Never persist or place in UI state.
 * Record values/fingerprints are encrypted; keys/tokens remain transient.
 * @typedef {Object} CListMigrationPlan
 * @property {string} oldUrl
 * @property {string} oldUsername
 * @property {string} oldToken
 * @property {CryptoKey} oldEncKey
 * @property {string} newUrl
 * @property {string} newUsername
 * @property {string} newToken
 * @property {CryptoKey} newEncKey
 * @property {CListEncryptedKVRecord[]} kvs
 * @property {boolean} hasDid
 * @property {number} accountCount Non-system record count, not a claim that each is a social account.
 * @property {number} conflictCount
 * @property {boolean} didConflict
 * @property {string} sourceFingerprint Sorted key/ciphertext snapshot, not a cryptographic digest.
 * @property {string} destinationFingerprint Sorted key/ciphertext snapshot.
 */

/** @typedef {{key:string,sourceValue:string,before:(string|null),value:(string|null),status:('ready'|'uncertain'|'accepted')}} CListMigrationCopyStep Private ciphertexts and copy receipt; no plaintext. */
/** @typedef {{name:string,session:CListDidIdentitySession,before:string,payload:CListDidPublicationPayload,status:('ready'|'uncertain'|'accepted')}} CListMigrationIdentityStep Private captured target, public metadata fingerprint/payload and receipt. */
/**
 * Private tab/session-lifetime execution and recovery. Destination credentials/keys cleared on completion.
 * @typedef {Object} CListMigrationExecutionPlan
 * @property {CListMigrationPlan|null} plan
 * @property {CListDidIdentitySession} session
 * @property {CListMigrationCopyStep[]} rows
 * @property {CListMigrationIdentityStep[]} identities
 * @property {Map<string,string>} expected Expected destination ciphertexts after accepted copies.
 * @property {boolean} prepared
 * @property {boolean} pending
 * @property {boolean} complete
 * @property {boolean} checkRequired
 * @property {number} total
 * @property {string} destination
 * @property {string|null} [error]
 * @property {number} [copied] Final safe count after clearing private steps.
 * @property {number} [identityCount]
 * @property {number} [identityTotal]
 */
/** @typedef {{panelId:number,pending:boolean,complete:boolean,checkRequired:boolean,copied:number,total:number,identities:number,identityTotal:number,destination:string,error:(string|null)}} CListMigrationExecutionState Public progress only; never credentials, ciphertext or private plans. */

/** @typedef {{generation:number,mode:('login'|'register'),panel:('closed'|'main'|'server'),busy:boolean,error:(string|null),registration:('created'|'uncertain'|'rejected'|null),serverUrl:string,draftServer:(string|null)}} CListAuthPanelState Public form/navigation state only; no passwords or session material. */
/** @typedef {{mode:('login'|'register'),username:string,password:string}} CListAuthInput Private captured form submission; password cleared on settlement. */
/** @typedef {{owner:number,generation:number,epoch:number,serverUrl:string,input:CListAuthInput,authenticated:boolean}} CListAuthAttempt Private dispatch capture, never persisted or placed in UI state. */

/** @typedef {{serverUrl:string,local:boolean,epoch:number,keys:Object.<string,string>,sourceToken:(string|null),source:string,snapshot:function():string,adapter:(Object|undefined)}} CListAuthCredentialTarget Private captured transport/storage target and source-session version; never UI state. */
/** @typedef {{username:string,authHash:string,encKey:(CryptoKey|null)}} CListPreparedAuthCredentials Transient derived values; never persisted together or rendered. */
/** @typedef {{token:string,username:string,expires:string}} CListVerifiedAuthSession Private verified response with future ISO/parseable expiry; never UI state. */

/** @typedef {{key:string,label:string,data:CListAccountData,registerUrl?:string}} CListPostLoginDescriptor Captured default account and optional service registration endpoint. */
/** @typedef {CListPostLoginDescriptor & {registration:('ready'|'uncertain'|'accepted'),record:('ready'|'uncertain'|'accepted'|'existing'),ciphertext:(string|null),error:(string|null)}} CListPostLoginStep Private per-service registration and encrypted-account receipts. */
/** @typedef {Omit<CListAccountSession,'encKey'> & {encKey:(CryptoKey|null)}} CListPostLoginSession Private session while its key is being loaded. */
/** @typedef {{session:CListPostLoginSession,steps:CListPostLoginStep[],discover:boolean,discovered:boolean,discoveryError:(string|null)}} CListPostLoginPlan Private captured setup, never presentation state or persistent storage. */
/** @typedef {{operationId:number,pending:boolean,done:number,total:number,errors:string[],uncertainServices:Array<{key:string,label:string}>}} CListPostLoginState Safe counts/feedback/action labels; no accounts, keys, tokens or ciphertext. */

/** @typedef {{id:string,requires:string[],scripts:string[],foundation?:boolean,accountType?:string,onDemand?:boolean}} CListFeatureGroup Trusted local script metadata; onDemand marks independent explicit-selection roots, incompatible with foundation/accountType. Required dependencies still load. No service sessions or activation. */
/** @typedef {{ids:ReadonlyArray<string>,scripts:ReadonlyArray<string>}} CListFeatureSelection */
/** @typedef {{background?:boolean}} CListFeatureLoadOptions Background requests yield at script boundaries; foreground requests promote pending selections. */
/** @typedef {{servicesOnly?:boolean,background?:boolean}} CListFeatureAccountSelectionOptions Dependency closure of selected service roots only; defaults to including common runtime roots. */
/** @typedef {{ids:ReadonlyArray<string>,scripts:ReadonlyArray<string>,foundation:CListFeatureSelection,resolve:function(string[]):CListFeatureSelection,forAccountTypes:function((string[]|null),(string[]|null)=, CListFeatureAccountSelectionOptions=):CListFeatureSelection}} CListFeaturePlan */
/** @typedef {{loadGroups:function(string[],CListFeatureLoadOptions=):Promise<boolean>,loadAccountTypes:function((string[]|null),(string[]|null)=, CListFeatureAccountSelectionOptions=):Promise<boolean>,loadAll:function():Promise<boolean>,loadFoundation:function(CListFeatureLoadOptions=):Promise<boolean>,foundationCount:number,total:number,loadedCount:function():number}} CListFeatureLoader Private pending/accepted script ownership; no UI or service dispatch. */
/** @typedef {{phase:('shell-ready'|'loading-foundation'|'discovering-accounts'|'loading-features'|'loading-background'|'loading-accounts'|'guest-ready'|'ready'|'failed'),loaded:number,total:number,error:(string|null)}} CListAppStartupState Safe startup progress only; no accounts or credentials. */
/** @typedef {{serverUrl:string,local:boolean,epoch:number,username:(string|null),token:(string|null),expires:(string|null),key:(string|null)}} CListSessionSnapshot Private cookie/tab-key capture; never presentation state. */
/** @typedef {{generation:number,phase:('restoring'|'guest'|'ready'|'logging-out'|'logged-out'|'failed'),error:(string|null),stage:(string|null),elapsedMs:number,timings:Object<string,number>}} CListSessionLifecycleState Safe lifetime/feedback only. */

/** @typedef {{label:string,baseUrl:string,description?:string,requiresKvstoreUrlHeader?:boolean,requiredKvstoreOrigin?:string,serverStatus?:boolean}} CListAdminApp Captured public metadata, never credentials. */
/** @typedef {{key:string,label:string,type:string,sensitive:boolean,help:string}} CListAdminField Normalized schema field. */
/** @typedef {{schema:CListAdminField[],values:Object.<string,string>}} CListAdminSettingsData Private normalized values, including sensitive/masked fields. */
/** @typedef {{storeUrl:string,token:(string|null),username:(string|null),epoch:number,local:boolean}} CListAdminSession Private source-session capture. */
/** @typedef {{owner:number,payload:Object.<string,string>,versions:Map<string,number>,schema:CListAdminField[],pending:boolean,accepted:boolean,reviewed:boolean,uncertain?:boolean,rejected?:boolean}} CListAdminWrite Private PUT and receipt; never UI state or persistent storage. */
/** @typedef {{panelId:number,app:string,phase:('loading'|'failed'|'saving'|'check-required'|'ready'|'editing'),error:(string|null),dirtyCount:number,busy:boolean}} CListAdminSettingsState Safe progress/counts only; no field values, drafts or tokens. */

/** @typedef {{leftOpen:boolean,rightOpen:boolean,readFlex:number,writeFlex:number,currentPane:('left-pane'|'right-pane'|'read-pane'|'write-pane'),surface:('read'|'write'),dragging:boolean}} CListPaneState Canonical presentation-only layout. */
/** @typedef {{leftOpen:boolean,rightOpen:boolean,readFlex:string,writeFlex:string}} CListPanePreference Legacy storage shape; numeric strings remain compatible. */

/** @typedef {{selectedIndex:number,entryCount:number,gesturePending:boolean,annotating:boolean}} CListNavigationState Public reader/pane navigation summary; no DOM nodes, references, selection text or credentials. */
/** @typedef {{key:string,ctrl?:boolean,alt?:boolean,meta?:boolean,repeat?:boolean,composing?:boolean,defaultPrevented?:boolean,blocked?:boolean}} CListNavigationKeyFacts DOM-free shortcut input. */
/** @typedef {{x:number,y:number,endX:number,endY:number,duration:number,mobile:boolean,feed:boolean,pane:string}} CListNavigationTouchFacts DOM-free single-touch classification input. */

/** @typedef {{id:string,label:string,selected?:boolean,disabled?:boolean,run?:(function():*)}} CListActionDefinition Private captured command definition; literal display text, no HTML or credentials in presentation fields. */

/** @typedef {{phase:('connecting'|'ready'|'closed'),connectionCount:number}} CListChatSessionState Safe lifecycle summary; no peer IDs, messages, account tokens or identity keys. */

/** @typedef {{name:string,peerId:string,roomId?:string,public?:boolean,participants?:Array<{peerId:string,expiresAt:number}>}} CListDiscussionEntry Detached directory entry; labels and IDs are literal strings. */
/** @typedef {{phase:('loading'|'ready'|'empty'|'login'|'error'),count:number,joiningCount:number}} CListDiscussionListState Safe counts/phase only; no directory rows, credentials or peer IDs. */

/** @typedef {{phase:string,kind:('create'|'leave'|null),receipt:('accepted'|'rejected'|'uncertain'|null)}} CListDiscussionActionState Safe lifecycle/receipt only; captured discussion, session, channels and credentials remain private. */

/** @typedef {{phase:('closed'|'opening'|'ready'),pending:number}} CListChatPopupState Safe main-window summary; no channel names, client/request IDs, windows or content. */

/** @typedef {{count:number,busy:number}} CListChatCardsState Safe counts only; snapshots, callbacks, editor captures and peer data stay private. */

/** @typedef {{phase:('idle'|'waiting-peer'|'creating'|'sending'|'complete'|'error'),busy:boolean}} CListChatShareState Safe outgoing progress only; source snapshots, sessions and packets remain private. */

/** @typedef {{busy:number}} CListChatMessagesState Safe pending count only; packets, labels, signatures and resources remain private. */

/** @typedef {{knownPeers:number,identities:number,following:number}} CListChatControlState Safe counts only; peer IDs, identity claims, tokens and key material remain private. */

/** @typedef {{phase:('idle'|'loading'|'ready'|'absent'|'failed'),canSign:boolean,signing:number,verifying:number}} CListChatIdentityState Safe availability/counts only; keys, account targets and signatures stay private. */

/** @typedef {{phase:('idle'|'waiting'|'sending'|'expired'),busy:boolean}} CListChatHeartbeatState Safe timer progress only; discussion, endpoint, token and peer stay private. */

/** @typedef {{busy:boolean}} CListChatCollaborationState Safe dispatch progress only; transcript, discussion and callbacks remain private. */

/** @typedef {{phase:('loading'|'ready'|'error'),busy:boolean}} CListSummaryState Safe progress only; source content, account credentials and result callbacks stay private. */

/** @typedef {{enabled:boolean,pending:number}} CListTranslationState Safe preference/progress only; text, keys and request targets remain private. */

/** @typedef {{pending:number}} CListTemplateRequestState Safe in-flight count only; generated content, prompts, account keys and sessions remain private. */

/** @typedef {{phase:('editing'|'generating'|'error'|'complete'|'cancelled'),busy:boolean}} CListTemplateFormState Safe panel progress only; draft choices, generated content and callbacks stay private. */

/** @typedef {{phase:('loading'|'ready'|'empty'|'error'),count:number,opening:boolean}} CListCollabDocumentsState Safe browser progress/count only; document rows, captured servers and credentials stay private. */

/** @typedef {{phase:('preparing'|'ready'|'error'),pending:number}} CListCollabPreparationState Safe preparation summary only; credentials, module resources, DOM targets and document identities remain private. */

/** @typedef {{phase:('connecting'|'connected'|'disconnected'|'closed'|'error')}} CListLatexResourceState Safe resource lifecycle summary; editor/provider/Yjs objects, credentials, references and callbacks remain private. */

/** @typedef {{phase:('ready'|'compiling'),busy:boolean}} CListLatexControlsState Safe control summary; source bodies, PDF URLs, tokens, reference objects and callback ownership remain private. */

/** @typedef {Object.<string, *> & {format:'clist-slide-layout-v1',id:string,label:string,update:string}} CListSlideLayout Existing native saved-layout representation with open-ended extensions. */
/** @typedef {{kind:string,phase:string,busy:boolean,receipt:('none'|'accepted'|'uncertain')}} CListSlidesLayoutState Safe dialog summary only; layouts, records, storage/editor targets and callbacks stay private. */
/** @typedef {{importing:boolean,exports:number}} CListSlidesIOState Safe import/export busy summary; files, editor/storage targets and callbacks remain private. */
/** @typedef {{phase:('ready'|'authorizing'|'redirecting'|'failed'),busy:boolean}} CListDropboxSetupState Safe setup presentation; field values, sessions, PKCE and OAuth tokens remain private. */
/** @typedef {CListDropboxSetupState} CListWordPressSetupState Form status only; site/session captures stay private. */
/** @typedef {{phase:string,busy:boolean,receipt:('none'|'accepted'|'uncertain')}} CListMastodonSetupState Safe form status; drafts, credentials and recovery callbacks remain private. */
/** @typedef {{phase:string,busy:boolean,receipt:('none'|'accepted'|'uncertain')}} CListServiceAccountSetupState Shared setup status; full inputs and save receipts remain private. */
/** @typedef {{phase:string,busy:boolean,registration:('none'|'accepted'|'uncertain'),receipt:('none'|'accepted'|'uncertain')}} CListAccountRegistrationSetupState Safe registration/account-save summary only. */
/** @typedef {CListAccountRegistrationSetupState} CListCollabSetupState */
/** @typedef {CListAccountRegistrationSetupState} CListAnnotateSetupState */
/** @typedef {{phase:string,busy:boolean,receipt:('none'|'accepted'|'uncertain')}} CListDiscordAccountSetupState Safe subscription/admin status; bot tokens, webhooks, session captures and commands remain private. */
/** @typedef {{dark:boolean,web:boolean,busy:boolean,phase:string}} CListPersonalOptionsState Preference values/status only; transfer inputs and credentials remain private. */
/** @typedef {Object.<string, *> & {clistLocalAccountExport:1,username:string,authHashDigest:string,exportedAt?:string,kv:Array<{key:string,value:string}>}} CListAccountExportPayload Native v1 ciphertext bundle; extensions remain opaque. */
/** @typedef {{phase:string,busy:boolean,imported:number,skipped:number,remaining:number,uncertain:number}} CListAccountTransferState Safe transfer counts only; keys, ciphertext, passwords and CryptoKeys remain private. */
/** @typedef {{isCurrent:function():boolean,feedback?:boolean}} CListAccountReauthorizationOptions Captured form guard and caller-owned feedback for service OAuth hooks. */
/** @typedef {{phase:string,busy:boolean}} CListAccountReauthorizationState Status only; requests and credentials remain private. */
/** @typedef {{phase:string,busy:boolean,receipt:('none'|'accepted'|'uncertain')}} CListOAuthAccountSaveState Safe callback-save presentation; service credentials, sessions, account keys and ciphertext remain private. */
/** @typedef {{phase:'exchanged',issuer:string,providerType:string,createdAt:number,siteUrl?:string}} CListOAuthFlowReceipt Single-use sessionStorage receipt; issuer is a session fingerprint, never a raw credential. */

/** @typedef {{phase:('local'|'connecting'|'connected'|'disconnected'|'closed'|'error'),remote:boolean}} CListCollabConnectionState Safe lifecycle summary only; resource handles, user identities, references and credentials remain private. */

/** @typedef {{enabled:boolean,count:number}} CListCollabFormattingState Safe toolbar availability/count only; editor handles and command callbacks remain private. */

/** @typedef {{phase:('idle'|'checking'|'current'|'available'|'exists'|'opening'|'error'),busy:boolean}} CListCollabTitleState Safe check/choice progress only; titles, document IDs, credentials and callbacks remain private. */

/** @typedef {{phase:('loading'|'pending'|'ready'|'error'|'writing'|'uncertain'),busy:boolean,receipt:('none'|'pending'|'accepted'|'rejected'|'uncertain')}} CListCollabShareState Safe panel/update progress only; targets, credentials, links and settings remain private. */

/** @typedef {{phase:('editing'|'mounting'|'posting'|'error'|'closed'),busy:boolean}} CListCollabComposerState Safe composer lifecycle only; draft content, editor handles and completion callbacks remain private. */

/** @typedef {{phase:('opening'|'ready'|'cancelled'|'error'),busy:boolean}} CListCollabOpeningState Public link/invite lifecycle only; document targets, sessions and editor guards remain private. */

/** @typedef {{phase:('opening'|'waiting'|'ready'|'skipped'|'cancelled'|'error'),busy:boolean}} CListCollabCreationState Safe creation progress only; seeds, sessions, resources and invite dispatch remain private. */

/** @typedef {{busy:boolean,action:('share'|'annotate'|null)}} CListCollabHeaderState Safe action progress only; targets, references, sessions and input snapshots remain private. */

/** @typedef {{phase:('inserting'|'syncing'|'ready'|'error'),busy:boolean}} CListCollabContentState Safe operation progress only; content, live references, editor handles and shared maps remain private. */

/** @typedef {{phase:('mounting'|'loading'|'local'|'ready'|'cancelled'|'error'),busy:boolean}} CListCollabMountState Safe activation progress only; source sessions, DOM targets and resources remain private. */

/** Captured editor-save input for native PageStore, separate from encrypted page:* metadata.
 * @typedef {Object} CListNativePageSaveRequest
 * @property {string} [id] Reused only for the captured local-page source.
 * @property {number} [revision] Captured optimistic-concurrency revision.
 * @property {string} title
 * @property {string} [content] Supplied after the captured editor read settles.
 * @property {string} contentType
 * @property {string} editorType
 * @property {CListReference[]} references Detached structural snapshot including extensions.
 */
/** Fields consumed from PageStore.save's full native record; not a new stored shape.
 * @typedef {{id:string,title:string,revision:number}} CListNativePageSaveResult
 */
/** @typedef {{phase:('capturing'|'writing'|'reconciling'|'saved'|'metadata-failed'|'error'|'cancelled'),receipt:('none'|'accepted'),busy:boolean}} CListNativePageSaveState Presentation summary only; page content, owner/session, APIs and recovery receipts remain private. */

/** Existing native PageStore record, including legacy/imported optional metadata.
 * @typedef {Object.<string, *> & {id:string,content:string,contentType:string,editorType:string,
 * title?:string,revision?:number,createdAt?:string,updatedAt?:string,sourceUri?:string|null,
 * sourceId?:string|null,references?:CListReference[],publications?:CListNativePagePublication[]}} CListNativePageRecord
 */
/** @typedef {{service:string,accountId:string|null,url:string,publishedAt:string,revision:number}} CListNativePagePublication Existing native publication metadata, separate from encrypted page:* records. */
/** @typedef {{phase:('loading'|'ready'|'empty'|'reading'|'opening'|'error'),count:number,opening:boolean}} CListNativePageBrowserState Safe presentation only; rows, source/record captures and handoff callbacks remain private. */

/** Existing bundle wire shape; metadata fields may be absent on imported legacy input.
 * @typedef {{manifest:{app?:string,kind:'pageStoreBundle',version:1,exportedAt?:string,count?:number},pages:CListNativePageRecord[]}} CListNativePageBundle
 */
/** @typedef {{imported:number,skipped:number,replaced:number,duplicated:number,danglingReferences:{pageId:string,member:string}[],errors:{id:string,message:string}[]}} CListNativePageImportResult Existing PageStore import outcome, including per-record failures and unresolved in-bundle references. */
/** @typedef {{kind:('import'|'export'),phase:('exporting'|'reading'|'importing'|'handed-off'|'complete'|'uncertain'|'error'|'cancelled'),receipt:('none'|'accepted'|'uncertain'),busy:boolean}} CListNativePageBundleState Presentation summary only; files, policies, owner/session, bundles and detailed receipts remain private. */

/** @typedef {{generation:number,busy:boolean,dirty:number}} CListAnnotationFieldsState Safe field-generation/pending-count summary only; live targets, pending values, source captures and conflicts remain private. */

/** @typedef {{phase:('idle'|'initializing'|'ready'|'fallback'|'closed'),busy:boolean}} CListAnnotationBodyState Safe lifecycle progress only; body HTML, editor/element handles, source captures and pending instances remain private. */

/** @typedef {{phase:('loading'|'login-required'|'empty'|'ready'|'capturing'|'sending'|'result'|'uncertain'|'error'|'cancelled'),busy:boolean,accountIndex:number,visibility:('public'|'private'),receipt:('none'|'accepted'|'rejected'|'uncertain')}} CListAnnotationSendState Presentation only; session/account/target/body captures and account-choice keys remain private. */

/**
 * Captured callback-account save options. Existing updates read/decrypt latest data;
 * service merge hooks remain private and must preserve open-ended metadata.
 * @typedef {Object} CListOAuthAccountSaveOptions
 * @property {function():boolean} [isCurrent]
 * @property {function():Promise<void>} [afterRefresh]
 * @property {boolean} [updateExisting] Reject missing/replaced-type records; merge instead of creating.
 * @property {function(CListAccountData,CListAccountData):CListAccountData} [mergeExisting]
 */

/**
 * Private capability returned by an editor handler's optional getSharing().
 * No account credentials belong here or in presentation state; current guards the resource.
 * @typedef {Object} CListEditorShareResource
 * @property {string} docId
 * @property {string} server
 * @property {string} title
 * @property {function():boolean} current
 * @property {string} [format] Descriptive format only; never an access grant.
 * @property {CListCollabV1Document|null} [document] Captured metadata, refreshed before owner sharing; never invitation proof.
 * @property {string} [editorName] Captured sharing-surface label; no authority.
 * @property {{edit?:string,read?:string}} [links] Public URLs; defaults to realtime document links.
 * @property {boolean} [invitationHolder] Forward only existing invitation authority; no owner settings or new grants.
 * @property {boolean} [forwardOnly] Copy the original invitation only; no owner settings, grant creation or announcements.
 * @property {boolean} [accessSettings] False for services without the Collab access API.
 * @property {string|null} [discussion]
 * @property {*} [chatOwner] Private captured chat owner, never presentation state.
 */

/** @typedef {{id:string,server:string,format:(string|null),title:string}} CListSharedDocumentDescriptor Detached descriptive identity only; no links, permissions, credentials or callbacks. Unknown formats remain explicit; null means unidentified legacy format. */
/** @typedef {{document:CListSharedDocumentDescriptor,current:function():boolean}} CListSharedDocumentCapture Private editor capability capture; not a portable wire response or public state. */
/** @typedef {{origin:string,invitationId:string,secret:string}} CListSharedInvitationLocator Private syntactic link parse only; server still resolves and authorizes it. Never log or place in presentation state. */
/** @typedef {{operationId:string,secret:string,secretHash:string}} CListSharedInvitationProof Private client-generated proof; retain exact capture across uncertain creation, encrypted storage only if persisted. */
/** @typedef {{id:string,format:string,title:string,accessPolicy:'invitation-v1',hostedEditingEnabled:boolean,expiresAt:(number|null),createdAt:number,updatedAt:number}} CListCollabV1Document Validated v1 metadata, preserving nonnegative integer server timestamps without unit conversion. Format remains open for capability discovery; no content or credentials. */
/** @typedef {{id:string,documentId:string,role:('read'|'edit'),subject:{type:'link'},createdAt:number,expiresAt:(number|null),revokedAt:(number|null),operationId:string}} CListCollabV1Invitation Validated nonsecret grant metadata. Groups are reserved by CListSharedGrantSubject but are not accepted by the current server transport. */
/** @typedef {{contractVersion:1,document:CListCollabV1Document,role:('read'|'edit'),wsUrl:string,hostedEditingEnabled:boolean}} CListCollabV1Resolution Private validated invitation result; contains neither invitation proof nor owner credentials. */
/** @typedef {{server:string,docId:string,token:string}} CListCollabV1OwnerTarget Private captured owner endpoint, opaque document ID and Bearer token; never presentation state or invitation authorization. */
/** @typedef {{assertCurrent:function():void,restBase:function(string):string,fetch:typeof fetch,signal?:AbortSignal,validateLatexProject?:function(*):CListLatexProjectSnapshot}} CListCollabV1TransportDependencies Explicit captured transport dependencies; ownership checks do not cancel writes already dispatched. */
/** @typedef {{type:'link'}|{type:'group',groupId:string}} CListSharedGrantSubject Intended grant subject; group variant reserved and unsupported until explicitly implemented. DID strings alone never establish membership. */
/** @typedef {{contractVersion:(0|1),formats:string[],invitation:{supported:boolean,roles:('read'|'edit')[]},groupGrants:boolean,hostedEditingPolicy:boolean,revocationExpiry:boolean,hostedReaders:string[],hostedEditors:string[],latexProjectVersions?:number[]}} CListCollabSharingCapabilities Validated descriptive server capabilities only; version0 is an explicit404 legacy endpoint, never document access authority. */

/** @typedef {{partial?:boolean}} CListFeatureReadinessOptions Partial means an audited explicit group closure without the common-runtime barrier. No session authorization. */
/** @typedef {function((string[]|null)=, function():boolean=, CListFeatureReadinessOptions=):Promise<boolean>} CListEnsureFeatureGroups Guarded code readiness only; false for an obsolete caller. null follows current configured account types. Errors propagate to the caller view. */

/** @typedef {function((string[]|null), function():boolean=, CListAccountTypeReadinessOptions=):Promise<boolean>} CListEnsureAccountTypes Code readiness for captured/candidate types; null conservatively includes all service types. Configured reconciliation may use the early account-view checkpoint; ordinary actions await runtime. No authorization or account installation. */

/** @typedef {Object.<string, *> & {clistServiceTypePreferences:1,disabledTypes:string[]}} CListServiceTypePreferences Portable encrypted system-record body; unknown fields/type IDs remain opaque. Not an account or permission string. */
/** @typedef {{preferences:CListServiceTypePreferences,ciphertext:(string|null)}} CListServicePreferenceSnapshot Private decoded metadata plus exact original ciphertext. null means missing record, not failed read. */
/** @typedef {{status:('accepted'|'unchanged'|'uncertain'|'rejected'),recordKey:string,preferences:CListServiceTypePreferences,ciphertext:(string|null)}} CListServicePreferenceReceipt Private write outcome; never automatically retry an uncertain write. */
/**
 * Original-session storage/key capture, supplied by the settings controller bridge.
 * @typedef {Object} CListServicePreferenceDependencies
 * @property {string} recordKey Use CList.keys.SERVICE_TYPE_PREFERENCES.
 * @property {CryptoKey} encKey Original user's key; never presentation state.
 * @property {function():void} assert Throws if original account/store/session expires.
 * @property {function(string):Promise<CListEncryptedKVRecord|null>} get Captured, bound storage read.
 * @property {function(string,string):Promise<void>} [add] Required for writes: add-if-absent, not upsert.
 * @property {function(string,string):Promise<void>} [update] Required for writes: update-if-present; no cross-client compare-and-swap guarantee.
 * @property {function(CryptoKey,string):Promise<string>} [encrypt] Required for writes.
 * @property {function(CryptoKey,string):Promise<string>} [decrypt] Required for decoded reads/writes; not ciphertext-only checks.
 */

/** @typedef {{phase:('unknown'|'ready'|'failed'),preferences:(CListServiceTypePreferences|null),error:(string|null)}} CListServicePreferenceReadState Private scoped read result; never retains another user/store policy or defaults after failure. */

/** @typedef {{configured?:boolean}} CListAccountTypeReadinessOptions configured applies restored preference policy; explicit management leaves it false. Loading is not authorization. */

/** @typedef {{phase:string,busy:boolean,message:string,types:{type:string,enabled:(boolean|null)}[],action:('read'|'check'|'refresh'|null),locked:boolean}} CListServicePreferencesPanelState Presentation only; no credentials, ciphertext, receipts or callbacks. */


/**
 * Optional editor-owned publication capture. Ordinary editors keep packagePost;
 * announcement editors use independent metadata and no originating local-page ID.
 * @typedef {Object} CListPublicationDraft
 * @property {{type:string,value:string}} [pageOutput] Explicit editor-owned page representation when requested.
 * @property {string} [requiredLink] Original complete invitation link.
 * @property {string} title
 * @property {string} content
 * @property {CListReference[]} references
 * @property {string[]} tags
 * @property {string|null} localPageId
 */


/**
 * Explicitly published public projection; includes only the selected invitation.
 * Display role/format do not authorize a connection; server resolve remains authority.
 * @typedef {Object} CListDocumentAnnouncement
 * @property {1} version
 * @property {string} id
 * @property {CListSharedDocumentDescriptor} document
 * @property {{link:string,role:('read'|'edit')}} invitation
 * @property {string} message
 * @property {string} publishedAt ISO timestamp.
 * @property {{did:string,name:string}} [author]
 */


/** @typedef {{version:1,accountInstance:string,announcement:CListDocumentAnnouncement}} CListDocumentAnnouncementRecord Encrypted durable explicit-publication intent, never an ordinary private draft. */
/** @typedef {{url?:string,serviceId?:string}} CListCatalogResourceReceipt Accepted or unconfirmed returned resource data; validate before treating it as usable. */
/** @typedef {{opml:(CListCatalogResourceReceipt|null),activityPub:(CListCatalogResourceReceipt|null),metadataSaved:boolean,catalogMetadata?:Object,originalMetadataValue?:(string|null)}} CListPagesCatalogReceipt Private catalog stages; originalMetadataValue is encrypted storage text, not announcement content. */

/** @typedef {{sent:number,failed:number,local:boolean}} CListChatInvitationReceipt Local card acceptance and attempted peer transport, not remote reading or durable delivery. */

/** @typedef {{id:string,title:string,format:(string|null),document:(CListCollabV1Document|null)}} CListOwnedCollabDocumentSelection Private selected owner metadata; null format requires explicit legacy editor choice, never name inference. */
/** @typedef {{openingExistingDocument?:boolean}} CListEditorMountOptions Captured mount intent only; prevents optional fresh-document creation, not permission or cancellation. */

/** @typedef {{id:string,title:string,format?:(string|null)}} CListCollabDocumentListEntry Descriptive list metadata only; missing/unknown format stays neutral and selected owner metadata is rechecked before opening. */

/** @typedef {function(('credentials'|'setup'), function():boolean=):Promise<boolean>} CListEnsureAuthReady Code preparation only; credentials can precede foundation completion, setup waits runtime. Caller owns authentication and captured session authorization. */

/** @typedef {{activeId:(string|null),selectedIds:string[],anchorId:(string|null)}} CListPartSelection Local collaborative-editor part selection only; stable IDs, never content/credentials/shared active state. */

/** @typedef {{id:string,path:string,source:string,removed?:boolean}} CListLatexProjectFile Source snapshot with stable identity; no Yjs/DOM or credentials. */
/** @typedef {{schemaVersion:1,mainFileId:string,files:CListLatexProjectFile[]}} CListLatexProjectSnapshot Captured supported fields; removal is distinct from erasure. */
/** @typedef {{projectVersion:1,mainFile:string,files:{path:string,source:string}[]}} CListLatexCompileSnapshot Captured request data; compiler validates independently. */

/** @typedef {{key:string,title:string,uri:(string|null),sourceValue:string}} CListOrcidAccountChoice Captured self-declared ORCID account; null URI means settings need correction. */

/**
 * Optional direct entry and continuation for the existing generic account panel.
 * @typedef {Object} CListAccountPanelOptions
 * @property {string} [initialAccountKey] Open this saved account directly after initial read.
 * @property {boolean} [separateModal] Open a nested account form in its own modal while retaining the parent.
 * @property {boolean} [formOnly] Show the selected editing form without the account list.
 * @property {string} [initialType] Open this type's ordinary create flow after initial read.
 * @property {function():boolean} [isCurrent] Caller session lifetime, independent of a retired source panel.
 * @property {function(CListAccountSaveRequest):(void|Promise<void>)} [onSaved] Accepted save and successful refresh only.
 * @property {function():(void|Promise<void>)} [onCancel] Return after the existing draft-close decision.
 */

/** @typedef {{format:'clist-latex-project-v1',title:string,project:CListLatexProjectSnapshot,references:CListReference[]}} CListLatexProjectFile Native portable backup, including removed files; excludes credentials, provider identity and invitation authority. */
