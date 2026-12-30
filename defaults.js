window.CList = window.CList || {};
window.CList.defaults = {
    // Public application identifiers, not secrets. Other hosts configure their own.
    ORCID_CLIENT_IDS: {"clist.mooc.ca": "APP-NUH7R6B99S9SWU27", "localhost.mooc.ca": "APP-NUH7R6B99S9SWU27", "localhost": "APP-NUH7R6B99S9SWU27", "127.0.0.1": "APP-NUH7R6B99S9SWU27"},
    KVSTORE: "https://kvstore.mooc.ca",
    ADMIN_USERNAMES: ["downes"],
    LOCALRSS: "https://localrss.downes.ca",
    PASTEBIN: "https://pastebin.mooc.ca",
    SURVEY: "https://survey.mooc.ca",
    ANNOTATIONS: "https://annotations.mooc.ca",
    COLLAB: "https://collab.mooc.ca",
    DISCUSSIONS: "https://discussions.mooc.ca",
    DISCUSSIONS_PARTICIPANT_LEASES: true, // Versioned Discussions API deployed; live participant test pending.
    PROXYP: "https://proxyp.mooc.ca",
    PWS: "https://pws.mooc.ca",
    SERVER_STATUS: "https://status.mooc.ca",
    LATEX_COMPILE: "https://texcompile.mooc.ca",
    DISCORD_BRIDGE: "https://discord.mooc.ca",
};
