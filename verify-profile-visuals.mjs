import fs from 'node:fs';import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(p,'utf8');const data=JSON.parse(read('data/profile-visual-progress.json'));const all=JSON.parse(read('dist/data/profiles.json'));const assets=JSON.parse(read('data/profile-visual-assets.json')).images;
const escapeHref=value=>value.replaceAll('&','&amp;').replaceAll("'",'&#39;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
assert(data.summary.selectedProfiles>=33);assert.equal(data.summary.newProfileTreatments,data.summary.selectedProfiles-1);assert(data.summary.newTreatmentsWithPhotographs>=10);assert.equal(data.summary.newTreatmentsWithPhotographs+data.summary.decorativeTreatmentsAwaitingPhotographs,data.summary.newProfileTreatments);
const treatments = new Map(data.treatments.map(treatment => [treatment.slug, treatment]));
for (const profile of all) {
  const treatment = treatments.get(profile.slug);
  const html = read(`dist/nations/${profile.slug}/index.html`);
  assert.equal(html.includes('class="custom-profile-page"'), Boolean(treatment), profile.slug);
  if (!treatment) continue;

  assert(html.includes('profile-image-credits'), profile.slug);
  const placed = new Set(profile.sections.flatMap(section => section.imageIds || []));
  const inlineFigures = [...html.matchAll(/<figure class="profile-reading-image" data-profile-image="([^"]+)">([\s\S]*?)<\/figure>/g)];
  assert.deepEqual(inlineFigures.map(match => match[1]), [...placed], profile.slug + ' reading figures in section order');
  if (!treatment.images.length || treatment.images.some(image => !placed.has(image.id))) {
    assert(html.includes('profile-visual-banner'), profile.slug);
  }
  for (const image of treatment.images) {
    assert(fs.existsSync('dist/' + image.asset));
    assert(html.includes(escapeHref(image.sourceUrl)), profile.slug + ' image source link');
    assert(image.rightsLabel && image.rightsUrl && image.credit && image.scope);
  }
  for (const [index, section] of profile.sections.entries()) {
    if (!section.imageIds?.length) continue;
    const start = html.indexOf(`id="section-${index + 1}"`);
    assert(start !== -1, profile.slug + ' section containing a figure');
    const markup = html.slice(start, html.indexOf('</section>', start));
    for (const id of section.imageIds) {
      const figure = inlineFigures.find(match => match[1] === id);
      const image = treatment.images.find(item => item.id === id);
      const src = 'src="../../' + escapeHref(image.asset) + '"';
      assert(markup.includes(figure[0]), id + ' appears inside its assigned reading section');
      assert.equal(html.split(src).length - 1, 1, id + ' appears once as a profile photo');
      for (const value of [src, escapeHref(image.alt), escapeHref(image.sourceUrl), escapeHref(image.rightsUrl), escapeHref(image.scope)]) {
        assert(figure[2].includes(value), id + ' has local media, description and attribution');
      }
    }
  }
}
assert(assets.length>=10);const deferred=JSON.parse(read('data/profile-visual-assets.json')).deferred||[];assert(!assets.some(a=>deferred.some(d=>d.sourceUrl===a.sourceUrl)));const apache=read('dist/nations/apache/index.html');
assert(apache.includes('id="apache-image-credits"') && !apache.includes('apache-basket-hero'));
assert.equal((apache.match(/class="profile-reading-images object-gallery"[^]*?<\/div>/)?.[0].match(/<figure /g)||[]).length,3);

const updatedPhotoOption = process.argv.indexOf('--updated-photos');
if (updatedPhotoOption !== -1) {
  const slugs = process.argv.slice(updatedPhotoOption + 1);
  assert(slugs.length > 0, 'Supply at least one updated profile slug');
  const designs = JSON.parse(read('data/directory-card-designs.json')).designs;
  for (const slug of new Set(slugs)) {
    const profile = all.find(row => row.slug === slug);
    assert(profile, 'Unknown profile: ' + slug);
    const design = designs.find(row => row.slug === slug);
    assert(design?.kind === 'photograph' && design.source && design.rightsUrl && design.credit, slug + ' needs a credited card photograph');
    assert(fs.existsSync('dist/' + design.image), slug + ' needs a published card image');
    const guide = read('dist/nations/' + slug + '/index.html');
    if (profile.originalId === 16) {
      assert(guide.includes('object-gallery') && guide.includes('id="apache-image-credits"'), slug + ' needs its credited photo gallery');
    } else {
      const treatment = treatments.get(slug);
      assert(treatment?.images?.length && /profile-visual-photographs|profile-reading-image/.test(guide), slug + ' needs a guide photograph');
      assert(treatment.images.some(image => {
        return guide.includes(image.asset) && guide.includes(escapeHref(image.sourceUrl)) &&
          guide.includes(escapeHref(image.rightsUrl)) && image.alt && image.credit && image.scope;
      }), slug + ' needs a published, described and attributed photograph');
    }
  }
}

console.log(JSON.stringify({...data.summary,profileRoutesAndCredits:'passed',apacheGallery:'preserved in standard layout',deferredImages:'not published'}));
