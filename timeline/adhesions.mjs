// Read the event at each signature date and the written instrument together.
// "adhesion" is the stable agreement ID. Later signatures on one text share it.
// The tour signatures on the original Treaty 5, 6, 9 and 11 texts stay with
// those records. The 1899 Treaty 8 report expressly calls each later meeting
// an adhesion. Abstracts describe what officials put in writing. No geographic
// polygons, modern affiliations or universal agreement follow from a signature.

export const events = []
export const sources = {}

const crown = 'Crown-Indigenous Relations and Northern Affairs Canada'
const texts = {
  1: ['https://rcaanc-cirnac.gc.ca/eng/1100100028664/1581294165927', 'Treaties No. 1 and No. 2', 'Ottawa, 1957, 92099-1'],
  3: ['https://rcaanc-cirnac.gc.ca/eng/1100100028675/1581294028469', 'Treaty No. 3', 'Ottawa, 1966, Ci 72-0366'],
  4: ['https://rcaanc-cirnac.gc.ca/eng/1100100028689/1581293019940', 'Treaty No. 4', 'Ottawa, 1966, Ci 72-0466'],
  5: ['https://rcaanc-cirnac.gc.ca/eng/1100100028699/1581292696320', 'Treaty No. 5', 'Ottawa, 1969, R33-0557'],
  6: ['https://rcaanc-cirnac.gc.ca/eng/1100100028710/1581292569426', 'Treaty No. 6', 'Ottawa, 1964, R33-0664'],
  7: ['https://rcaanc-cirnac.gc.ca/eng/1100100028793/1581292336658', 'Treaty and Supplementary Treaty No. 7', 'Ottawa, 1966, Ci 72-0766'],
  8: ['https://rcaanc-cirnac.gc.ca/eng/1100100028813/1581293624572', 'Treaty No. 8', 'Ottawa, 1966, Ci 72-0866'],
  9: ['https://rcaanc-cirnac.gc.ca/eng/1100100028863/1581293189896', 'The James Bay Treaty, No. 9', 'Ottawa, 1964, Ci 72-0964'],
  10: ['https://rcaanc-cirnac.gc.ca/eng/1100100028874/1581292941464', 'Treaty No. 10 and Reports of Commissioners', 'Ottawa, 1966, Ci 72-1066'],
  11: ['https://rcaanc-cirnac.gc.ca/eng/1100100028916/1581294101357', 'Treaty No. 11 and Adhesion', 'Ottawa, 1957, reprint of 1926 edition']
}

function source(key, publisher, title, url, detail) {
  const id = 'adh-source-' + key
  sources[id] = { publisher, title, url, detail }
  return id
}

const grandCouncil = source('gct3', 'Grand Council Treaty #3', 'Our Treaty',
  'https://gct3.ca/our-nation/our-treaty/', 'Treaty 3 text and the subscription of October 13, 1873.')
const t3 = source('daugherty', 'Wayne E. Daugherty', 'Treaty Research Report — Treaty Three (1873)',
  'https://rcaanc-cirnac.gc.ca/eng/1100100028671/1564413174418', 'Indian and Northern Affairs Canada, 1986. Negotiations, notes 155–57, and Métis adhesion, notes 223–27.')
const rainNation = source('mno', 'Métis Nation of Ontario', '150th anniversary of the signing of the adhesion to Treaty 3',
  'https://www.metisnation.org/news/metis-nation-of-ontario-marks-150th-anniversary-of-signing-the-adhesion-to-treaty-3/', 'September 16, 2025. The Northwestern Ontario Métis community and the 1875 promises.')
const rainCouncil = source('gct3-position', 'Grand Council Treaty #3', 'Grand Council Treaty #3 Rejects Métis Claim as Treaty Participant',
  'https://gct3.ca/grand-council-treaty-3-rejects-metis-claim-as-treaty-participant-opposes-proposed-mno-self-government-legislation-2/', 'June 19, 2023. Chief Perrault on kinship, citizenship and the meaning of the 1875 agreement.')
const t5 = source('coates-morrison', 'Kenneth S. Coates and William R. Morrison', 'Treaty Research Report — Treaty Five (1875)',
  'https://www.rcaanc-cirnac.gc.ca/eng/1100100028695/1564413402108', 'Indian and Northern Affairs Canada. See the discussion of Dog Head leadership, note 22, and “Northern Adhesions to Treaty Five.”')
const t6 = source('taylor', 'John Leonard Taylor', 'Treaty Research Report — Treaty Six (1876)',
  'https://rcaanc-cirnac.gc.ca/eng/1100100028706/1564413507531', 'Indian and Northern Affairs Canada, 1985. The Fort Pitt council and Big Bear’s objections, notes 57–59 and following discussion.')
const sixFrench = source('six-fr', crown, 'Textes des traités — Traité no 6',
  'https://rcaanc-cirnac.gc.ca/fra/1100100028710/1581292569426', 'Ottawa, 1981, R33-6/1981F. French transcription of the dated signature sheets embedded as images in the English edition.')
const sunchild = source('sunchild', 'Sunchild First Nation', 'History',
  'https://www.sunchildfirstnation.com/about/history/', 'First Nation account of Chief Louis Sunchild and May 25, 1944.')
const ochiese = source('ochiese', 'O’Chiese First Nation', 'Treaty 6',
  'https://www.ochiese.ca/treaty6', '“Adhesion to Treaty 6 (1950).” The Nation identifies May 12 and discusses what could be expressed in its language.')
const t8 = source('madill', 'Dennis F. K. Madill', 'Treaty Research Report — Treaty Eight (1899)',
  'https://rcaanc-cirnac.gc.ca/eng/1100100028809/1564415096517', 'Indian and Northern Affairs Canada, 1986. “Terms and Conditions,” notes 79–81, including Peace River Landing and the two negotiating parties.')
const horse = source('horse-lake', 'British Columbia Environmental Assessment Office', 'Horse Lake First Nation',
  'https://projects.eao.gov.bc.ca/demi-search/documents/58923181b637cc02bea16434/download?inline=1#page=1', 'Appendix A.12, section I, p. 1. Horse Lake and the July 6, 1899, Dunvegan adhesion.')
const doig = source('doig', 'Doig River First Nation', 'Treaty 8',
  'https://doigriverfn.com/about/history/treaty/', 'Fort St. John Beaver Band in 1900, the later division into two First Nations and the oral promises to the Dane-zaa.')
const nan = source('nan', 'Nishnawbe Aski Nation', 'About Treaty No. 9',
  'https://www.nan.ca/treaties/about-treaty-no-9/', 'The 1905–06 negotiations, Crown representation, oral promises and the nation-to-nation relationship.')
const t10 = source('coates', 'Kenneth S. Coates', 'Treaty Research Report — Treaty No. 10 (1906)',
  'https://rcaanc-cirnac.gc.ca/eng/1100100028870/1564415348586', 'Indian and Northern Affairs Canada, 1986. “Negotiating the Treaty,” including Barren Lands and Lac la Hache in August 1907.')
const liard = source('liard', 'Acho Dene Koe First Nation and Housing Northwest Territories', 'Memorandum of Agreement on Housing',
  'https://www.nwthc.gov.nt.ca/sites/nwthc/files/resources/2026-01-21_moa_between_adkfn_and_hnwt_-_adkfn_signature.pdf#page=2', 'January 2026, PDF p. 2. The First Nation identifies Fort Liard as its home.')

const signatureSheets = {
  '7': 'https://rcaanc-cirnac.gc.ca/DAM/DAM-CIRNAC-RCAANC/DAM-TAG/STAGING/images-images/7_1100100028717_eng.gif',
  '8': 'https://rcaanc-cirnac.gc.ca/DAM/DAM-CIRNAC-RCAANC/DAM-TAG/STAGING/images-images/8_1100100028720_eng.gif',
  '10b': 'https://rcaanc-cirnac.gc.ca/DAM/DAM-CIRNAC-RCAANC/DAM-TAG/STAGING/images-images/10b_1100100028729_eng.gif',
  '11': 'https://rcaanc-cirnac.gc.ca/DAM/DAM-CIRNAC-RCAANC/DAM-TAG/STAGING/images-images/11_1100100028732_eng.gif',
  '12a': 'https://rcaanc-cirnac.gc.ca/DAM/DAM-CIRNAC-RCAANC/DAM-TAG/STAGING/images-images/12a_1100100028735_eng.gif',
  '12b': 'https://rcaanc-cirnac.gc.ca/DAM/DAM-CIRNAC-RCAANC/DAM-TAG/STAGING/images-images/12b_1100100028738_eng.gif',
  '13': 'https://rcaanc-cirnac.gc.ca/DAM/DAM-CIRNAC-RCAANC/DAM-TAG/STAGING/images-images/13_1100100028741_eng.gif',
  '14a': 'https://rcaanc-cirnac.gc.ca/DAM/DAM-CIRNAC-RCAANC/DAM-TAG/STAGING/images-images/14a_1100100028744_eng.gif',
  '14b': 'https://rcaanc-cirnac.gc.ca/DAM/DAM-CIRNAC-RCAANC/DAM-TAG/STAGING/images-images/14b_1100100028747_eng.gif',
  '15': 'https://rcaanc-cirnac.gc.ca/DAM/DAM-CIRNAC-RCAANC/DAM-TAG/STAGING/images-images/15_1100100028750_eng.gif',
  '16': 'https://rcaanc-cirnac.gc.ca/DAM/DAM-CIRNAC-RCAANC/DAM-TAG/STAGING/images-images/16_1100100028753_eng.gif',
  '18': 'https://rcaanc-cirnac.gc.ca/DAM/DAM-CIRNAC-RCAANC/DAM-TAG/STAGING/images-images/18_1100100028756_eng.gif',
  '21': 'https://rcaanc-cirnac.gc.ca/DAM/DAM-CIRNAC-RCAANC/DAM-TAG/STAGING/images-images/21_1100100028759_eng.gif',
  '22': 'https://rcaanc-cirnac.gc.ca/DAM/DAM-CIRNAC-RCAANC/DAM-TAG/STAGING/images-images/22_1100100028762_eng.gif',
  '26': 'https://rcaanc-cirnac.gc.ca/DAM/DAM-CIRNAC-RCAANC/DAM-TAG/STAGING/images-images/26_1100100028768_eng.gif',
  '30': 'https://rcaanc-cirnac.gc.ca/DAM/DAM-CIRNAC-RCAANC/DAM-TAG/STAGING/images-images/30_1100100028774_eng.gif',
  '32': 'https://rcaanc-cirnac.gc.ca/DAM/DAM-CIRNAC-RCAANC/DAM-TAG/STAGING/images-images/32_1100100028780_eng.gif',
}

