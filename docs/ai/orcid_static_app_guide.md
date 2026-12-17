<!-- CList adoption note (2026-12-16): direct identity-only OpenID sign-in is now
explicitly authorized, plus public profile reads/editing/exports. Do not copy the
example's decode-only JWT handling or sessionStorage.clear(). Use the signature-
verified, session-bound CList account/callback integration in orcid-association-scope.md. -->

# Serverless ORCID Static App Architecture & Data Guide

By combining **OpenID Connect** (for sign-in), a **popup window** (for manual edits), and **ORCID’s Public REST API** (for reading data), you can run a complete ORCID dashboard on static HTML/JS without a backend server or paid membership.

---

## 1. The Complete Architecture Flow

1. **Sign In (OpenID Implicit Flow):** The user clicks "Sign in with ORCID." Your app redirects them to ORCID with `response_type=id_token` and `scope=openid`. ORCID returns a signed JWT containing their 16-digit ORCID iD (`sub`) and name.
2. **Fetch Initial Data (Public REST API):** Your JavaScript uses that ORCID iD to call `GET https://pub.orcid.org/v3.0/{orcid-id}/record` with `Accept: application/json` and displays their current public profile on your page.
3. **Add / Edit Data (Popup Window):** The user clicks an "Add / Edit on ORCID" button. Your JavaScript opens `https://orcid.org/my-orcid` via `window.open()`. Since they already signed in during Step 1, ORCID loads their profile editor immediately.
4. **Auto-Refresh (Polling + Public REST API):** Your page detects when the popup window closes and automatically re-fetches `https://pub.orcid.org/v3.0/{orcid-id}/record` so the newly added items appear on your site right away.

---

## 2. Parsing Specific ORCID Sections

When you fetch `GET https://pub.orcid.org/v3.0/{orcid-id}/record`, the returned JSON object splits profile details into `person` (biographical data) and `activities-summary` (works, employment, education, and funding). You can also query individual endpoints directly (e.g., `/person`, `/works`, `/employments`, `/educations`, `/fundings`).

### Helper Functions for Each Section

```javascript
function parseOrcidRecord(data) {
  // 1. Biography & Personal Details
  const givenName = data.person?.name?.['given-names']?.value || '';
  const familyName = data.person?.name?.['family-name']?.value || '';
  const bio = data.person?.biography?.content || '';
  const keywords = (data.person?.keywords?.keyword || []).map(k => k.content);
  const urls = (data.person?.['researcher-urls']?.['researcher-url'] || []).map(u => ({
    name: u['url-name'],
    url: u.url?.value
  }));

  // 2. Works (Publications, Datasets, Preprints)
  const works = (data['activities-summary']?.works?.group || []).map(group => {
    const summary = group['work-summary']?.[0] || {};
    const externalIds = summary['external-ids']?.['external-id'] || [];
    const doiObj = externalIds.find(id => id['external-id-type'] === 'doi');

    return {
      putCode: summary['put-code'],
      title: summary.title?.title?.value || 'Untitled Work',
      subtitle: summary.title?.subtitle?.value || '',
      type: summary.type || 'other',
      year: summary['publication-date']?.year?.value || 'n.d.',
      journal: summary['journal-title']?.value || '',
      doi: doiObj ? doiObj['external-id-value'] : '',
      url: summary.url?.value || (doiObj ? `https://doi.org/${doiObj['external-id-value']}` : '')
    };
  });

  // 3. Employment History
  const employment = (data['activities-summary']?.employments?.['affiliation-group'] || []).map(group => {
    const summary = group.summaries?.[0]?.['employment-summary'] || {};
    return {
      role: summary['role-title'] || 'Role not specified',
      department: summary['department-name'] || '',
      organization: summary.organization?.name || 'Unknown Organization',
      city: summary.organization?.address?.city || '',
      country: summary.organization?.address?.country || '',
      startYear: summary['start-date']?.year?.value || '',
      endYear: summary['end-date']?.year?.value || 'Present'
    };
  });

  // 4. Education & Qualifications
  const education = (data['activities-summary']?.educations?.['affiliation-group'] || []).map(group => {
    const summary = group.summaries?.[0]?.['education-summary'] || {};
    return {
      degree: summary['role-title'] || 'Degree not specified',
      department: summary['department-name'] || '',
      institution: summary.organization?.name || 'Unknown Institution',
      startYear: summary['start-date']?.year?.value || '',
      endYear: summary['end-date']?.year?.value || 'Present'
    };
  });

  // 5. Funding & Grants
  const funding = (data['activities-summary']?.fundings?.group || []).map(group => {
    const summary = group['funding-summary']?.[0] || {};
    return {
      title: summary.title?.title?.value || 'Untitled Grant',
      type: summary.type || 'grant',
      funder: summary.organization?.name || 'Unknown Funder',
      startYear: summary['start-date']?.year?.value || '',
      endYear: summary['end-date']?.year?.value || ''
    };
  });

  return {
    name: `${givenName} ${familyName}`.trim(),
    bio,
    keywords,
    urls,
    works,
    employment,
    education,
    funding
  };
}
```

> **Tip for Full Work Details:** The `/record` and `/works` endpoints return `work-summary` objects (which include title, year, journal, and DOI, but **not** the full contributor/co-author list or abstract). If you need full citation metadata for a specific work, fetch `GET https://pub.orcid.org/v3.0/{orcid-id}/work/{put-code}`.

