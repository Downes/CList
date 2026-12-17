# Saving and loading LaTeX projects

Use **Save → Save to local file** to save a complete `.clatex` project. It contains
all named sources, the main-file choice, removed files that can be restored, the
document title and references. It is a readable JSON file; no server or Node is
needed to interpret it. It does not contain login credentials or invitation links.

**Save to CList (local)** stores that same whole-project representation in the
existing local page store. This differs from exporting the selected source.

Use **Load → From file** (or the existing URL/local-page loaders) to open a saved
project. Confirm **Open project** to open a new local document; this does not replace
the content of the original shared document. Save an unsaved local project before
opening another. Invalid/unsupported projects leave the current editor unchanged;
failed staged mounts restore its previous resource.

Use **Save → Export selected LaTeX source (.tex)** for just the selected named
source, with its ordinary filename. Loading an individual text/`.tex` file into
LaTeX offers replacement/insertion in the selected source. Other project sources,
project page identity, references and tags remain intact. This is separate from
opening a whole `.clatex` project.

File switches retain the live project. Automatic editor drafts capture the entire
project, including reference metadata; draft restore opens a local copy after your
explicit choice. Concurrent duplicate filenames can be backed up and reopened for
repair, but compilation and new shared creation require resolving them first.

For a local imported project, the editor's Share button prepares one owner-created
remote project with the captured whole-project seed. It keeps the local resource
until connection succeeds, and does not replay an uncertain creation. Actual live
sharing depends on the compatible Collab deployment and remains separately tested.

Only flat `.tex` sources are supported in this phase. Image/resource/folder imports,
ZIP bundles and hosted PDF compilation are outside this format. Compilation uses
the designated main source and ordinary LaTeX inclusions, not the selected tab.