function add(number, key, date, title, description, reason, note, options = {}) {
  const id = 'adh-' + number + '-' + key
  const parent = 'numbered-treaty-' + number
  const { type = 'Adhesion', group = key, nations = [], actors = [], extra = [], anchor = '', sheet, also = {} } = options
  const [url, document, edition] = texts[number]
  const refs = [source(number + '-' + key, crown, document, url + anchor, edition + '. ' + note)]
  if (sheet) {
    refs.push(source('sheet-' + sheet, crown, 'Treaty No. 6, signature sheet ' + sheet, signatureSheets[sheet],
      'R33-0664. ' + note + ' Facsimile with marks and witnesses.'), sixFrench)
  }
  events.push({
    id, title, date, type, description,
    ...(group ? { adhesion: 'adh-' + number + '-' + group } : {}),
    nations, actors, places: [], sources: [...refs, ...extra],
    treaties: { [parent]: reason, ...also }
  })
}

const tour = { type: 'Signing', group: null }
const approval = { type: 'Order in Council', group: null }
const later = { type: 'Signature' }

function opening(number, date, description, note, anchor = '', extra = []) {
  const [url, title, edition] = texts[number]
  const ref = source(number + '-original', crown, title, url + anchor, edition + '. ' + note)
  return { date, description, sources: [ref, ...extra] }
}

export const mainDates = {
  'numbered-treaty-5': opening(5, '1875-09-20',
    'Jacob Berens and other representatives signed at Berens River with Crown commissioners Alexander Morris and James McKay. The opening articles also identify a second original signing at Norway House four days later.',
    'Opening articles and Berens River signature list, September 20, 1875.'),
  'numbered-treaty-6': opening(6, '1876-08-23',
    'The first signatures came near Fort Carlton. The written agreement lists three original signing dates across two councils, with further signatures near Carlton on August 28 and near Fort Pitt on September 9.',
    'Opening clause, August 23 and 28 and September 9, 1876. Registration, February 24, 1877, book 27, folio 352.', '#chp1', [t6]),
  'numbered-treaty-9': opening(9, '1905-07-12',
    'Treaty 9 commissioners representing Canada and Ontario began taking signatures at Osnaburg. Chief Missabay raised concerns about confinement to reserves and loss of hunting and fishing. The commissioners recorded assurances about continuing livelihoods. Nishnawbe Aski Nation emphasizes both oral promises and the ongoing relationship with the Crown.',
    'July 12, 1905, Osnaburg signature block and report of November 6, 1905.', '#chp5', [nan]),
  'numbered-treaty-10': opening(10, '1906-08-28',
    'Representatives of the English River and Clear Lake bands signed with commissioner James McKenna at Île-à-la-Crosse in Saskatchewan. Magloire Maurice interpreted. McKenna’s account distinguishes the signing from later meetings to pay people who had been away.',
    'Île-à-la-Crosse signature block, August 28, 1906, and McKenna’s report, January 18, 1907.', '', [t10]),
  'numbered-treaty-11': opening(11, '1921-06-27',
    'Chief Paul Lafoin and headmen Harry Francis and Baptiste Sabourine signed at Fort Providence with Henry Conroy. Conroy reported questions about military service and freedom of movement and said he assured people they could come and go. Parties signed at other posts through August.',
    'Fort Providence signature block, June 27, 1921, and Henry Conroy’s report, October 12, 1921.')
}

// Treaties 1 and 2. These 1875 texts explicitly identify existing parties.
add(1, 'outside-promises', '1875-04-30', 'Canada addresses the promises made outside Treaties 1 and 2',
  'The Governor General in Council approved a report applying the memorandum attached to Treaty 1 to both agreements. Officials offered to raise annual payments from three to five dollars. Acceptance was to end claims based on other promises omitted from that memorandum.',
  'Implementation — The 1875 report directed officials to carry out promises listed alongside the original Treaty 1 text.',
  'Report approved April 30, 1875, recommendations 1 and 2.',
  { ...approval, also: { 'numbered-treaty-2': 'Implementation — The report expressly applied the Treaty 1 memorandum and revised payment terms to Treaty 2 as well.' } })
add(1, 'fort-alexander', '1875-08-23', 'Annuity terms at Fort Alexander',
  'William Pennefather, Joseph Kent and Henry Vane appear in the Fort Alexander subscription. The text records assent to the increased annuity and retains four councillors and other representatives for each chief in place of the printed figure of two.',
  'Implementation — Leaders already party to treaty responded to the April 1875 settlement proposal.',
  'Acceptance near Fort Alexander, August 23, 1875.', { ...tour, actors: ['William Pennefather', 'Joseph Kent', 'Henry Vane'] })
add(1, 'broken-head', '1875-08-28', 'The Broken Head River subscription',
  'Peter Henderson and other representatives added their marks at Broken Head River to the statement accepting the increased payment on the conditions set out in the report. The text identifies the signatories as representatives of existing treaty bands.',
  'Implementation — This local signature concerned the 1875 payment arrangement.',
  'Broken Head River signature block, August 28, 1875.', { ...tour, actors: ['Peter Henderson'], nations: ['brokenhead-ojibway-nation'] })
add(1, 'roseau', '1875-09-08', 'Chiefs respond to revised terms at Roseau River',
  'Three chiefs and several councillors appear on the September subscription at Roseau River. They retained the provision for four representatives alongside each chief while accepting the new payment arrangement on behalf of their bands.',
  'Implementation — This was an acceptance of modified annuity terms by existing parties.',
  'No. 124, signature block printed as “Rosseau River,” September 8, 1875.', { ...tour, nations: ['roseau-river-anishinabe-first-nation'] })

// Treaty 3
add(3, 'shebandowan', '1873-10-13', 'Shebandowan Lake adhesion to Treaty 3',
  'Two bands unable to attend the North West Angle council met Simon Dawson at Shebandowan Lake. They asked about reserves before signing. The commissioners had authorized Dawson on October 4 to negotiate with other Ojibwe bands on the terms already agreed.',
  'Treaty action — Representatives subscribed ten days after the original treaty. The date on Dawson’s authorization belongs to an earlier step.',
  'Subscription dated October 13, 1873, and authorization of October 4.', { nations: ['ojibwe'], actors: ['Simon J. Dawson'], extra: [grandCouncil, t3] })
add(3, 'shebandowan-confirmation', '1874-01-05', 'Canada confirms the Shebandowan adhesion',
  'Wayne Daugherty’s history identifies the January Order in Council as confirmation of the instrument obtained by Dawson from the two bands at Shebandowan.',
  'Treaty action — Federal confirmation followed the October 1873 subscription.',
  'October 13, 1873, subscription. The confirmation date comes from Daugherty, note 156.', { ...approval, group: 'shebandowan', nations: ['ojibwe'], extra: [t3] })
add(3, 'lac-seul', '1874-06-09', 'Lac Seul adhesion to Treaty 3',
  'Chiefs and councillors representing Lac Seul, Trout Lake and Sturgeon Lake placed their marks at Lac Seul. Their short statement refers back to the articles agreed at the North West Angle. The record credits R. J. N. Pither with explaining the treaty.',
  'Treaty action — This signature extended participation through a second subscription to the 1873 articles.',
  'Lac Seul adhesion, June 9, 1874.', { nations: ['lac-seul-first-nation'], actors: ['R. J. N. Pither'], extra: [t3] })
add(3, 'lac-seul-confirmation', '1874-07-18', 'Canada confirms the Lac Seul subscription',
  'The federal research history dates the confirming Order in Council to July 18. This followed the June meeting where the chiefs and councillors gave their marks.',
  'Treaty action — The Order in Council concerned the Lac Seul agreement.',
  'June 9, 1874, subscription. See Daugherty, note 157, for confirmation.', { ...approval, group: 'lac-seul', nations: ['lac-seul-first-nation'], extra: [t3] })
add(3, 'rainy-river', '1875-09-12', 'Rainy Lake and Rainy River adhesion to Treaty 3',
  'Nicholas Chatelaine and John Stoughton Dennis signed an agreement providing for reserves and payments, subject to government confirmation. Daugherty could not establish that confirmation. The Métis Nation of Ontario describes a collective Métis adhesion and unfulfilled promises. Grand Council Treaty #3 understands the agreement as an exercise of Anishinaabe authority to include kin in their Nation.',
  'Treaty action — The signed memorandum tied benefits to Treaty 3 and made separate provision for ammunition and net twine. The identities and standing of the parties remain contested.',
  'Rainy River and Lake memorandum, September 12, 1875, approval clause and compensation provisions.', { actors: ['Nicholas Chatelaine', 'John Stoughton Dennis'], extra: [t3, rainNation, rainCouncil] })

// Treaty 4
add(4, 'fort-ellice', '1874-09-21', 'Fort Ellice supplement to Treaty 4',
  'Saulteaux representatives who had missed the Qu’Appelle council signed at Fort Ellice six days later. Joseph Robillard explained the terms. The signature list includes Way-wa-se-ca-pow. Canada’s approval record calls this a supplementary treaty.',
  'Treaty action — The subscription extended the September 15 terms to the band represented at Fort Ellice.',
  'Fort Ellice, September 21, 1874, and the accompanying P.C. 1332 memorandum.', { nations: ['saulteaux'], actors: ['Way-wa-se-ca-pow', 'Joseph Robillard'] })