---

## 3. Formatting & Exporting Fetched Data

Once you have parsed the record into a clean JavaScript object (`parsedProfile`), you can format and trigger browser file downloads without any external libraries.

### A. Export as JSON

```javascript
function downloadAsJson(parsedProfile, orcidId) {
  const jsonString = JSON.stringify(parsedProfile, null, 2);
  triggerDownload(jsonString, `${orcidId}-profile.json`, 'application/json');
}
```

### B. Export Works as BibTeX (`.bib`)

```javascript
function exportWorksToBibTeX(works, authorName) {
  const bibEntries = works.map((work, index) => {
    const citeKey = `orcid_${work.year}_${index + 1}`;
    const entryType = work.type === 'journal-article' ? 'article' : 'misc';

    const fields = [
      `  title = {${work.title}}`,
      `  author = {${authorName}}`,
      work.year !== 'n.d.' ? `  year = {${work.year}}` : null,
      work.journal ? `  journal = {${work.journal}}` : null,
      work.doi ? `  doi = {${work.doi}}` : null,
      work.url ? `  url = {${work.url}}` : null
    ].filter(Boolean).join(',\n');

    return `@${entryType}{${citeKey},\n${fields}\n}`;
  });

  return bibEntries.join('\n\n');
}

// Usage:
// const bibText = exportWorksToBibTeX(parsedProfile.works, parsedProfile.name);
// triggerDownload(bibText, 'publications.bib', 'application/x-bibtex');
```

### C. Format as a Printable / Markdown CV

