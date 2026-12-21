// Real production manifest, feature-plan and feature-loader. Script delivery and the
// entry/implementation mount effects are faked (survey.js/-io.js/-view.js are heavy and
// DOM-dependent); the loading *mechanics* under test are real.
function stripSurveyVersion(url) { return url.split('?')[0]; }
async function fetchSurveyDemandGroups() {
    const response = await fetch('../index.html?v=2026-12-19.1');
    if (!response.ok) throw Error('Manifest unavailable');
    const source = new DOMParser().parseFromString(await response.text(), 'text/html');
    return JSON.parse(source.getElementById('app-feature-scripts').textContent);
}
// editorHandlers.survey starts as the eager, inactive, account-gated entry stub; once the
// implementation group loads, it is fully redefined (Etherpad's entry/implementation split).
function surveyDemandLoader(groups, { onEntryLoaded, onImplementationLoaded } = {}) {
    const surveyGroup = groups.find(g => g.id === 'survey'), entryGroup = groups.find(g => g.id === 'survey-entry');
    const entryScript = stripSurveyVersion(entryGroup.scripts[0]);
    const implScripts = surveyGroup.scripts.map(stripSurveyVersion);
    const delivered = [], state = { editorHandlers: {} };
    const loader = createFeatureLoader(groups, { loadScript: async url => {
        delivered.push(url);
        const path = stripSurveyVersion(url);
        if (path === entryScript) onEntryLoaded(state);
        else if (path === implScripts[implScripts.length - 1]) onImplementationLoaded(state);
    } });
    return { loader, delivered, state, entryGroup, surveyGroup, entryScript, implScripts };
}
const surveyDemandCases = [
    ['production manifest keeps the entry stub eager and the implementation account-gated',async check => {
        const groups = await fetchSurveyDemandGroups();
        const entryGroup = groups.find(g => g.id === 'survey-entry'), surveyGroup = groups.find(g => g.id === 'survey');
        check(!entryGroup.onDemand && !entryGroup.accountType && entryGroup.scripts.length === 1,'entry stub is eager and not account-gated');
        check(surveyGroup.accountType === 'Survey' && !surveyGroup.onDemand && surveyGroup.scripts.length === 3,'implementation group is account-gated, not onDemand');
        check(surveyGroup.scripts.map(stripSurveyVersion).join(',').endsWith('survey-io.js,js/editors/survey/survey-view.js,js/editors/survey/survey.js'),'implementation loads io, then view, then survey.js');
        const plan = createFeaturePlan(groups);
        check(!plan.forAccountTypes([]).scripts.includes(surveyGroup.scripts[0]),'no configured accounts omits the Survey implementation');
        check(plan.forAccountTypes([]).scripts.includes(entryGroup.scripts[0]),'no configured accounts still delivers the eager entry stub');
        check(plan.forAccountTypes(['Survey']).scripts.includes(surveyGroup.scripts[0])&&plan.forAccountTypes(['Survey']).scripts.includes(entryGroup.scripts[0]),'a configured Survey account pulls in the implementation group');
    }],
    ['the entry stub lazily loads the implementation once and threads the account through',async check => {
        const groups = await fetchSurveyDemandGroups(), mounts = [];
        const { loader, delivered, state, entryScript, implScripts } = surveyDemandLoader(groups, {
            onEntryLoaded: state => { state.editorHandlers.survey = {
                requiresAccount: true, isActive: () => false,
                async initialize(account) {
                    if (!await state.startup.ensureGroups(['survey'], () => true)) return false;
                    return state.editorHandlers.survey.initialize(account);
                },
            }; },
            onImplementationLoaded: state => { state.editorHandlers.survey = {
                requiresAccount: true, isActive: () => true,
                initialize(account) { mounts.push(account); return true; },
            }; },
        });
        state.startup = { ensureGroups: async (ids, current = () => true) => { if (!current()) return false; await loader.loadGroups(ids); return current(); } };
        await loader.loadGroups(['survey-entry']);
        check(typeof state.editorHandlers.survey?.initialize === 'function' && state.editorHandlers.survey.requiresAccount === true && state.editorHandlers.survey.isActive() === false,'entry stub registers an inactive, account-gated handler');
        const accountA = { instance: 'https://survey.one.invalid', type: 'Survey' };
        check(await state.editorHandlers.survey.initialize(accountA) === true && mounts.length === 1 && mounts[0] === accountA,'first mount lazily loads the implementation and threads the account through');
        check(implScripts.every(url => delivered.filter(call => stripSurveyVersion(call) === url).length === 1),'each implementation script loads exactly once');
        check(state.editorHandlers.survey.isActive() === true,'the full handler replaces the entry stub after mounting');
        const accountB = { instance: 'https://survey.two.invalid', type: 'Survey' };
        const before = delivered.length;
        check(await state.editorHandlers.survey.initialize(accountB) === true && mounts.length === 2 && mounts[1] === accountB,'switching to a second Survey instance reuses the loaded implementation');
        check(delivered.length === before,'no implementation script reloads for a later account on an already-loaded instance');
        check(delivered.filter(call => stripSurveyVersion(call) === entryScript).length === 1,'entry stub itself never reloads');
    }],
    ['a stale initialize call cannot mount after the current selection has moved on',async check => {
        const groups = await fetchSurveyDemandGroups(), mounts = [];
        const { loader, state } = surveyDemandLoader(groups, {
            onEntryLoaded: state => { state.editorHandlers.survey = {
                requiresAccount: true, isActive: () => false,
                async initialize(account, current = () => true) {
                    if (!await state.startup.ensureGroups(['survey'], current)) return false;
                    if (!current()) return false;
                    return state.editorHandlers.survey.initialize(account);
                },
            }; },
            onImplementationLoaded: state => { state.editorHandlers.survey = {
                requiresAccount: true, isActive: () => true,
                initialize(account) { mounts.push(account); return true; },
            }; },
        });
        let gate, release = new Promise(resolve => { gate = resolve; });
        state.startup = { ensureGroups: async (ids, current = () => true) => { if (!current()) return false; await release; await loader.loadGroups(ids); return current(); } };
        await loader.loadGroups(['survey-entry']);
        let live = true;
        const pending = state.editorHandlers.survey.initialize({ instance: 'https://survey.stale.invalid' }, () => live);
        live = false; gate();
        check(await pending === false && mounts.length === 0,'retired selection cannot mount once the implementation finishes loading');
    }],
    ['failed implementation download is visible and explicit retry only reloads the failed script',async check => {
        const groups = await fetchSurveyDemandGroups();
        const surveyGroup = groups.find(g => g.id === 'survey'), implScripts = surveyGroup.scripts.map(stripSurveyVersion);
        const delivered = [], errors = []; let fail = true;
        const loader = createFeatureLoader(groups, { loadScript: async url => {
            delivered.push(url);
            if (stripSurveyVersion(url) === implScripts[0] && fail) throw Error('Survey download failed');
        } });
        const ensureGroups = async ids => { try { await loader.loadGroups(ids); return true; } catch (error) { errors.push(error.message); return false; } };
        check(await ensureGroups(['survey']) === false && errors[0] === 'Survey download failed','failure is visible rather than silently swallowed');
        check(delivered.filter(url => stripSurveyVersion(url) === implScripts[0]).length === 1,'only the failed script was attempted');
        fail = false;
        check(await ensureGroups(['survey']) === true,'explicit retry succeeds once the failure clears');
        check(delivered.filter(url => stripSurveyVersion(url) === implScripts[0]).length === 2,'retry reloads the previously failed script');
        check(implScripts.slice(1).every(url => delivered.filter(call => stripSurveyVersion(call) === url).length === 1),'scripts that already succeeded are not repeated');
    }],
];