add(4, 'cheecuk', '1875-09-08', 'Chee Cuk’s Qu’Appelle adhesion to Treaty 4',
  'The September 8 instrument gives Chee Cuk’s mark and records that William McKay explained the agreement at Qu’Appelle Lakes. The document refers to communities absent from the 1874 council and incorporates its provisions on reserves and payments.',
  'Treaty action — This is the first of two separately signed Qu’Appelle subscriptions in September 1875.',
  'Qu’Appelle Lakes, September 8, 1875, witness clause and mark of Chee Cuk.', { actors: ['Chee Cuk', 'William McKay'] })
add(4, 'quappelle', '1875-09-09', 'White Bear and other leaders’ Treaty 4 adhesion',
  'The next instrument at Qu’Appelle Lakes records a different group of signers, including White Bear, Okanes and Payepot. Charles Pratt explained the terms. The text identifies the communities represented as Cree, Saulteaux and Stoney.',
  'Treaty action — The September 9 signers joined under the earlier terms through a separate document.',
  'Qu’Appelle Lakes, September 9, 1875, signatures following the attestation by Charles Pratt.', { nations: ['cree', 'saulteaux'], actors: ['White Bear', 'Okanes', 'Payepot', 'Charles Pratt'] })
add(4, 'swan-lake', '1875-09-24', 'Swan Lake adhesion to Treaty 4',
  'Cree and Saulteaux representatives joined the Qu’Appelle agreement at Swan Lake. The signature page records the marks of Ow-tah-pee-ka-kaw and Kii-shi-kouse alongside the names of commissioners W. J. Christie and M. G. Dickieson.',
  'Treaty action — The document applies the earlier provisions on payments, reserves and obligations to the represented bands.',
  'Swan Lake, September 24, 1875, attestation and signature block.', { nations: ['cree', 'saulteaux'], actors: ['Ow-tah-pee-ka-kaw', 'Kii-shi-kouse'] })
add(4, 'fort-pelly', '1876-08-24', 'Fort Pelly adhesion to Treaty 4',
  'Yellow Quill, Kenistin and Summer Fur signed for the Saulteaux band at Fort Pelly. Their written subscription explains that they had been absent from the original council. It incorporates the promises made at Qu’Appelle Lakes in 1874.',
  'Treaty action — The names on the Fort Pelly subscription identify the representatives who joined in 1876.',
  'Fort Pelly, August 24, 1876, chief and headmen’s signature block.', { nations: ['saulteaux'], actors: ['Yellow Quill', 'Kenistin', 'Summer Fur'] })
add(4, 'fort-walsh', '1877-09-25', 'Assiniboine adhesion to Treaty 4 at Fort Walsh',
  'Assiniboine representatives met Major James Walsh at Fort Walsh. Constant Provost explained the text. The agreement names the Qu’Appelle treaty and records the representatives’ undertaking on behalf of their band.',
  'Treaty action — This September 25 subscription concerned Treaty 4. On the same day a different delegation joined Treaty 6 at Blackfoot Crossing.',
  'Fort Walsh, September 25, 1877, witness clause and list of Assiniboine signers.', { nations: ['assiniboine'], actors: ['James M. Walsh', 'Constant Provost'] })

// Treaty 5
add(5, 'norway-house', '1875-09-24', 'The original Treaty 5 signing at Norway House',
  'The Norway House signature block includes Chief David Rundle and other representatives. James McKay explained the agreement here. People living at Norway House who remained outside the treaty appear again in a different instrument in 1908.',
  'Treaty action — The opening clause expressly identifies Norway House as the second place where the original treaty was made.',
  'Opening clause and Norway House signatures, September 24, 1875.', { ...tour, nations: ['norway-house-cree-nation'], actors: ['David Rundle', 'James McKay'] })
add(5, 'grand-rapids', '1875-09-27', 'Grand Rapids adhesion to Treaty 5',
  'Chief Peter Beardy and councillors Joseph Atkinson and Robert Anderson represented a Saulteaux band at the mouth of the Saskatchewan River. Because relocation would cost families their houses and gardens, the Crown promised $500 to help householders move or rebuild.',
  'Treaty action — Navigation and transport interests helped shape a relocation provision specific to Grand Rapids.',
  'Grand Rapids, September 27, 1875, house relocation clause and signature block.', { nations: ['saulteaux'], actors: ['Peter Beardy', 'Joseph Atkinson', 'Robert S. Anderson'] })
add(5, 'thickfoot', '1875-09-28', 'Thickfoot’s Treaty 5 memorandum at Wa-pang',
  'After meeting part of the Island Band, the commissioners asked Thickfoot to notify other residents about a gathering the following summer. He accepted the terms for himself and anyone who chose to join him. Leadership was still in dispute when several bands met in 1876.',
  'Treaty action — This limited acceptance preceded the broader Dog Head agreement. It does not establish the consent of every Island or Jack Head family.',
  'Wa-pang or Dog Head Island memorandum and acceptance, September 28, 1875.', { actors: ['Thickfoot'], extra: [t5] })
add(5, 'dog-head', '1876-07-26', 'Dog Head adhesion to Treaty 5',
  'Saulteaux representatives met at Wapang on Lake Winnipeg. After negotiations over leadership, the document lists Sa-ka-che-wayas of Blood Vein River as chief and councillors from Big Island, Dog Head and Jack Head. Reserve selection required the people’s approval.',
  'Treaty action — Several communities entered through this shared instrument, with a reserve formula of 160 acres for a family of five.',
  'Wapang or Dog Head, July 26, 1876, reserve provisions and council list.', { nations: ['saulteaux', 'bloodvein-river-first-nation'], actors: ['Sa-ka-che-wayas', 'Thickfoot'], extra: [t5] })
add(5, 'berens-rapids', '1876-08-04', 'Berens River rapids adhesion to Treaty 5',
  'Saulteaux people living by the rapids on the Berens River joined through an agreement signed at Berens River. It names Chief Jacob Berens and provides for a reserve on both banks while protecting navigation and access to the shores.',
  'Treaty action — The August subscription concerned families near the rapids. The original treaty also names Berens River as a signing place in 1875.',
  'Berens River, August 4, 1876, Sandy Narrows provision and signature list.', { nations: ['saulteaux', 'berens-river-first-nation'], actors: ['Jacob Berens'], extra: [t5] })
add(5, 'black-river', '1876-09-07', 'Black River adhesion to Treaty 5',
  'Representatives from Black River on Lake Winnipeg signed in Winnipeg. The reserve promise concerned the banks of the Black River, using the formula of 160 acres for five people, adjusted for larger or smaller families. James Bird and Joseph and John Sayer appear on the signature list.',
  'Treaty action — The place of signing and the proposed reserve were different. Another delegation signed a separate agreement at The Pas that day.',
  'Black River band, Winnipeg, September 7, 1876.', { nations: ['saulteaux', 'black-river-first-nation'], actors: ['James Bird', 'Joseph Sayer', 'John Sayer'] })
add(5, 'the-pas', '1876-09-07', 'Treaty 5 adhesion at The Pas',
  'The Pas, Cumberland and Moose Lake bands signed with Thomas Howard. Limited cultivable ground prompted provisions allowing parts of the first two bands’ reserves to be located elsewhere. The text made the selections subject to Canadian approval and later surveys.',
  'Treaty action — Three distinct groups of Saulteaux and Swampy Cree families shared the instrument, with separate reserve arrangements.',
  'The Pas, September 7, 1876, land provisions and three band signature lists.', { nations: ['saulteaux', 'cree'], actors: ['Thomas Howard', 'John Constant', 'John Cochrane'] })
const ncn = source('ncn', 'Nisichawayasihk Cree Nation', 'Our History',
  'https://www.ncncree.com/about-ncn/our-history/', 'The July 30, 1908, signing at Nelson House, oral promises and the Nation’s understanding of land and water.')
add(5, 'split-nelson', '1908-06-26', 'Split Lake and Nelson House adhesion to Treaty 5',
  'Signatures at Split Lake began a joint instrument covering an additional northern tract. The written terms ruled out retroactive benefits and promised a one-time payment of five dollars per person alongside the five-dollar annuity. Nisichawayasihk Cree Nation identifies the Split Lake people as Tataskweyak. Its account reverses the sequence of meetings given in the dated signature blocks.',
  'Treaty action — The two bands joined through a northern extension with staggered signature dates.',
  'Split Lake and Nelson House adhesion, Split Lake block, June 26, 1908.', { nations: ['tataskweyak-cree-nation'], actors: ['John Semmens'], extra: [t5, ncn] })
add(5, 'nelson-house', '1908-07-30', 'Nelson House leaders sign the joint adhesion',
  'Nisichawayasihk Cree Nation names Chief Pierre Moose, called Peter in the transcript, and councillors Murdoch Hart and James Spence. The Nation describes inadequate translation of oral promises and says its people retained ownership of their lands and waters.',
  'Treaty action — The Nelson House marks follow the June signatures at Split Lake on the same set of terms.',
  'Split Lake and Nelson House adhesion, Nelson House block, July 30, 1908.', { ...later, group: 'split-nelson', actors: ['Pierre Moose', 'Murdoch Hart', 'James Spence'], nations: ['nisichawayasihk-cree-nation'], extra: [ncn] })
add(5, 'three-posts', '1908-07-08', 'Norway House, Cross Lake and Fisher River adhesion to Treaty 5',
  'At Norway House, people who had remained outside Treaty 5 entered through a joint document covering three communities. Sandy Sanders, Peter Maham and Thomas Grieve appear by name with a further 224 people recorded as a group.',
  'Treaty action — This new subscription included residents who had not joined at the original Norway House council in 1875.',
  'Three-community adhesion, Norway House, July 8, 1908.', { actors: ['Sandy Sanders', 'Peter Maham', 'Thomas Grieve'], extra: [t5] })
add(5, 'cross-lake', '1908-07-15', 'Cross Lake representatives sign the 1908 adhesion',
  'Daniel Meswakun, David Moneas and Simon Moneas are listed with seventy others at Cross Lake. Their shared instrument allowed new reserves or additions to existing reserves to account for the people joining.',
  'Treaty action — Cross Lake is the middle of three dated subscriptions on this instrument.',
  'Three-community adhesion, Cross Lake, July 15, 1908.', { ...later, group: 'three-posts', actors: ['Daniel Meswakun', 'David Moneas', 'Simon Moneas'] })