```javascript
function formatAsMarkdownCV(profile, orcidId) {
  const lines = [
    `# ${profile.name}`,
    `**ORCID iD:** https://orcid.org/${orcidId}`,
    profile.bio ? `\n## Biography\n${profile.bio}` : '',
    '\n## Employment',
    ...profile.employment.map(e => `- **${e.role}**, ${e.organization} (${e.startYear}–${e.endYear})`),
    '\n## Education',
    ...profile.education.map(ed => `- **${ed.degree}**, ${ed.institution} (${ed.startYear}–${ed.endYear})`),
    '\n## Funding',
    ...profile.funding.map(f => `- **${f.title}** — ${f.funder} (${f.startYear}${f.endYear ? '–' + f.endYear : ''})`),
    '\n## Publications & Works',
    ...profile.works.map(w => `- ${w.title} (${w.year})${w.journal ? `. *${w.journal}*` : ''}${w.doi ? `. DOI: ${w.doi}` : ''}`)
  ];

  return lines.filter(Boolean).join('\n');
}
```

### Browser Download Helper

```javascript
function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
```

---

## 4. Complete Single-File Implementation (`index.html`)

Save this as `index.html`, deploy to any static host, and replace `APP-YOUR_CLIENT_ID` with your Public API Client ID:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>ORCID Static Dashboard & CV Exporter</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 780px; margin: 2rem auto; padding: 0 1rem; line-height: 1.5; color: #222; }
    button { padding: 0.5rem 0.9rem; font-size: 0.95rem; cursor: pointer; margin: 0.25rem 0.4rem 0.25rem 0; }
    .hidden { display: none; }
    .toolbar { margin: 1rem 0; padding: 0.75rem; background: #f4f6f8; border-radius: 6px; }
    h2 { border-bottom: 1px solid #ddd; padding-bottom: 0.3rem; margin-top: 1.5rem; }
  </style>
</head>
<body>

  <h1>My ORCID Dashboard</h1>

  <!-- Logged-out state -->
  <div id="login-section">
    <button id="login-btn">Sign in with ORCID</button>
  </div>

  <!-- Logged-in state -->
  <div id="app-section" class="hidden">
    <p>Signed in as: <strong id="user-name"></strong> (<span id="user-orcid"></span>)</p>

    <div class="toolbar">
      <button id="edit-btn">Add / Edit on ORCID</button>
      <button id="refresh-btn">Refresh Data</button>
      <button id="export-json-btn">Export JSON</button>
      <button id="export-bib-btn">Export BibTeX</button>
      <button id="export-cv-btn">Export Markdown CV</button>
      <button id="logout-btn">Sign Out</button>
    </div>

    <h2>Biography</h2>
    <p id="user-bio">No public biography.</p>

    <h2>Employment (<span id="emp-count">0</span>)</h2>
    <ul id="emp-list"></ul>

    <h2>Education (<span id="edu-count">0</span>)</h2>
    <ul id="edu-list"></ul>

    <h2>Funding (<span id="fund-count">0</span>)</h2>
    <ul id="fund-list"></ul>

    <h2>Public Works (<span id="works-count">0</span>)</h2>
    <ul id="works-list"></ul>
  </div>

  <script>
    // CONFIGURATION: Switch 'sandbox.orcid.org' to 'orcid.org' for live production
    const ORCID_DOMAIN = 'https://sandbox.orcid.org';
    const PUB_API_DOMAIN = 'https://pub.sandbox.orcid.org';
    const CLIENT_ID = 'APP-YOUR_CLIENT_ID';
    const REDIRECT_URI = window.location.origin + window.location.pathname;

    let currentProfile = null;

    // 1. OpenID Sign-In Redirect
    document.getElementById('login-btn').addEventListener('click', () => {
      const nonce = crypto.randomUUID();
      sessionStorage.setItem('orcid_nonce', nonce);

      const params = new URLSearchParams({
        client_id: CLIENT_ID,
        response_type: 'id_token',
        scope: 'openid',
        redirect_uri: REDIRECT_URI,
        nonce: nonce
      });

      window.location.href = `${ORCID_DOMAIN}/oauth/authorize?${params.toString()}`;
    });

    // 2. Fetch & Parse Public Record
    async function loadPublicRecord(orcidId) {
      const response = await fetch(`${PUB_API_DOMAIN}/v3.0/${orcidId}/record`, {
        headers: { 'Accept': 'application/json' }
      });
      if (!response.ok) return;

      const data = await response.json();
      currentProfile = parseOrcidRecord(data);
      renderProfile(currentProfile);
    }

    function parseOrcidRecord(data) {
      const givenName = data.person?.name?.['given-names']?.value || '';
      const familyName = data.person?.name?.['family-name']?.value || '';

      const works = (data['activities-summary']?.works?.group || []).map(group => {
        const s = group['work-summary']?.[0] || {};
        const doiObj = (s['external-ids']?.['external-id'] || []).find(id => id['external-id-type'] === 'doi');
        return {
          title: s.title?.title?.value || 'Untitled Work',
          type: s.type || 'other',
          year: s['publication-date']?.year?.value || 'n.d.',
          journal: s['journal-title']?.value || '',
          doi: doiObj ? doiObj['external-id-value'] : ''
        };
      });

      const employment = (data['activities-summary']?.employments?.['affiliation-group'] || []).map(group => {
        const s = group.summaries?.[0]?.['employment-summary'] || {};
        return {
          role: s['role-title'] || 'Role not specified',
          organization: s.organization?.name || 'Unknown Organization',
          startYear: s['start-date']?.year?.value || '',
          endYear: s['end-date']?.year?.value || 'Present'
        };
      });

      const education = (data['activities-summary']?.educations?.['affiliation-group'] || []).map(group => {
        const s = group.summaries?.[0]?.['education-summary'] || {};
        return {
          degree: s['role-title'] || 'Degree not specified',
          institution: s.organization?.name || 'Unknown Institution',
          startYear: s['start-date']?.year?.value || '',
          endYear: s['end-date']?.year?.value || 'Present'
        };
      });

      const funding = (data['activities-summary']?.fundings?.group || []).map(group => {
        const s = group['funding-summary']?.[0] || {};
        return {
          title: s.title?.title?.value || 'Untitled Grant',
          funder: s.organization?.name || 'Unknown Funder',
          startYear: s['start-date']?.year?.value || '',
          endYear: s['end-date']?.year?.value || ''
        };
      });

      return {
        name: `${givenName} ${familyName}`.trim() || sessionStorage.getItem('orcid_name') || 'ORCID User',
        bio: data.person?.biography?.content || '',
        works,
        employment,
        education,
        funding
      };
    }

    function renderProfile(profile) {
      document.getElementById('user-bio').textContent = profile.bio || 'No public biography.';

      renderList('emp-list', 'emp-count', profile.employment, e => `${e.role} — ${e.organization} (${e.startYear}–${e.endYear})`);
      renderList('edu-list', 'edu-count', profile.education, ed => `${ed.degree} — ${ed.institution} (${ed.startYear}–${ed.endYear})`);
      renderList('fund-list', 'fund-count', profile.funding, f => `${f.title} (${f.funder}, ${f.startYear})`);
      renderList('works-list', 'works-count', profile.works, w => `${w.title} (${w.year})${w.doi ? ' [DOI: ' + w.doi + ']' : ''}`);
    }

    function renderList(listId, countId, items, formatter) {
      document.getElementById(countId).textContent = items.length;
      const ul = document.getElementById(listId);
      ul.innerHTML = '';
      items.forEach(item => {
        const li = document.createElement('li');
        li.textContent = formatter(item);
        ul.appendChild(li);
      });
    }

    // 3. Export Helpers
    function triggerDownload(content, filename, mimeType) {
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    document.getElementById('export-json-btn').addEventListener('click', () => {
      if (!currentProfile) return;
      const id = sessionStorage.getItem('orcid_id');
      triggerDownload(JSON.stringify(currentProfile, null, 2), `${id}-orcid.json`, 'application/json');
    });

    document.getElementById('export-bib-btn').addEventListener('click', () => {
      if (!currentProfile) return;
      const bib = currentProfile.works.map((w, i) => {
        const type = w.type === 'journal-article' ? 'article' : 'misc';
        return `@${type}{orcid_${w.year}_${i + 1},\n  title = {${w.title}},\n  author = {${currentProfile.name}},\n  year = {${w.year}}${w.journal ? `,\n  journal = {${w.journal}}` : ''}${w.doi ? `,\n  doi = {${w.doi}}` : ''}\n}`;
      }).join('\n\n');
      triggerDownload(bib, 'orcid-works.bib', 'application/x-bibtex');
    });

    document.getElementById('export-cv-btn').addEventListener('click', () => {
      if (!currentProfile) return;
      const id = sessionStorage.getItem('orcid_id');
      const md = [
        `# ${currentProfile.name}`,
        `**ORCID iD:** https://orcid.org/${id}`,
        currentProfile.bio ? `\n## Biography\n${currentProfile.bio}` : '',
        '\n## Employment',
        ...currentProfile.employment.map(e => `- **${e.role}**, ${e.organization} (${e.startYear}–${e.endYear})`),
        '\n## Education',
        ...currentProfile.education.map(ed => `- **${ed.degree}**, ${ed.institution} (${ed.startYear}–${ed.endYear})`),
        '\n## Funding',
        ...currentProfile.funding.map(f => `- **${f.title}** — ${f.funder} (${f.startYear})`),
        '\n## Publications & Works',
        ...currentProfile.works.map(w => `- ${w.title} (${w.year})${w.doi ? `. DOI: ${w.doi}` : ''}`)
      ].filter(Boolean).join('\n');
      triggerDownload(md, `${id}-cv.md`, 'text/markdown');
    });

    // 4. Popup Editor & Session Handling
    document.getElementById('edit-btn').addEventListener('click', () => {
      const orcidId = sessionStorage.getItem('orcid_id');
      const popup = window.open(`${ORCID_DOMAIN}/my-orcid`, 'orcidEditor', 'width=950,height=750,scrollbars=yes,resizable=yes');
      const timer = setInterval(() => {
        if (popup && popup.closed) {
          clearInterval(timer);
          loadPublicRecord(orcidId);
        }
      }, 1000);
    });

    document.getElementById('refresh-btn').addEventListener('click', () => {
      loadPublicRecord(sessionStorage.getItem('orcid_id'));
    });

    document.getElementById('logout-btn').addEventListener('click', () => {
      sessionStorage.clear();
      location.reload();
    });

    window.addEventListener('DOMContentLoaded', () => {
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      const idToken = hashParams.get('id_token');

      if (idToken) {
        const base64 = idToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(atob(base64));
        if (payload.nonce === sessionStorage.getItem('orcid_nonce')) {
          const fullName = `${payload.given_name || ''} ${payload.family_name || ''}`.trim();
          sessionStorage.setItem('orcid_id', payload.sub);
          sessionStorage.setItem('orcid_name', fullName);
          history.replaceState(null, '', window.location.pathname);
        }
      }

      const savedOrcid = sessionStorage.getItem('orcid_id');
      if (savedOrcid) {
        document.getElementById('login-section').classList.add('hidden');
        document.getElementById('app-section').classList.remove('hidden');
        document.getElementById('user-name').textContent = sessionStorage.getItem('orcid_name') || 'ORCID User';
        document.getElementById('user-orcid').textContent = savedOrcid;
        loadPublicRecord(savedOrcid);
      }
    });
  </script>
</body>
</html>
```

---

## 5. Practical Tips for Production

* **Public Visibility Reminder:** Remind users in your UI to leave newly added items set to **Everyone (green icon)** in the ORCID popup—otherwise the public REST API cannot read them after the popup closes.
* **Production Endpoints:** When moving from Sandbox to live ORCID, update `ORCID_DOMAIN` to `https://orcid.org` and `PUB_API_DOMAIN` to `https://pub.orcid.org`.
