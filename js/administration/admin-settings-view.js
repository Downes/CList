window.CList.ui=window.CList.ui||{};
window.CList.ui.adminSettings={
    message(panel,text,action){
        panel.textContent='';const p=document.createElement('p');p.className='feed-status-message';p.textContent=text;panel.appendChild(p);
        if(action){const button=document.createElement('button');button.className='btn-small';button.textContent='Retry';button.onclick=action;panel.appendChild(button);}
    },
    form(panel,app,model,actions){
        panel.textContent='';const heading=document.createElement('h3');heading.textContent=app.label;panel.appendChild(heading);
        const description=document.createElement('p');description.textContent=app.description||'';panel.appendChild(description);
        for(const field of model.schema){
            const row=document.createElement('div');row.className='nav-item';const label=document.createElement('label');label.textContent=field.label;row.appendChild(label);
            const draft=model.drafts.get(field.key),value=draft?draft.value:model.values[field.key];
            if(field.sensitive&&!draft?.armed){
                const mask=document.createElement('span');mask.textContent=value?'Set (hidden)':'(not set)';row.appendChild(mask);
                const change=document.createElement('button');change.className='btn-small';change.textContent='Change';change.disabled=model.busy||model.blocked;change.onclick=()=>actions.arm(field.key);row.appendChild(change);
            }else{
                const input=document.createElement('input');input.id='admin-field-'+model.schema.indexOf(field);input.type=field.type==='boolean'?'checkbox':field.sensitive?'password':'text';label.setAttribute('for',input.id);
                if(field.type==='boolean'){
                    input.checked=value==='true';label.textContent=adminBooleanLabel(field.label,input.checked);input.disabled=model.busy||model.blocked;
                    input.onchange=()=>actions.toggle(field.key,!!input.checked);
                }else{input.value=value||'';input.placeholder=field.sensitive?'Blank leaves the saved value unchanged':'';input.oninput=()=>actions.edit(field.key,input.value);}
                row.appendChild(input);
            }
            panel.appendChild(row);
        }
        // Only render the bordered status line when there is something to say (an empty one shows as a blank box).
        if(model.message){const status=document.createElement('p');status.id='admin-settings-status';status.className=model.error?'error-message':'feed-status-message';status.textContent=model.message;panel.appendChild(status);}
        const button=(label,id,action,disabled=false)=>{const b=document.createElement('button');b.className='btn-small';b.id=id;b.textContent=label;b.disabled=disabled;b.onclick=action;panel.appendChild(b);};
        button(model.reviewed?'Save reviewed changes':'Save','admin-settings-save-btn',actions.save,model.busy||model.blocked);
        button('Check current settings','admin-settings-check-btn',actions.check,model.busy);
        button('Help','admin-settings-help-btn',actions.help);
    },
    // Mobile picker only; desktop uses the sectioned Admin modal (admin-settings.js openAdminModal).
    picker(apps,select,{back}={}){
        const root=document.createElement('div');root.className='kvcontainer';
        const title=document.createElement('h2');title.textContent='App Settings';root.appendChild(title);
        const close=document.createElement('button');close.className='btn-small btn-secondary';close.textContent='← Back';close.onclick=back;root.appendChild(close);
        const body=document.createElement('div');
        const nav=document.createElement('div'),detail=document.createElement('div');detail.id='app-settings-detail';
        const p=document.createElement('p');p.textContent='Pick an app to view or change its admin-editable settings.';detail.appendChild(p);
        const buttons=[];for(const app of apps){const button=document.createElement('button');button.className='btn-small';button.textContent=app.label;button.onclick=()=>{if(!root.isConnected)return;for(const other of buttons)other.setAttribute('aria-pressed',String(other===button));return select(detail,app);};buttons.push(button);nav.appendChild(button);}
        body.appendChild(nav);body.appendChild(detail);root.appendChild(body);return root;
    },
    help(label,schema){
        const root=document.createElement('div'),h=document.createElement('h3');h.textContent=label+' — Field Help';root.appendChild(h);
        for(const field of schema){const p=document.createElement('p'),strong=document.createElement('strong');strong.textContent=field.label;p.appendChild(strong);const body=document.createElement('p');body.textContent=field.help||'No additional detail available.';p.appendChild(body);root.appendChild(p);}
        showStackedModal(root);return root;
    }
};
// Admin "Server" view: Beszel summary as stat tiles with small SVG sparklines, plus a container table.
// All remote text goes through textContent; numbers were coerced by the workflow or Number() here.
window.CList.ui.serverStatus=(()=>{
    const SVG='http://www.w3.org/2000/svg',W=200,H=40;
    const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
    const num=value=>{const n=Number(value);return value===null||value===undefined||!Number.isFinite(n)?null:n;};
    const pct=value=>num(value)===null?'—':num(value).toFixed(1)+'%';
    const gb=value=>num(value)===null?'?':num(value).toFixed(1);
    const rate=value=>{const n=num(value);if(n===null)return '—';const units=['B/s','KB/s','MB/s','GB/s'];let v=n,i=0;while(v>=1024&&i<units.length-1){v/=1024;i++;}return v.toFixed(v<10&&i?1:0)+' '+units[i];};
    const uptime=seconds=>{const s=num(seconds);if(s===null)return null;const d=Math.floor(s/86400),h=Math.floor(s%86400/3600);return d?d+'d '+h+'h':h+'h '+Math.floor(s%3600/60)+'m';};
    const when=t=>{const d=new Date(String(t).replace(' ','T'));return Number.isNaN(d.getTime())?'':d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});};
    // One stat tile: label, current value, optional sub-line, sparkline whose hover readout replaces the value line.
    function tile(label,value,sub,points,series,max,format){
        const card=el('div','server-tile'),head=el('div','server-tile-label',label),readout=el('div','server-tile-value',value);card.append(head,readout);
        if(sub)card.appendChild(el('div','server-tile-sub',sub));
        const usable=points.filter(point=>series.some(s=>num(point[s.key])!==null));
        if(usable.length<2){card.appendChild(el('div','server-tile-empty','Not enough history yet'));return card;}
        const top=Math.max(max(usable),1e-9),x=i=>usable.length===1?0:i/(usable.length-1)*W,y=v=>H-1-Math.min(v/top,1)*(H-2);
        const svg=document.createElementNS(SVG,'svg');svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('class','server-spark');
        const values=series.map(s=>usable.map(point=>num(point[s.key])).filter(v=>v!==null));
        svg.setAttribute('role','img');svg.setAttribute('aria-label',label+': '+series.map((s,i)=>(series.length>1?s.label+' ':'')+'min '+format(Math.min(...values[i]))+', max '+format(Math.max(...values[i]))).join('; '));
        series.forEach((s,index)=>{
            // Break the line at missing samples instead of drawing through them.
            let run=[];const flush=()=>{if(run.length>1){
                const line=document.createElementNS(SVG,'polyline');line.setAttribute('points',run.map(p=>p.join(',')).join(' '));line.setAttribute('class','server-spark-line server-spark-'+(index+1));svg.appendChild(line);
                if(series.length===1){const area=document.createElementNS(SVG,'polygon');area.setAttribute('points',run[0][0]+','+H+' '+run.map(p=>p.join(',')).join(' ')+' '+run[run.length-1][0]+','+H);area.setAttribute('class','server-spark-area');svg.insertBefore(area,svg.firstChild);}
            }run=[];};
            usable.forEach((point,i)=>{const v=num(point[s.key]);if(v===null)flush();else run.push([x(i).toFixed(1),y(v).toFixed(1)]);});flush();
        });
        const cross=document.createElementNS(SVG,'line');cross.setAttribute('class','server-spark-cross');cross.setAttribute('y1','0');cross.setAttribute('y2',String(H));cross.style.display='none';svg.appendChild(cross);
        svg.addEventListener('mousemove',event=>{
            const box=svg.getBoundingClientRect();if(!box.width)return;const i=Math.max(0,Math.min(usable.length-1,Math.round((event.clientX-box.left)/box.width*(usable.length-1))));
            cross.setAttribute('x1',x(i).toFixed(1));cross.setAttribute('x2',x(i).toFixed(1));cross.style.display='';
            readout.textContent=when(usable[i].t)+' · '+series.map(s=>(series.length>1?s.label+' ':'')+format(num(usable[i][s.key]))).join('  ');
        });
        svg.addEventListener('mouseleave',()=>{cross.style.display='none';readout.textContent=value;});
        card.appendChild(svg);
        if(series.length>1){const legend=el('div','server-tile-legend');series.forEach((s,i)=>{const item=el('span');item.append(el('span','server-swatch server-spark-'+(i+1)),document.createTextNode(s.label));legend.appendChild(item);});card.appendChild(legend);}
        return card;
    }
    function system(data,points,historyError){
        const box=el('section','server-system'),title=el('h4','server-system-title',String(data.name??'System')+' ');
        title.appendChild(el('span','server-system-state',String(data.status??'unknown')));box.appendChild(title);
        const host=data.host||{},threads=num(host.threads),cores=num(host.cores);
        const facts=[host.hostname,host.os,host.kernel&&('kernel '+host.kernel),host.cpu_model&&(host.cpu_model+(cores!==null?' ('+cores+' cores'+(threads!==null&&threads!==cores?', '+threads+' threads':'')+')':'')),uptime(data.uptime_seconds)&&('up '+uptime(data.uptime_seconds)),data.agent_version&&('agent '+data.agent_version)].filter(Boolean).map(String);
        box.appendChild(el('p','server-system-host',facts.join(' · ')));
        const memory=data.memory||{},disk=data.disk||{},net=data.network_bytes_per_sec||{},load=Array.isArray(data.load_avg)?data.load_avg.map(num):[];
        const peak=key=>list=>Math.max(...list.map(p=>num(p[key])).filter(v=>v!==null));
        const tiles=el('div','server-tiles');
        tiles.append(
            tile('CPU',pct(data.cpu_percent),null,points,[{key:'cpu'}],list=>Math.max(10,peak('cpu')(list)*1.2),pct),
            tile('Memory',pct(memory.percent),gb(memory.used_gb)+' / '+gb(memory.total_gb)+' GB',points,[{key:'mem'}],()=>100,pct),
            tile('Disk',pct(disk.percent),gb(disk.used_gb)+' / '+gb(disk.total_gb)+' GB',points,[{key:'disk'}],()=>100,pct),
            tile('Load average',load.length?load.map(v=>v===null?'—':v.toFixed(2)).join('  '):'—','1 / 5 / 15 min',points,[{key:'load1'}],list=>Math.max(1,peak('load1')(list)*1.2),v=>num(v)===null?'—':num(v).toFixed(2)),
            tile('Network','↑ '+rate(net.sent)+'  ↓ '+rate(net.recv),null,points,[{key:'sent',label:'↑ sent'},{key:'recv',label:'↓ received'}],list=>Math.max(1024,peak('sent')(list),peak('recv')(list))*1.1,rate)
        );
        box.appendChild(tiles);
        if(historyError)box.appendChild(el('p','server-status-note','Charts unavailable: '+historyError));
        const containers=Array.isArray(data.containers)?data.containers:[];
        box.appendChild(el('h4','server-system-title','Containers ('+containers.length+')'));
        const table=el('table','server-containers'),headRow=el('tr');
        for(const label of ['Container','Status','CPU','Memory'])headRow.appendChild(el('th',label==='CPU'||label==='Memory'?'num':'',label));
        table.appendChild(el('thead')).appendChild(headRow);const body=el('tbody');
        for(const c of containers){
            const row=el('tr'),name=el('td','',String(c?.name??''));name.title=String(c?.image??'');
            const health=num(c?.health);row.append(name,el('td','',String(c?.status??'')+(health?' (health code '+health+')':'')),el('td','num',pct(c?.cpu_percent)),el('td','num',num(c?.memory_mb)===null?'—':num(c.memory_mb).toFixed(0)+' MB'));body.appendChild(row);
        }
        table.appendChild(body);box.appendChild(table);return box;
    }
    function toolbar(panel,range,actions,generated){
        const bar=el('div','server-toolbar');
        for(const option of ['1h','24h']){const b=el('button','btn-small',option);b.setAttribute('aria-pressed',String(option===range));b.title='Show the last '+option;b.onclick=()=>actions.refresh(option);bar.appendChild(b);}
        const refresh=el('button','btn-small','Refresh');refresh.onclick=()=>actions.refresh(range);bar.appendChild(refresh);
        if(generated)bar.appendChild(el('span','server-status-note','Updated '+generated));
        panel.appendChild(bar);
    }
    return {
        message(panel,text,{error=false,retry,settings}={}){
            panel.textContent='';panel.appendChild(el('h3','','Server'));panel.appendChild(el('p',error?'error-message':'feed-status-message',text));
            if(settings){const b=el('button','btn-small','Open Server Status settings');b.onclick=settings;panel.appendChild(b);}
            if(retry){const b=el('button','btn-small','Retry');b.onclick=retry;panel.appendChild(b);}
        },
        render(panel,result,range,actions){
            panel.textContent='';panel.appendChild(el('h3','','Server'));
            const summary=result.summary,generated=num(summary.generated);
            toolbar(panel,range,actions,generated===null?'':new Date(generated*1000).toLocaleTimeString());
            if(typeof summary.warning==='string')panel.appendChild(el('p','feed-status-message',summary.warning));
            for(const data of summary.systems){
                const match=(result.history||[]).find(h=>h.name===String(data?.name??''));
                panel.appendChild(system(data||{},match?match.points:[],result.historyError));
            }
        }
    };
})();