add(5, 'fisher-river', '1908-08-24', 'Fisher River residents complete the three-community adhesion',
  'The Fisher River record lists Peter Murdo, James Kirkness and seventeen others. The agreement extended treaty benefits prospectively and included annual provision for ammunition and net twine.',
  'Treaty action — Fisher River residents joined under the terms signed in July at Norway House and Cross Lake.',
  'Three-community adhesion, Fisher River, August 24, 1908.', { ...later, group: 'three-posts', actors: ['Peter Murdo', 'James Kirkness'] })
add(5, 'oxford', '1909-07-29', 'Oxford House, God’s Lake and Island Lake adhesion to Treaty 5',
  'Chief Jeremias Chubb and councillors Robert Chubb and James Natawayo signed at Oxford House. The document describes a northern extension of Treaty 5 and promises proportional reserves. Separate signature lists identify each of the three participating bands.',
  'Treaty action — The date printed above the text belongs to the first meeting. Two more communities signed in August.',
  'Oxford House block, July 29, 1909.', { actors: ['Jeremias Chubb', 'Robert Chubb', 'James Natawayo'], extra: [t5] })
add(5, 'gods-lake', '1909-08-06', 'God’s Lake signatures on the 1909 adhesion',
  'The God’s Lake block identifies Peter Watt as chief. The text distinguishes the annual payment from a single five-dollar payment, which officials described as settling past claims.',
  'Treaty action — The same text first signed at Oxford House received the God’s Lake representatives’ marks.',
  'God’s Lake block, August 6, 1909, and payment provisions.', { ...later, group: 'oxford', actors: ['Peter Watt'], nations: ['gods-lake-first-nation'] })
add(5, 'island-lake', '1909-08-13', 'Island Lake joins the 1909 adhesion',
  'Chief George Nott and councillors Joseph Linklater and John Mason appear on the Island Lake list. The agreement permitted an increased annual allocation for ammunition and net twine in place of other supplies under specified conditions.',
  'Treaty action — Island Lake representatives completed the sequence begun at Oxford House.',
  'Island Lake block, August 13, 1909.', { ...later, group: 'oxford', actors: ['George Nott', 'Joseph Linklater', 'John Mason'] })
add(5, 'deer-churchill-york', '1910-06-09', 'Deer Lake, Fort Churchill and York Factory adhesion to Treaty 5',
  'Chief Robert Fiddler signed at Deer’s Lake East. Ontario’s 1931 order later described the Deer Lake band’s Treaty 5 reserve entitlement and relocation toward Sandy Lake. The jurisdiction changed when Ontario expanded in 1912.',
  'Treaty action — Deer Lake joined Treaty 5 in 1910. Its later appearance in the Treaty 9 reserve documentation reflects the history of its reserve selection.',
  'Deer’s Lake East, June 9, 1910.', { actors: ['Robert Fiddler'], extra: [source('deer-record', crown, 'Treaty No. 9, Ontario Order in Council', texts[9][0] + '#chp8', 'June 18, 1931. Commissioners’ account of the Deer Lake band and its June 9, 1910, Treaty 5 adhesion.')] })
add(5, 'fort-churchill', '1910-08-01', 'Fort Churchill signs the northern adhesion',
  'The Fort Churchill signatures identify French John as chief and Sam Chinashagun and Thomas Crazy as councillors. John Semmens signed for the Crown. The document distinguished the regular annuity from an additional one-time payment.',
  'Treaty action — These signatures form the second dated block of the 1910 agreement.',
  'Fort Churchill, August 1, 1910.', { ...later, group: 'deer-churchill-york', actors: ['French John', 'Sam Chinashagun', 'Thomas Crazy', 'John Semmens'] })
add(5, 'york-factory', '1910-08-10', 'York Factory signs the northern adhesion',
  'The text calls this band Fort York in the opening clause and labels the signing place York Factory. Chief Charles Wastasekoot, Councillor Robert Beardy and Sandy Beardy appear in the last block of signatures, which also records names in Indigenous characters.',
  'Treaty action — This is the third dated subscription to the joint 1910 instrument.',
  'York Factory, August 10, 1910.', { ...later, group: 'deer-churchill-york', actors: ['Charles Wastasekoot', 'Robert Beardy', 'Sandy Beardy'], nations: ['york-factory-first-nation'] })

// Treaty 6. Some dates survive only in the signature sheets. The French
// transcription is a searchable second rendering of those pages.
const six = { anchor: '#chp2' }
const sixLater = { anchor: '#chp3' }
add(6, 'carlton-second', '1876-08-28', 'A second signing near Fort Carlton',
  'The signature sheet identifies Willow chiefs and headmen. James McKay and Peter Erasmus read and explained the agreement to them before they placed their marks. The treaty itself lists this day separately from the August 23 signing.',
  'Treaty action — These signatures form part of the original Carlton and Fort Pitt articles.',
  'Near Fort Carlton, August 28, 1876.', { ...tour, anchor: '#chp1', sheet: '7', actors: ['Peter Erasmus', 'James McKay'] })
add(6, 'fort-pitt-original', '1876-09-09', 'Treaty 6 signatures near Fort Pitt',
  'The Fort Pitt list identifies Cree chiefs and a Chipewyan chief. Some buffalo-hunting communities were absent. Big Bear arrived after the agreement had been made and explained that his people were away. He signed a separate adhesion years later.',
  'Treaty action — This is the third date named in the opening articles. Other bands made their own decisions later.',
  'Fort Pitt, September 9, 1876.', { ...tour, anchor: '#chp1', sheet: '8', nations: ['cree', 'chipewyan'], extra: [t6] })
add(6, 'fort-pitt', '1877-08-09', 'Fort Pitt adhesion to Treaty 6',
  'Leaders of Cree and other bands who missed the original negotiations subscribed at Fort Pitt. The statement incorporates the earlier agreement by reference. The signature page credits Peter Erasmus with reading and explaining the terms.',
  'Treaty action — This return to Fort Pitt produced a new subscription almost a year after the original council.',
  'Fort Pitt, August 9, 1877.', { ...six, sheet: '10b', nations: ['cree'], actors: ['Peter Erasmus'] })
add(6, 'edmonton', '1877-08-21', 'Edmonton adhesion to Treaty 6',
  'A second group signed the 1877 terms in Edmonton. The full date and the names of the chiefs and headmen appear on a separate sheet. Peter Erasmus explained the agreement there as he had earlier at Fort Pitt.',
  'Treaty action — The Edmonton representatives joined at their own meeting under the same written terms.',
  'Edmonton, August 21, 1877.', { ...six, sheet: '11', actors: ['Peter Erasmus'] })
add(6, 'blackfoot-crossing', '1877-09-25', 'Cree adhesion to Treaty 6 at Blackfoot Crossing',
  'Chief Kis-ka-quin, identified in English as Bob-Tail, and two councillors signed with David Laird at Blackfoot Crossing on the Bow River. Their agreement expressly refers to the Carlton and Fort Pitt negotiations.',
  'Treaty action — The location also hosted Treaty 7 that September. This Cree band subscribed to Treaty 6.',
  'Blackfoot Crossing, September 25, 1877. Recorded January 26, 1878, book 27, folio 519.', { ...six, sheet: '12a', nations: ['cree'], actors: ['Bob-Tail', 'David Laird'] })
add(6, 'cree-memorandum', '1878-08-19', 'Cree chiefs’ conditional memorandum on Treaty 6',
  'Cree chiefs and headmen expressly conditioned their undertaking on the Crown securing the payments, reserves and promises of the Fort Pitt treaty. The superintendent agreed to fulfill those obligations. The attestation supplies a date but gives no signing place.',
  'Treaty action — Reciprocal undertakings appear together in this memorandum. The earlier Fort Pitt meeting is the agreement it cites.',
  'Cree memorandum of August 19, 1878.', { ...six, sheet: '12b', nations: ['cree'], actors: ['David Laird'] })
add(6, 'battleford', '1878-08-29', 'Plains Stoney adhesion to Treaty 6 at Battleford',
  'At Battleford, a Plains Stoney chief and headmen signed after Peter Ballendine explained the terms. The Crown’s written language described a broad surrender. David Laird in turn undertook to fulfill the payments and provisions promised to a chief and band.',
  'Treaty action — These signers identified their own band and expressly adopted the earlier Carlton and Fort Pitt agreement.',
  'Battleford, August 29, 1878.', { ...six, sheet: '13', actors: ['Peter Ballendine', 'David Laird'] })
add(6, 'carlton', '1878-09-03', 'Wood Cree adhesion to Treaty 6 at Carlton',
  'Wood Cree representatives signed at Carlton with David Laird. The document paired Crown language about title with the guarantee of treaty payments and provisions. The signature list identifies a chief and councillors and credits Peter Ballendine with the explanation.',
  'Treaty action — This Carlton subscription occurred two years after the original meetings there.',
  'Carlton, September 3, 1878.', { ...six, sheet: '14a', nations: ['cree'], actors: ['David Laird', 'Peter Ballendine'] })
add(6, 'michel', '1878-09-18', 'Michel Calistrois and headmen join Treaty 6',
  'Michel Calistrois and two other representatives placed their marks beneath a short statement accepting the articles negotiated in 1876. It records that they had been absent from those conferences. Peter Erasmus read and explained the terms.',
  'Treaty action — This brief subscription incorporates the agreement without reproducing its land description. The signature sheet supplies the date.',
  'Subscription following Carlton, September 18, 1878.', { ...six, sheet: '14b', actors: ['Michel Calistrois', 'Peter Erasmus'] })
add(6, 'little-pine-lucky-man', '1879-07-02', 'Little Pine and Lucky Man’s Treaty 6 adhesion',
  'At Fort Walsh, Edgar Dewdney recognized Little Pine as a headman. A group of twenty lodges selected Pap-a-way, known as Lucky Man, to represent them. Both signed. The document distinguishes the people represented by each leader.',
  'Treaty action — These Cree groups joined through a joint agreement after the original councils.',
  'Fort Walsh, July 2, 1879.', { ...six, sheet: '15', nations: ['cree', 'little-pine-first-nation', 'lucky-man-first-nation'], actors: ['Little Pine', 'Lucky Man', 'Edgar Dewdney'] })
