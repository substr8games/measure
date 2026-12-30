/* node --test scripts/test-front-page-selection.cjs */
const test = require('node:test');
const assert = require('node:assert/strict');
const {plan, select, editionDate} = require('../resources/front-page.js');
const article = (id, title, date='2026-12-20', section='humanities') => ({
  id, title, type:'article', section, published:date, content:'articles/'+id+'.json'
});
const fixed = plan.fixed.map((slot,i) => article('fixed-'+i,slot.titles[0],'2026-10-01',i===1?'curiosities':'humanities'));
const more = [article('newer','Newer','2026-12-29'),article('new','New','2026-12-28'),article('old','Old','2026-01-01')];
const ids = result => [result.featured.id,...result.articles.map(a=>a.id)];
const pool = [...more,...fixed.filter(a=>a.section!=='curiosities')];
test('fixed TOP and positions 1–3 override publication chronology and explicit selection crosses sections',() => {
  assert.deepEqual(ids(select([...more,...fixed],pool)),['fixed-0','fixed-1','fixed-2','fixed-3','newer','new']);
});
test('missing fixed publication or ambiguous title does not activate selection',() => {
  assert.equal(select([...more,...fixed.slice(1)],pool),null);
  assert.equal(select([...more,...fixed,article('duplicate',fixed[0].title)],pool),null);
});
test('exact canonical IDs take precedence and punctuation/case differences do not prevent bootstrap',() => {
  const renamed = fixed.map((a,i)=>i===0?{...a,title:'Different title'}:a);
  const config={...plan,fixed:plan.fixed.map((slot,i)=>i===0?{...slot,id:'fixed-0'}:slot)};
  assert.equal(select([...more,...renamed],pool,config).featured.id,'fixed-0');
  const curly = fixed.map((a,i)=>i===0?{...a,title:a.title.replace(/"/g, '”').toUpperCase()}:a);
  assert.equal(select([...more,...curly],pool).featured.id,'fixed-0');
});
test('draft, private, malformed, Oracle, and non-article records cannot activate fixed positions',()=>{
  for(const changes of [{status:'draft'},{visibility:'private'},{source:'oracle-wire'},{content:'broken'},{type:'media'}]){
    assert.equal(select([...more,...fixed.slice(1),{...fixed[0],...changes}],pool),null);
  }
});
test('confirmed variable choices preserve order and exclude duplicates; pending slot uses published fallback',()=>{
  assert.deepEqual(ids(select([...more,...fixed],pool,{...plan,variable:['old','newer']})),['fixed-0','fixed-1','fixed-2','fixed-3','old','newer']);
  assert.deepEqual(ids(select([...more,...fixed],pool,{...plan,variable:[null,'newer']})),['fixed-0','fixed-1','fixed-2','fixed-3','new','newer']);
  assert.equal(select([...more,...fixed],pool,{...plan,variable:['fixed-0',null]}),null);
  assert.equal(select([...more,...fixed],pool,{...plan,variable:['missing',null]}),null);
  assert.equal(select([...more,...fixed],pool,{...plan,variable:['old','old']}),null);
  assert.equal(select([...fixed,more[0]],[more[0]]),null);
});
test('random experiment is opt-in, excludes fixed and duplicate identities',()=>{
  const result=select([...more,...fixed],pool,{...plan,openSlotMode:'random'},()=>0);
  assert.equal(result.articles.length,5);
  assert.equal(new Set(ids(result)).size,6);
  assert.notDeepEqual(ids(result),ids(select([...more,...fixed],pool)));
});
test('edition date follows Los Angeles midnight without mutating article dates',()=>{
  assert.equal(editionDate(new Date('2026-12-30T07:59:59Z')),'DECEMBER 29, 2026');
  assert.equal(editionDate(new Date('2026-12-30T08:00:00Z')),'DECEMBER 30, 2026');
  const before=JSON.stringify(fixed);
  select([...more,...fixed],pool);
  assert.equal(JSON.stringify(fixed),before);
});

test('actual frontPage renderer uses the selected IDs, links, headings, edition and fallback',()=>{
  const {readFileSync}=require('node:fs');
  const vm=require('node:vm');
  const path=require('node:path');
  const html=readFileSync(path.join(__dirname,'../index.html'),'utf8');
  const start=html.indexOf('function frontPage() {');
  const end=html.indexOf('function sectionListing(id)',start);
  assert.ok(start>0 && end>start);
  const page=html.slice(start,end);
  const bindings={
    window:{MeasureFrontPage:{select,editionDate:()=>editionDate(new Date('2026-12-30T07:59:59Z'))}},
    allArticles:()=>[...more,...fixed],
    articleSections:a=>[a.section],isSpecial:()=>false,
    content:{publication:{hero:{articleId:'newer',label:'RESEARCH'}}},
    edition:date=>'<div class="edition-marker">'+date+'</div>',
    seriesPreview:()=>'',sectionTitle:t=>'<h2>'+t+'</h2>',
    safeResource:()=>'',escapeHTML:s=>String(s||''),
    cardAttributes:a=>' data-card-article="'+a.id+'"',
    classificationFor:()=>'',depthDot:()=>'',arrow:'→',
    articleUrl:a=>'#/article/'+a.id,
    row:a=>'<a class="article-row" data-card-article="'+a.id+'" href="#/article/'+a.id+'">'+a.title+'</a>'
  };
  const render=()=>vm.runInNewContext(page+'\nfrontPage()',bindings);
  let markup=render();
  assert.match(markup, /DECEMBER 29, 2026/);
  assert.match(markup, /Selected articles/);
  assert.deepEqual([...markup.matchAll(/data-card-article="([^"]+)"/g)].map(m=>m[1]),['fixed-0','fixed-1','fixed-2','fixed-3','newer','new']);
  for(const id of ['fixed-0','fixed-1','fixed-2','fixed-3','newer','new'])assert.ok(markup.includes('#/article/'+id));
  assert.doesNotMatch(markup,/Readers. Choice/i);
  bindings.allArticles=()=>more;
  markup=render();
  assert.match(markup,/Latest articles/);
  assert.match(markup,/data-card-article="newer"/);
  assert.doesNotMatch(markup,/fixed-/);
});
