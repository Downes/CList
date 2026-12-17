// Pure public record projections and exports. Work summaries do not prove authorship.
function parseOrcidRecord(data){
    const person=data.person||{},activities=data['activities-summary']||{};
    const affiliations=type=>(activities[type]?.['affiliation-group']||[]).flatMap(group=>(group.summaries||[]).map(item=>{
        const s=item[type==='employments'?'employment-summary':'education-summary']||{};
        return {role:s['role-title']||'',organization:s.organization?.name||'',startYear:s['start-date']?.year?.value||'',endYear:s['end-date']?.year?.value||''};
    }));
    return {name:[person.name?.['given-names']?.value,person.name?.['family-name']?.value].filter(Boolean).join(' '),
        bio:person.biography?.content||'',keywords:(person.keywords?.keyword||[]).map(k=>k.content),
        urls:(person['researcher-urls']?.['researcher-url']||[]).map(u=>({name:u['url-name']||'',url:u.url?.value||''})),
        works:(activities.works?.group||[]).map(group=>{
            const s=group['work-summary']?.[0]||{},doi=(s['external-ids']?.['external-id']||[]).find(i=>i['external-id-type']==='doi')?.['external-id-value']||'';
            return {putCode:s['put-code'],title:s.title?.title?.value||'Untitled work',type:s.type||'other',year:s['publication-date']?.year?.value||'',journal:s['journal-title']?.value||'',doi,url:s.url?.value||(doi?'https://doi.org/'+doi:'')};
        }),employment:affiliations('employments'),education:affiliations('educations'),
        funding:(activities.fundings?.group||[]).flatMap(g=>(g['funding-summary']||[]).map(s=>({title:s.title?.title?.value||'Untitled grant',funder:s.organization?.name||'',startYear:s['start-date']?.year?.value||'',endYear:s['end-date']?.year?.value||''})))
    };
}
function orcidProfileExport(profile,uri,format){
    if(format==='json')return JSON.stringify(profile,null,2);
    if(format==='bib'){
        const escape=value=>String(value).replace(/[\\{}%&#_$^~]/g,c=>'\\'+c).replace(/[\r\n]+/g,' ');
        // Contributor lists are absent from summaries: never invent the profile owner as sole author.
        return profile.works.map((w,i)=>'@'+(w.type==='journal-article'?'article':'misc')+'{orcid_'+(i+1)+',\n'+
            ['title','year','journal','doi','url'].filter(k=>w[k]).map(k=>'  '+k+' = {'+escape(w[k])+'}').join(',\n')+'\n}').join('\n\n');
    }
    const literal=value=>String(value).replace(/[\\`*_{}\[\]<>#!|]/g,c=>'\\'+c).replace(/[\r\n]+/g,' ');
    return ['# '+literal(profile.name||'ORCID profile'),'ORCID: '+uri,profile.bio,
        ...['employment','education','funding','works'].flatMap(section=>['\n## '+section,...profile[section].map(item=>'- '+[item.title||item.role,item.organization||item.funder,item.year||item.startYear,item.endYear].filter(Boolean).map(literal).join(' — '))])].join('\n');
}