add(6, 'big-bear', '1882-12-08', 'Big Bear’s Treaty 6 adhesion at Fort Walsh',
  'Big Bear had sought better terms and expressed concern about threats to freedom and the buffalo. John Leonard Taylor describes how interpretation at Fort Pitt in 1876 obscured his meaning. Six years later Big Bear signed at Fort Walsh for a band described in the document as thirty lodges.',
  'Treaty action — Allan Macdonald served as an agent for Treaty 4, but the document Big Bear signed with him explicitly concerns Treaty 6.',
  'Fort Walsh, December 8, 1882.', { ...six, sheet: '16', nations: ['cree'], actors: ['Big Bear', 'Allan Macdonald'], extra: [t6] })
add(6, 'montreal-lake', '1889-02-11', 'Montreal Lake adhesion to Treaty 6',
  'James Roberts and William Charles signed with their respective councillors at Montreal Lake. This Wood Cree instrument describes an additional northern tract estimated at 11,066 square miles. It also scales support for ammunition, net twine and provisions for cultivation to the number of people joining.',
  'Treaty action — This document adds a territorial description north of the earlier limit. A signature at a lake alone would not establish that change.',
  'Montreal Lake, February 11, 1889.', { ...six, sheet: '18', nations: ['cree', 'montreal-lake-cree-nation'], actors: ['James Roberts', 'William Charles'] })
add(6, 'sunchild', '1944-05-25', 'Sunchild adhesion to Treaty 6',
  'Sunchild First Nation identifies Chief Louis Sunchild as its leader at the signing. The record distinguishes the Cree families living by the Baptiste River from the location where their representatives signed, Rocky Mountain House in Alberta.',
  'Treaty action — The 1944 record extends the older provisions to the group represented by Chief Sunchild.',
  'Rocky Mountain House, May 25, 1944.', { ...sixLater, sheet: '21', nations: ['sunchild-first-nation', 'cree'], actors: ['Louis Sunchild'], extra: [sunchild] })
add(6, 'ochiese', '1950-05', 'O’Chiese adhesion to Treaty 6',
  'O’Chiese First Nation dates the Rocky Mountain House signing to May 12. The English signature sheet also appears to read 12, while Canada’s French transcription gives May 13. The Nation explains that several English terms used to express surrender have no counterparts in its language.',
  'Treaty action — This record preserves the month shared by the accounts and the Nation’s explanation of a central issue in interpretation.',
  'Rocky Mountain House, May 1950. Compare the dated sheet, the French transcription and O’Chiese First Nation’s account.', { ...sixLater, sheet: '22', nations: ['ochiese-first-nation'], actors: ['James Daychief', 'Thomas Daychief', 'Malcolm McCrimmon'], extra: [ochiese] })
add(6, 'witchekan-lake', '1950-11-21', 'Witchekan Lake adhesion to Treaty 6',
  'The chief and headmen represented fourteen Cree families at Witchekan Lake in Saskatchewan. The group was already living on a reserve according to the signature sheet. The agreement records Crown commitments to carry out the treaty provisions and payments for them.',
  'Treaty action — The subscription records participation in Treaty 6. It does not date the creation of the reserve.',
  'Witchekan Lake, November 21, 1950.', { ...sixLater, sheet: '26', nations: ['cree', 'witchekan-lake-first-nation'], actors: ['Louis Thomas', 'James P. B. Ostrander'] })
add(6, 'cochin', '1954-08-18', 'Saulteaux adhesion to Treaty 6 at Cochin',
  'The Cochin record names members of the Saulteaux band in Saskatchewan and provides for the extension of the earlier terms. The form leaves the number of families blank. Additional members signed a further sheet at Cochin in 1956.',
  'Treaty action — The document records a new group of participants and the Crown’s corresponding undertaking.',
  'Cochin, August 18, 1954.', { ...sixLater, sheet: '30', nations: ['saulteaux', 'saulteaux-first-nation'], actors: ['Alex Kachuch', 'George Wahpansee', 'M. McCrimmon'] })
add(6, 'cochin-followup', '1956-05-15', 'Additional Saulteaux members sign at Cochin',
  'A second dated sheet identifies further members of the Saulteaux band and records that the agreement was interpreted and explained. The French transcript and the English signature page together identify this as a later signing.',
  'Treaty action — The later signatures accompany the Cochin terms printed with the 1954 list.',
  'Cochin, May 15, 1956.', { ...later, ...sixLater, group: 'cochin', sheet: '32', nations: ['saulteaux', 'saulteaux-first-nation'] })

// Treaty 7
add(7, 'three-bulls', '1877-12-04', 'Three Bulls’ supplementary agreement to Treaty 7',
  'Meanxkistomach, also named Three Bulls, signed at Fort Macleod with Crown commissioner James Macleod. The text refers to Blackfoot people absent from the September council and applies the provisions agreed at Blackfoot Crossing to the band represented here.',
  'Treaty action — The December supplement identifies the September 22 agreement it incorporates and the band joining at Fort Macleod.',
  'Supplementary treaty, Fort Macleod, December 4, 1877.', { nations: ['blackfoot'], actors: ['Three Bulls', 'James F. Macleod'] })

// Treaty 8. The commission described its decision to use a single parent
// treaty in the 1899 report. Keep both tours and federal approvals separate.
const report8 = source('eight-report', crown, 'Treaty No. 8, report of the commissioners',
  texts[8][0] + '#chp2', '1899 commission report. Plan for a single treaty, assurances to hunters and the separate journeys after Lesser Slave Lake.')
const eight = { anchor: '#chp4', extra: [report8] }
const eightLater = { anchor: '#chp6' }
add(8, 'peace-river', '1899-07-01', 'Peace River Landing adhesion to Treaty 8',
  'Cree headman Duncan Tastaoosts signed at Peace River Landing with David Laird. Historian Dennis Madill records the band’s concern about military conscription. The commissioners’ report says they had given assurances about military service, taxation and continuing to hunt and fish.',
  'Treaty action — After Lesser Slave Lake the commissioners sought local adhesions. Assurances about daily life formed part of those discussions.',
  'Peace River Landing, July 1, 1899.', { ...eight, nations: ['cree'], actors: ['Duncan Tastaoosts', 'David Laird'], extra: [report8, t8] })
add(8, 'dunvegan', '1899-07-06', 'Dane-zaa adhesion to Treaty 8 at Dunvegan',
  'Dane-zaa representatives met James Ross and James McKenna at Dunvegan. The opening and closing clauses both give July 6, as does the Horse Lake historical account. A passage in the commissioners’ narrative instead gives June 21, the date of the original signing at Lesser Slave Lake.',
  'Treaty action — The dated Dunvegan text links the band now known as Horse Lake First Nation to the June treaty.',
  'Dunvegan instrument, July 6, 1899. Compare the commissioners’ narrative.', { ...eight, nations: ['horse-lake-first-nation'], actors: ['James Hamilton Ross', 'James A. J. McKenna'], extra: [report8, horse] })
add(8, 'vermilion', '1899-07-08', 'Vermilion adhesion to Treaty 8',
  'At Vermilion, Ambrose Tete Noire and Pierrot Fournier signed as Beaver representatives. A Cree headman also signed. David Laird took these signatures on his way from Peace River Landing to Lake Athabasca.',
  'Treaty action — This local 1899 signing is distinct from the Upper Hay River adhesion at Vermilion in June 1900.',
  'Vermilion, July 8, 1899, chief and headmen’s signatures.', { ...eight, nations: ['cree'], actors: ['Ambrose Tete Noire', 'Pierrot Fournier', 'David Laird'] })
add(8, 'chipewyan', '1899-07-13', 'Fort Chipewyan adhesion to Treaty 8',
  'Cree chief Justin Martin and Chipewyan chief Alex Laviolette signed with other delegates at Fort Chipewyan. The instrument identifies communities by the Athabasca, Birch, Peace, Slave and Gull rivers and by Deep Lake. It records an agreement to participate in the earlier treaty in exchange for its undertakings.',
  'Treaty action — Fort Chipewyan was the meeting place for representatives from several areas.',
  'Fort Chipewyan, July 13, 1899.', { ...eight, nations: ['cree', 'chipewyan'], actors: ['Justin Martin', 'Alex Laviolette', 'James Hamilton Ross', 'James A. J. McKenna'] })
add(8, 'smiths-landing', '1899-07-17', 'Slave River adhesion to Treaty 8 at Smith’s Landing',
  'Chief Pierre Squirrel and two Chipewyan headmen represented the Slave River area at Smith’s Landing. Ross and McKenna were together for this meeting. They then divided the remaining travel between them to reach the communities expecting them in August.',
  'Treaty action — The local text refers specifically to the terms agreed at Lesser Slave Lake on June 21.',
  'Smith’s Landing, July 17, 1899.', { ...eight, nations: ['chipewyan'], actors: ['Pierre Squirrel', 'James Hamilton Ross', 'James A. J. McKenna'] })
add(8, 'fond-du-lac', '1899-07-25', 'Fond du Lac adhesion to Treaty 8',
  'The signature clause records two days at Fond du Lac on Lake Athabasca. David Laird met Chipewyan representatives from the lake and surrounding country. The document names a chief and headman by role without assigning each signature to a particular day.',
  'Treaty action — July 25 was the first of two dates recorded in the Fond du Lac attestation.',
  'Fond du Lac, July 25 and 27, 1899.', { ...eight, nations: ['chipewyan'], actors: ['David Laird'] })
add(8, 'fond-du-lac-second', '1899-07-27', 'The second recorded signing day at Fond du Lac',
  'Both the attestation and the commissioners’ account name July 27 alongside July 25. No separate version of the terms appears between the two dates.',
  'Treaty action — The second date completes the Fond du Lac record. The source leaves the intervening day unspecified.',
  'Fond du Lac, joint attestation of July 25 and 27, 1899.', { ...eight, ...later, group: 'fond-du-lac', nations: ['chipewyan'], actors: ['David Laird'] })
add(8, 'mcmurray', '1899-08-04', 'Fort McMurray adhesion to Treaty 8',
  'James McKenna took this adhesion from Chipewyan and Cree headmen at Fort McMurray after leaving the Slave River. The written terms incorporated the June agreement. The commission’s report also describes oral assurances about continuing hunting and fishing.',
  'Treaty action — This agreement records the Fort McMurray meeting on McKenna’s branch of the summer journey.',
  'Fort McMurray, August 4, 1899.', { ...eight, nations: ['chipewyan', 'cree'], actors: ['James A. J. McKenna'] })
add(8, 'wapiscow', '1899-08-14', 'Wapiscow Lake adhesion to Treaty 8',
  'James Ross met a chief and headmen at Wapiscow Lake. The commissioners’ narrative identifies the people there as Cree and uses the spelling Wabiscow. The signature clause uses Wapiscow. Both accounts give August 14.',
  'Treaty action — The representatives accepted participation under the undertakings made in June.',
  'Wapiscow Lake, August 14, 1899.', { ...eight, nations: ['cree'], actors: ['James Hamilton Ross'] })
add(8, 'approval-1899', '1900-02-20', 'Canada approves the 1899 Treaty 8 agreement',
  'The Privy Council record identifies the agreement made by David Laird, James McKenna and James Ross. The commissioners had taken local adhesions under that one set of terms. A later order separately addressed James Macrae’s work in 1900.',
  'Treaty action — February 20 is the date of federal approval of the 1899 agreement.',
  'Order in Council approved February 20, 1900, following the memorandum of February 8.', {
    ...approval, anchor: '#chp5', extra: [report8], also: {
      'adh-8-peace-river': 'Later federal action — The Cree delegation joined the agreement approved in February.',
      'adh-8-dunvegan': 'Later federal action — The order approved the agreement to which the Dunvegan band adhered in July.',
      'adh-8-vermilion': 'Later federal action — The July 1899 representatives subscribed to the terms reviewed here.',
      'adh-8-chipewyan': 'Later federal action — The Fort Chipewyan instrument incorporates this agreement.',
      'adh-8-smiths-landing': 'Later federal action — The order concerns the June treaty adopted at Smith’s Landing.',
      'adh-8-fond-du-lac': 'Later federal action — Both July meeting dates preceded approval of the 1899 agreement.',
      'adh-8-mcmurray': 'Later federal action — The order concerns the original terms incorporated at Fort McMurray.',
      'adh-8-wapiscow': 'Later federal action — The order covers the treaty Ross explained at Wapiscow.'
    }
  })
add(8, 'fort-st-john', '1900-05-30', 'Fort St. John adhesion to Treaty 8',
  'Families had already left to hunt when commissioners approached in 1899. James Macrae returned in 1900. The approval record describes participation by part of the Fort St. John Beaver Band. Doig River First Nation traces its ancestors to that band and emphasizes the oral promises the Dane-zaa heard.',
  'Treaty action — The 1900 signatures concerned particular Upper Peace River families. Doig River and Blueberry River became separate First Nations in 1977.',
  'Fort St. John, May 30, 1900, and Macrae’s report of December 11.', { ...eightLater, nations: ['doig-river-first-nation', 'blueberry-river-first-nations'], actors: ['James A. Macrae'], extra: [doig, report8] })
add(8, 'sturgeon-lake', '1900-06-08', 'Sturgeon Lake Cree adhesion to Treaty 8',
  'Sturgeon Lake Cree representatives traveled to Lesser Slave Lake to meet James Macrae. He reported that his instructions did not cover this meeting. He accepted responsibility for proceeding and asked the government to confirm what he had done.',
  'Treaty action — The delegation came from Sturgeon Lake. The date and signing place distinguish this agreement from the original 1899 treaty.',
  'Lesser Slave Lake, June 8, 1900, and Macrae’s report of December 11.', { ...eightLater, nations: ['cree', 'sturgeon-lake-cree-nation'], actors: ['James A. Macrae'] })
add(8, 'upper-hay', '1900-06-23', 'Upper Hay River adhesion to Treaty 8',
  'Representatives of the Upper Hay River people met Macrae at Vermilion. Macrae explained that they had traveled a considerable distance and asked to enter treaty. He took their adhesion before he could consult Ottawa about extending his instructions.',
  'Treaty action — This signature occurred in Vermilion. The approving order distinguishes the Upper Hay River group from people who signed later at Fort Resolution.',
  'Upper Hay River, signed at Vermilion, June 23, 1900. See also Macrae’s report.', { ...eightLater, actors: ['James A. Macrae'] })
add(8, 'resolution', '1900-07-25', 'Fort Resolution adhesion to Treaty 8',
  'The signature text refers to people from the southern shore of Great Slave Lake and its islands. The accompanying list distinguishes several groups, including Yellowknives and Chipewyan people and families from the lower Hay River. The printed instrument gives one date at Fort Resolution.',
  'Treaty action — The commissioners’ list of participants helps identify the groups represented at this meeting without extending the agreement to everyone around the lake.',
  'Fort Resolution, July 25, 1900, Macrae’s report and enclosure no. 4.', { ...eightLater, nations: ['chipewyan', 'yellowknives-dene-first-nation'], actors: ['James A. Macrae'] })
add(8, 'approval-1900', '1901-01-03', 'Canada approves the Treaty 8 adhesions taken in 1900',
  'The Governor General approved the report recommending confirmation of all the adhesions taken by Macrae. The list includes the Sturgeon Lake and Upper Hay River delegations, whose requests went beyond his initial instructions.',
  'Treaty action — This order specifically concerned the new adhesions taken in 1900.',
  'Order in Council approved January 3, 1901, on the report dated December 22, 1900.', {
    ...approval, anchor: '#chp7', extra: [source('macrae', crown, 'Report of Commissioner for Treaty No. 8', texts[8][0] + '#chp6', 'James A. Macrae, December 11, 1900. Account of his instructions and accompanying instruments.')],
    also: {
      'adh-8-fort-st-john': 'Treaty action — Item 2 concerns the Fort St. John representatives who participated.',
      'adh-8-sturgeon-lake': 'Treaty action — Item 1 confirms the adhesion Macrae took at Lesser Slave Lake.',
      'adh-8-upper-hay': 'Treaty action — Item 3 identifies the Upper Hay River group.',
      'adh-8-resolution': 'Treaty action — The order lists the Great Slave Lake groups associated with the Fort Resolution instrument.'
    }
  })

// Treaty 9. In 1930 P.C. 2547 identifies a single instrument with four
// execution dates. The 1905 and 1906 signatures belong to the original text.
const james1905 = source('james-1905', crown, 'James Bay Treaty, first report',
  texts[9][0] + '#chp1', 'Duncan Campbell Scott, Samuel Stewart and Daniel George MacMartin, November 6, 1905. Accounts of the first summer’s meetings.')
const james1906 = source('james-1906', crown, 'James Bay Treaty, second report',
  texts[9][0] + '#chp3', 'Commissioners’ report of October 5, 1906. Second summer of meetings, interpreter accounts and payments.')
mainDates['numbered-treaty-9'].sources.push(james1905)
const tour05 = { ...tour, anchor: '#chp5', extra: [james1905] }
const tour06 = { ...tour, anchor: '#chp5', extra: [james1906] }
const north = { ...later, group: 'north', anchor: '#chp7a' }
const pc2547 = source('pc-2547', crown, 'Treaty No. 9, P.C. 2547',
  texts[9][0] + '#chp7', 'Privy Council minute approved November 5, 1930, immediately before the adhesion text. Identifies the officers, authority and four dates.')
add(9, 'ontario-terms', '1905-07-03', 'Canada and Ontario agree on terms for the James Bay negotiations',
  'Frank Oliver and Francis Cochrane signed for Canada and Ontario. The agreement excluded potential water-power sites above a stated capacity from reserve boundaries. Ontario also stipulated that it would bear none of the cost of negotiations or reserve surveys.',
  'Background — The original Treaty 9 articles expressly refer to this arrangement between governments. The First Nations’ signatures came later.',
  'Agreement between Canada and Ontario, July 3, 1905, reserve and cost provisions.', { type: 'Intergovernmental agreement', group: null, anchor: '#chp6', actors: ['Frank Oliver', 'Francis Cochrane'] })
add(9, 'fort-hope', '1905-07-19', 'Moonias questions the commissioners at Fort Hope',
  'Before signing, Moonias asked why representatives of the King would offer benefits without asking for something in return. The commissioners’ report records the exchange. His mark also appears in the Fort Hope signature block.',
  'Negotiation and signing — The local exchange raises questions about what the commissioners explained to people joining Treaty 9.',
  'Fort Hope, July 19, 1905.', { ...tour05, actors: ['Moonias'], extra: [james1905, nan] })
add(9, 'marten-falls', '1905-07-25', 'Marten Falls representatives sign Treaty 9',
  'The commission records an explanation, signatures and payment at Marten Falls on the same day. People then elected William Whitehead as chief. The location of a reserve was a separate subject recorded in the commissioners’ schedule.',
  'Treaty action — These signatures followed Fort Hope on the first summer’s journey.',
  'Marten Falls, July 25, 1905.', { ...tour05, actors: ['William Whitehead'], nations: ['marten-falls-first-nation'] })
add(9, 'english-river', '1905-07-29', 'Commissioners count payment as entry at English River',
  'At English River the commissioners treated the people gathered there as part of the Albany band. They reported that they explained the terms and counted acceptance of money as participation. They did not request a separate signature.',
  'Implementation — This account describes how officials enrolled people outside the sequence of formal signings.',
  'First report, English River, July 29, 1905.', { type: 'Treaty enrollment', group: null, anchor: '#chp1', extra: [nan] })
add(9, 'fort-albany', '1905-08-03', 'The Fort Albany signing',
  'Arthur Wesley and William Goodwin spoke during the meeting. With some families away hunting, people postponed electing chiefs. The signature list gives August 3, while the commissioners date payments to August 4 and 5.',
  'Treaty action — The Fort Albany record distinguishes signing from the election of local representatives.',
  'Fort Albany, August 3, 1905.', { ...tour05, actors: ['Arthur Wesley', 'William Goodwin'], nations: ['fort-albany-first-nation'] })
add(9, 'moose-factory', '1905-08-09', 'Cree representatives sign at Moose Factory',
  'Several names, including Fred Mark and John Nakogee, appear in Cree syllabics according to the transcript. The commissioners reported that people chose Frederick Mark as chief. Discussion of a reserve followed on August 11.',
  'Treaty action — The signatures and subsequent reserve discussion were separate steps at Moose Factory.',
  'Moose Factory, August 9, 1905.', { ...tour05, nations: ['cree', 'moose-cree-first-nation'], actors: ['Frederick Mark', 'John Nakogee'] })
add(9, 'new-post', '1905-08-21', 'The New Post signing',
  'Esau Omakess was away during negotiations and arrived as payments were being made. The commissioners report that he endorsed what others had done and was then elected chief. Taykwa Tagamou Nation identifies New Post First Nation as its former name.',
  'Treaty action — This was the final dated signature block of the 1905 summer journey.',
  'New Post, August 21, 1905.', { ...tour05, actors: ['Esau Omakess'], nations: ['taykwa-tagamou-nation'], extra: [james1905,
    source('taykwa', 'Taykwa Tagamou Nation', 'About Us', 'https://taykwatagamou.com/about/', 'The Nation’s name and its history as New Post First Nation.')] })
add(9, 'abitibi', '1906-06-07', 'The Ontario delegation signs at Abitibi in Québec',
  'The trading post was in Québec. George Drever interpreted for delegates at the June meeting. The commissioners reported that they limited the following day’s annuity list to people whose hunting grounds lay in Ontario.',
  'Treaty action — The location of the meeting does not by itself establish participation by everyone trading at Abitibi.',
  'Abitibi, June 7, 1906. See the report on the June 8 payments.', { ...tour06, actors: ['George Drever'] })
add(9, 'matachewan', '1906-06-20', 'The Matachewan signing',
  'Michel Baptiste spoke for the people gathered at Matachewan after the commissioners invited questions. In their account, he indicated that their representatives were ready to sign. The commission also considered the community’s choice of reserve.',
  'Treaty action — This signing appears in the second summer of the James Bay agreement.',
  'Matachewan, June 20, 1906.', { ...tour06, actors: ['Michel Baptiste'], nations: ['matachewan-first-nation'] })
add(9, 'mattagami', '1906-07-07', 'Treaty 9 signatures at Mattagami',
  'Joseph Shemeket conveyed the community’s response following a discussion among those present. The signature page distinguishes his syllabic signature and those of Thomas Chicken and James Nevue from the mark beside Andrew Luke’s name.',
  'Treaty action — The Mattagami signatures belong to the July meetings of 1906.',
  'Mattagami, July 7, 1906.', { ...tour06, actors: ['Joseph Shemeket', 'Andrew Luke'], nations: ['mattagami-first-nation'] })
add(9, 'flying-post', '1906-07-16', 'The Flying Post signing',
  'A. J. McLeod interpreted the agreement and Isaac spoke for the band. People identified a preferred reserve and chose Albert Black Ice as chief. The commissioners recorded additional payments at Biscotasing on July 20.',
  'Treaty action — People signed at Flying Post. The later payments included band members living elsewhere.',
  'Flying Post, July 16, 1906.', { ...tour06, actors: ['A. J. McLeod', 'Albert Black Ice'], nations: ['flying-post-first-nation'] })
add(9, 'new-brunswick-house', '1906-07-25', 'The New Brunswick House signing',
  'Five representatives signed after J. G. Christie conveyed their response. People chose Alex Peeketay as chief. The following evening the commissioners presented him with a flag and a copy of the treaty.',
  'Treaty action — New Brunswick House was an Ontario meeting on the second Treaty 9 journey.',
  'New Brunswick House, July 25, 1906.', { ...tour06, actors: ['Alex Peeketay', 'J. G. Christie'] })
add(9, 'long-lake', '1906-08-09', 'Long Lake representatives sign Treaty 9',
  'Peter Taylor spoke about annuities and land. Participants requested recognition of a chief who also represented Robinson Treaty people. The officials agreed. Sharing leadership at Long Lake did not merge the two agreements.',
  'Treaty action — The Long Lake signatures close the 1906 list in the original articles.',
  'Long Lake, August 9, 1906.', { ...tour06, actors: ['Peter Taylor', 'Newatchkigigswabe'] })
add(9, 'ontario-1907', '1907-02-13', 'Ontario approves Treaty 9 and named reserve selections',
  'Ontario’s Lieutenant Governor approved the recommendation concerning the treaty and identified reserve selections. Canada remained responsible for surveying them and depositing plans and field notes with the province.',
  'Treaty action — The provincial order addresses the 1905 and 1906 schedules for lands then in Ontario.',
  'Ontario Order in Council of February 13, 1907.', { ...approval, anchor: '#chp7' })
add(9, 'north-commission', '1929-05-30', 'Canada appoints commissioners for the northern extension',
  'Walter Cain of Ontario and Herbert Awrey of Canada received authority to negotiate an extension in northern Ontario. The subsequent provincial order describes government interest in settlement, mining, travel and lumbering.',
  'Negotiation — The commission followed the separate March 1 agreement between Canada and Ontario.',
  'Ontario Order in Council, June 18, 1931, recital of the May 30, 1929, authority.', { type: 'Commission appointment', group: 'north', anchor: '#chp8', actors: ['Walter Charles Cain', 'Herbert Nathaniel Awrey'], extra: [pc2547] })
add(9, 'north', '1929-07-05', 'Northern Ontario adhesion to Treaty 9',
  'At Trout Lake, Samson Beardy, Jack McKay, Jacob Frog and others signed the first of four local blocks. The written instrument extends the treaty to additional lands and waters in northern Ontario and promises reserves for the participating bands. It identifies Ojibwe, Cree and other inhabitants of the region.',
  'Treaty action — The federal approval identifies one instrument executed at four meetings in 1929 and 1930. The meeting place is distinct from the territory described.',
  'Trout Lake signature block, July 5, 1929.', { anchor: '#chp7a', nations: ['ojibwe', 'cree'], actors: ['Samson Beardy', 'Jack McKay', 'Jacob Frog'], extra: [pc2547, nan] })
add(9, 'windigo', '1930-07-18', 'Windigo River signatures on the northern adhesion',
  'Cain and Awrey returned for the next round of meetings. The record identifies five people who signed in syllabics at Windigo River, including Samuel Sa-wa-nis and John Que-que-ish.',
  'Treaty action — The Windigo River signatures continue the adhesion begun at Trout Lake the previous summer.',
  'Windigo River, July 18, 1930.', { ...north, actors: ['Samuel Sa-wa-nis', 'John Que-que-ish'], extra: [pc2547] })
add(9, 'fort-severn', '1930-07-25', 'Fort Severn representatives join the northern adhesion',
  'George Bluecoat, Munzie Albany and Saul Crow signed in syllabics at Fort Severn. The later provincial schedule lists a reserve for the Fort Severn band separately from the other reserves approved after the meetings.',
  'Treaty action — Fort Severn is the third dated signature block under the 1929–30 extension.',
  'Fort Severn, July 25, 1930, and Schedule C.', { ...north, nations: ['fort-severn-first-nation'], actors: ['George Bluecoat', 'Munzie Albany', 'Saul Crow'], extra: [pc2547] })
add(9, 'winisk', '1930-07-28', 'Winisk representatives sign the northern adhesion',
  'Xavier Patrick, John Bird and David Sutherland signed in syllabics at Winisk. The record identifies interpreters’ explanations before signing. The provision for reserves called for arrangements between commissioners and each band’s leaders.',
  'Treaty action — Winisk was the fourth meeting named in the subsequent federal confirmation.',
  'Winisk, July 28, 1930.', { ...north, actors: ['Xavier Patrick', 'John Bird', 'David Sutherland'], extra: [pc2547] })
add(9, 'north-federal', '1930-11-05', 'Federal confirmation of the Treaty 9 adhesion',
  'The Governor General approved the Privy Council minute covering the four local signatures. Its list begins with Trout Lake in 1929 and ends with Winisk in 1930. It also identifies the commission’s authority as P.C. 921.',
  'Treaty action — Federal confirmation preceded Ontario’s own review of the extension and reserve selections.',
  'P.C. 2547, November 5, 1930, immediately before the northern adhesion.', { ...approval, group: 'north', anchor: '#chp7' })
add(9, 'north-ontario', '1931-06-18', 'Ontario confirms the northern adhesion and reserve arrangements',
  'The provincial order addresses both the northern extension and lands brought into Ontario in 1912. It lists reserve selections and places survey responsibility with Canada. Its discussion of Deer Lake refers separately to that band’s Treaty 5 adhesion.',
  'Treaty action — The provincial decision concerned the northern Treaty 9 instrument and implementation of earlier reserve commitments.',
  'Ontario Order in Council, June 18, 1931, recommendations and Schedule C.', { ...approval, group: 'north', anchor: '#chp8', also: {
    'numbered-treaty-5': 'Later related history — Ontario discussed the Deer Lake band’s 1910 Treaty 5 entitlement in considering a reserve near Sandy Lake.',
    'adh-5-deer-churchill-york': 'Implementation — The order describes the Deer Lake group’s move toward Sandy Lake and how officials calculated its entitlement.'
  } })

// Treaty 10. McKenna describes the September Canoe Lake signing as an
// adhesion. P.C. 2490 separately identifies Borthwick’s 1907 adhesions.
add(10, 'canoe-lake', '1906-09-19', 'Canoe Lake Cree adhesion to Treaty 10',
  'Chief John Iron and headmen Baptiste Iron and Jerome Couilloneur represented the Canoe Lake band. Archie Park interpreted. Commissioner James McKenna’s report describes the meeting following his return to Île-à-la-Crosse. He recorded payments to eighty-two people.',
  'Treaty action — The September signature block follows those of English River and Clear Lake. McKenna calls this meeting an adhesion.',
  'Canoe Lake signatures, September 19, 1906, and McKenna’s report of January 18, 1907.', { nations: ['cree', 'canoe-lake-cree-nation'], actors: ['John Iron', 'Baptiste Iron', 'Jerome Couilloneur', 'Archie Park'] })
add(10, 'barren-lands', '1907-08-19', 'Barren Lands adhesion to Treaty 10',
  'Two bands gathered at Lac du Brochet. The Barren Lands representatives elected a chief and two headmen and signed with Thomas Borthwick. Chief Petit Casimir appears on this first signature list. The other band asked to wait for absent members.',
  'Treaty action — Borthwick’s 1907 commission reached people the 1906 commissioner had missed. The two bands signed on different days.',
  'Lac du Brochet, August 19, 1907, signature list and second commissioner’s report.', { nations: ['barren-lands-first-nation'], actors: ['Petit Casimir', 'Thomas A. Borthwick'], extra: [t10] })
add(10, 'hatchet-lake', '1907-08-22', 'Lac la Hache adhesion to Treaty 10',
  'Members of the Lac la Hache or Hatchet Lake band wanted their absent relatives to participate in choosing leaders. When they reconvened at Lac du Brochet, they heard the terms again in their own language. Chief Thomas Benaouni and headmen then signed.',
  'Treaty action — This second Lac du Brochet signature list follows the Barren Lands meeting by three days.',
  'Lac du Brochet, August 22, 1907, signature list and second commissioner’s report.', { nations: ['hatchet-lake-denesuline-nation'], actors: ['Thomas Benaouni', 'Thomas A. Borthwick'], extra: [t10] })
add(10, 'submission', '1907-11-07', 'The superintendent submits Treaty 10 and its adhesions',
  'The Privy Council record cites a November 7 memorandum submitting McKenna’s 1906 text and the adhesions obtained by Borthwick in 1907. The published extract provides the date of that memorandum without a separate date for final approval.',
  'Treaty action — Both years of negotiations appear in the submission for federal approval.',
  'Ratification section, P.C. 2490, memorandum of November 7, 1907.', { type: 'Federal submission', group: null, also: {
    'adh-10-barren-lands': 'Treaty action — The submission included the instruments obtained by Borthwick at Lac du Brochet.',
    'adh-10-hatchet-lake': 'Treaty action — The 1907 materials included the later Hatchet Lake signing.',
    'adh-10-canoe-lake': 'Treaty action — The Canoe Lake block appears with McKenna’s 1906 agreement.'
  } })

// Treaty 11
const elevenReport = source('eleven-report', crown, 'Report of the Commissioner for Treaty No. 11',
  texts[11][0], 'Henry A. Conroy, October 12, 1921. Meetings, questions, payments and the missed visit to Fort Liard.')
const eleven = { ...tour, extra: [elevenReport] }
add(11, 'fort-simpson', '1921-07-11', 'Fort Simpson signatures on Treaty 11',
  'Commissioner Henry Conroy continued from Fort Providence to Fort Simpson. The record notes syllabic signatures for Antoine and Korwergen and a mark for Bedsedia. Conroy’s report lists payments to a chief, two headmen and 344 other people.',
  'Treaty action — The commissioner called the Fort Simpson meeting an adhesion. The signatures appear in the original 1921 instrument.',
  'Fort Simpson signature list, July 11, 1921.', { ...eleven, actors: ['Antoine', 'Korwergen', 'Bedsedia'] })
add(11, 'wrigley', '1921-07-13', 'Wrigley representatives sign Treaty 11',
  'The Fort Wrigley page records Yendo’s signature in syllabic characters. Conroy’s accounting lists a headman and seventy-seven others paid there. Payment figures count recipients, while the page identifies the person signing.',
  'Treaty action — This short local record forms part of the original journey down the Mackenzie.',
  'Wrigley, July 13, 1921.', { ...eleven, actors: ['Yendo'] })
add(11, 'norman', '1921-07-15', 'The Fort Norman signing',
  'Albert Wright and Saul Blondin appear on the Fort Norman page. Conroy estimated that only about two thirds of the people at this and two other posts were present. He reported that others had left to hunt and had sent messages about their intentions.',
  'Treaty action — The document records the representatives at Fort Norman. The account of absent families comes from the commissioner.',
  'Fort Norman, July 15, 1921.', { ...eleven, actors: ['Albert Wright', 'Saul Blondin'] })
add(11, 'good-hope', '1921-07-21', 'Fort Good Hope signatures on Treaty 11',
  'Simeon and Francois Nategal appear on the Good Hope page. Conroy listed a chief, a headman and 208 other payment recipients. He also identified this as one of the posts where many people had already left for their summer hunting grounds.',
  'Treaty action — This meeting came between the Fort Norman and Arctic Red River signings.',
  'Good Hope, July 21, 1921.', { ...eleven, actors: ['Simeon', 'Francois Nategal'] })
add(11, 'arctic-red-river', '1921-07-26', 'The Arctic Red River signing',
  'Paul, Nide Aphi and Fabien-Laloo appear on the Arctic Red River signature page. The accompanying report records payments to a chief, a headman and 169 others. The two records describe different aspects of the meeting.',
  'Treaty action — The dated page records interpretation and signatures at Arctic Red River.',
  'Arctic Red River, July 26, 1921.', { ...eleven, actors: ['Paul', 'Nide Aphi', 'Fabien-Laloo'] })
add(11, 'mcpherson', '1921-07-28', 'The Fort McPherson signing',
  'The Fort McPherson signature block names Jaby Lalo and Johnnie Kikawchik after the commissioner’s signature. Conroy’s report lists 217 other recipients alongside a chief and a headman. The commission later traveled to Great Slave Lake.',
  'Treaty action — This was the last July meeting recorded in the 1921 signature sequence.',
  'Fort McPherson, July 28, 1921.', { ...eleven, actors: ['Jaby Lalo', 'Johnnie Kikawchik'] })
add(11, 'rae', '1921-08-22', 'Chief Mǫwhì signs at Behchokǫ̀',
  'The record calls this meeting place Rae. A centennial exhibit created with Tłı̨chǫ citizens and the Tłı̨chǫ Government identifies Chief Mǫwhì’s signing at Behchokǫ̀ and connects community memories of treaty days to contemporary self-government.',
  'Treaty action — This was the final dated signature page of the 1921 treaty. The earlier printed space for Liard had been left blank.',
  'Rae, August 22, 1921.', { ...eleven, nations: ['community-government-of-behchoko', 't-icho-government'], actors: ['Chief Mǫwhì'], extra: [elevenReport,
    source('tlicho', 'Government of Northwest Territories', 'New exhibit commemorates the signing of Treaty 11',
      'https://www.gov.nt.ca/en/newsroom/new-exhibit-commemorates-signing-treaty-11', 'Prince of Wales Northern Heritage Centre and Tłı̨chǫ partners on Chief Mǫwhì’s August 22, 1921, signing.')] })
add(11, 'confirmation', '1921-10-22', 'Canada ratifies Treaty 11',
  'In Ottawa the Governor General in Council confirmed the treaty negotiated by Henry Conroy. His report explained that he had run out of time to visit Fort Liard. Its representatives signed under a later commission.',
  'Treaty action — The order concerns the original 1921 signatures. The Fort Liard instrument followed in 1922.',
  'P.C. 3985, October 22, 1921.', { ...approval, extra: [elevenReport], also: {
    'adh-11-liard': 'Background — The original treaty had already received federal approval before the Fort Liard meeting.'
  } })
add(11, 'liard-commission', '1922-05-09', 'Canada authorizes a Fort Liard meeting',
  'Following Henry Conroy’s death, the federal government assigned Thomas William Harris of Fort Simpson to finish the work. The Order in Council specifically authorized him to seek an adhesion at Fort Liard.',
  'Negotiation — The new appointment followed the missed visit in 1921.',
  'P.C. 993, May 9, 1922.', { ...approval, group: 'liard', actors: ['Thomas William Harris'] })
add(11, 'liard', '1922-07-17', 'Fort Liard adhesion to Treaty 11',
  'Chief Thomas E. Kinla and two headmen signed with Thomas William Harris after interpretation at Fort Liard. The record names Joseph Berrault as interpreter. Acho Dene Koe First Nation identifies Fort Liard as its home. The 1921 booklet had left an earlier space for Liard undated and unsigned.',
  'Treaty action — The executed adhesion gives a date in 1922, separate from the previous year’s signatures.',
  'Fort Liard instrument, July 17, 1922, following P.C. 993.', { nations: ['acho-dene-koe-first-nation'], actors: ['Thomas E. Kinla', 'Joseph Berrault', 'Thomas William Harris'], extra: [liard] })
add(11, 'liard-confirmation', '1923-03-29', 'The Fort Liard adhesion receives separate confirmation',
  'The order concerning Fort Liard identifies the July 1922 instrument and Harris’s authority under P.C. 993. It provides for one copy to return to Indian Affairs and another to remain in the Privy Council Office.',
  'Treaty action — This federal order concerned the adhesion taken at Fort Liard after the original treaty had been ratified.',
  'Order in Council ratifying the adhesion, March 29, 1923.', { ...approval, group: 'liard', nations: ['acho-dene-koe-first-nation'] })

// Scope and unresolved records. The published Canadian transcriptions cover
// different periods and are not an inventory of every later treaty admission.
// The 1875 joint acceptance following the April report on Treaties 1 and 2
// lacks a single execution date. Only its dated local subscriptions are shown.
// No confirmation date is established here for the Rainy Lake memorandum.
// The Treaty 4 edition prints a 1874 memorandum and a 1876 approval under
// P.C. 1332. Check the register before plotting the latter as an approval.
// No distinct 1898 Pukatawagan sheet appears in the Treaty 6 edition used.
// Preserve the two May 1950 readings, pending comparison to the original.
// The Treaty 8 report and Dunvegan text disagree. The signed text and the
// Horse Lake account agree on July 6. The 1900 Great Slave Lake text gives
// one attestation with multiple groups, so no individual dates are inferred.
// The edition ends with P.C. approval in 1901. Later Treaty 8 adhesions,
// including Fort Nelson, require separate sources. P.C. 2490 (Treaty 10)
// supplies the memorandum date only. No 1921 Liard signing was inferred.
events.sort((a, b) => a.date.localeCompare(b.date))
