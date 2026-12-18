// Maintained timeline records. Keep the agreements keyed to the published guide slugs.
const walla = 'nez-perce-1855'
const lapwai = 'nez-perce-1863'
const amendment = 'us-treaty-with-the-nez-perces-1868-1024'
const allotment = 'us-agreement-with-the-nez-perce-1893-22367'
const umatilla = 'walla-walla-umatilla-1855'
const yakama = 'yakama-1855'
const nimiipuu = 'nez-perce-nimiipuu'
const josephBand = 'chief-joseph-band-of-nez-perce'
const reservation = 'nez-perce-reservation'
const valley = 'wallowa-valley'
const capital = 'washington-dc'

export const sources = {
  'np-history': {
    publisher: 'Nez Perce Tribe', title: 'History',
    url: 'https://nezperce.org/about/history/',
    detail: '“Traditional Ways” and “Treaties,” including the Tribe’s acreage estimates, continuing rights and account of allotment.'
  },
  'np-council': {
    publisher: 'National Park Service', title: 'Walla Walla Council (1855)',
    url: 'https://www.nps.gov/articles/000/walla-walla-council-1855.htm',
    detail: 'October 17, 2023. Council opening, reservation proposals and separate agreements of June 9 and 11.'
  },
  'np-1855-context': {
    publisher: 'Nez Perce National Historical Park', title: 'Treaty of 1855',
    url: 'https://www.nps.gov/nepe/learn/historyculture/treaty-of-1855.htm',
    detail: 'National Park Service, April 15, 2023. Settlement pressure, council participants and federal commitments.'
  },
  'np-joseph': {
    publisher: 'National Park Service', title: 'Ethnographic Overview and Assessment of Federal and Tribal Lands in the Lake Roosevelt Area Concerning the Confederated Tribes of the Colville Indian Reservation',
    url: 'https://irma.nps.gov/DataStore/FileSource/Get/2197629?filename=Ackerman_1996_EthnographicOverviewandAssessmentofFederalandTribalLandsintheLakeRooseveltArea.pdf#page=121',
    detail: '1996. “The Chief Joseph Band of the Nez Perce,” PDF p. 121, summarizing Verne F. Ray on the Wallowa and Imnaha valleys and the two generations of Josephs.'
  },
  'np-pierce': {
    publisher: 'Nez Perce National Historical Park', title: 'Pierce Courthouse History',
    url: 'https://www.nps.gov/nepe/learn/historyculture/pierce-courthouse-history.htm',
    detail: 'National Park Service, August 30, 2020. Elias Pierce, gold above Orofino and the rush onto the reservation.'
  },
  'np-pierce-rush': {
    publisher: 'Idaho State Historical Society', title: 'Pierce Courthouse',
    url: 'https://history.idaho.gov/pierce-courthouse/',
    detail: 'Historical account of the summer 1861 mining rush and the expansion of settlement.'
  },
  'np-treaty-period': {
    publisher: 'Nez Perce National Historical Park', title: 'The Treaty Period',
    url: 'https://www.nps.gov/nepe/learn/historyculture/the-treaty-era.htm',
    detail: 'National Park Service, December 29, 2022. Council delegations, 1860 discovery and subsequent negotiations.'
  },
  'np-1863-context': {
    publisher: 'Nez Perce National Historical Park', title: 'Treaty of 1863',
    url: 'https://www.nps.gov/nepe/learn/historyculture/treaty-of-1863.htm',
    detail: 'National Park Service, April 15, 2023. Disputed authority, the positions of Lawyer, Joseph and White Bird, and the federal interpretation.'
  },
  'np-lapwai': {
    publisher: 'Megan E. Kernan', title: 'At the Confluence of Law and History: An Investigation of Water Rights in Nez Perce Country',
    url: 'https://objects.lib.uidaho.edu/etd/pdf/Kernan_idaho_0089M_10210.pdf#page=40',
    detail: 'MS thesis, University of Idaho, May 2014, 34–39. Lapwai negotiations and the request for an interpreter, especially 35–37.'
  },
  'np-wallowa': {
    publisher: 'Megan E. Kernan', title: 'At the Confluence of Law and History: An Investigation of Water Rights in Nez Perce Country',
    url: 'https://objects.lib.uidaho.edu/etd/pdf/Kernan_idaho_0089M_10210.pdf#page=46',
    detail: 'MS thesis, University of Idaho, May 2014, 40–41. The Wallowa band and the two executive orders.'
  },
  'np-order-1873': {
    publisher: 'Ulysses S. Grant', title: 'Wallowa Valley Reserve',
    url: 'https://tile.loc.gov/storage-services/service/gdc/gdclccn/34/00/84/49/34008449/34008449.pdf#page=112',
    detail: 'Executive order of June 16, 1873, in Executive Orders Relating to Indian Reserves, from May 14, 1855, to July 1, 1902, 98. Library of Congress, LCCN 34008449.'
  },
  'np-order-1875': {
    publisher: 'Ulysses S. Grant', title: 'Revocation of the Wallowa Valley reserve',
    url: 'https://tile.loc.gov/storage-services/service/gdc/gdclccn/34/00/84/49/34008449/34008449.pdf#page=113',
    detail: 'Executive order of June 10, 1875, in Executive Orders Relating to Indian Reserves, from May 14, 1855, to July 1, 1902, 99. Library of Congress, LCCN 34008449.'
  },
  'np-1894-act': {
    publisher: 'United States Congress', title: 'Indian appropriations act of August 15, 1894',
    url: 'https://www.govinfo.gov/content/pkg/STATUTE-28/pdf/STATUTE-28-Pg286-2.pdf#page=46',
    detail: 'Chapter 290, § 16, 28 Stat. 286. Agreement with the Nez Perce and provisions for opening lands, also quoted at 29 Stat. 875.'
  },
  'np-1895-proclamation': {
    publisher: 'Grover Cleveland', title: 'Proclamation No. 8, Nez Perce Reservation, Idaho',
    url: 'https://www.govinfo.gov/content/pkg/STATUTE-29/pdf/STATUTE-29-Pg873.pdf#page=3',
    detail: 'November 8, 1895, 29 Stat. 873–76. See pp. 873–74 for exclusions and p. 875 for the opening date and conditions.'
  },
  'np-arthur': {
    publisher: 'Idaho Supreme Court', title: 'State v. Arthur',
    url: 'https://hallapproved.com/id/cases/supreme/1953/1362570/',
    detail: 'No. 7959, August 21, 1953, 74 Idaho 251, 254–65, 261 P.2d 135. The opinion discusses treaty language, council proceedings and the forest land at issue.'
  },
  'np-fish': {
    publisher: 'Columbia River Inter-Tribal Fish Commission', title: 'The Founding of CRITFC',
    url: 'https://critfc.org/about-us/critfcs-founding/',
    detail: 'The four member tribes’ treaty fisheries and the establishment of the commission in 1977.'
  },
  'np-dug-bar': {
    publisher: 'Nez Perce National Historical Park', title: 'Dug Bar History',
    url: 'https://www.nps.gov/nepe/learn/historyculture/dug-bar-history.htm',
    detail: 'National Park Service, December 29, 2022. The Wallowa Valley, the 1863 boundary and the forced departure in 1877.'
  },
  'np-purchase': {
    publisher: 'Nez Perce Tribe', title: 'Nez Perce Tribe Purchases 148 Acres in Joseph, Oregon',
    url: 'https://nezperce.org/arts-events/nez-perce-tribe-purchases-148-acres-in-joseph-oregon/',
    detail: 'Tribal announcement of the December 9, 2020 purchase. The Tribe connects Am’sáaxpa with the Wallowa band’s forced departure in 1877.'
  }
}

// Pair the searchable transcriptions with the printed Statutes at Large pages.
// Page anchors are one-based relative to the first page of each separate scan.
const documents = {
  [walla]: [1855, 'June 11, 1855', 12, 957, 962, '0702', 'https://treaties.okstate.edu/treaties/treaty-with-the-nez-perces-1855-0702'],
  [lapwai]: [1863, 'June 9, 1863', 14, 647, 654, '0843', 'https://treaties.okstate.edu/treaties/treaty-with-the-nez-perces-1863-0843'],
  [amendment]: [1868, 'August 13, 1868', 15, 693, 695, '1024', 'https://treaties.okstate.edu/treaties/treaty-with-the-nez-perces-1868-1024']
}
for (const [year, date, volume, first, last, catalog, url] of Object.values(documents)) {
  const title = 'Treaty with the Nez Perces, ' + year
  sources['np-text-' + year] = {
    publisher: 'Oklahoma State University Libraries', title, url,
    detail: 'Tribal Treaties Database, no. ' + catalog + '. Text signed ' + date + ', ' + volume + ' Stat. ' + first + '–' + last + '.'
  }
  for (let page = first; page <= last; page++) {
    sources['np-scan-' + year + '-' + page] = {
      publisher: 'United States Statutes at Large', title: title + ', p. ' + page,
      url: 'https://www.govinfo.gov/content/pkg/STATUTE-' + volume + '/pdf/STATUTE-' + volume + '-Pg' + first + '.pdf#page=' + (page - first + 1),
      detail: 'Signed ' + date + ', ' + volume + ' Stat. ' + first + '–' + last + ', at ' + page + '. U.S. Government Publishing Office, scanned edition.'
    }
  }
}

export const events = [
  {
    id: 'nez-walla-walla-council', date: '1855-05-29', type: 'Negotiation',
    title: 'Delegations gather at Walla Walla',
    description: 'Nimiipuu families traveled across the Plateau to fish, hunt and trade. Councils chose leaders for different responsibilities. At Walla Walla, Isaac Stevens and Joel Palmer sought sweeping land cessions. Delegates pressed the officials to revise a proposal for only two reservations. The council produced three separate agreements.',
    actors: ['Isaac I. Stevens', 'Joel Palmer'],
    nations: [nimiipuu, 'yakama', 'walla-walla', 'cayuse', 'umatilla', 'palouse'],
    places: ['walla-walla'], sources: ['np-history', 'np-council', 'np-1855-context', 'np-treaty-period'],
    treaties: {
      [walla]: 'Negotiation — Nimiipuu delegates sought protection for places and practices that sustained their communities.',
      [yakama]: 'Negotiation — The Yakama treaty was one of two separate agreements signed here on June 9.',
      [umatilla]: 'Negotiation — Delegates secured a third reservation for the Walla Walla, Cayuse and Umatilla under their own June 9 agreement.'
    }
  },
  {
    id: walla, date: '1855-06-11', type: 'Signing',
    title: 'Nimiipuu leaders sign at Camp Stevens',
    description: 'Lawyer, Looking Glass, Joseph the Elder and other Nimiipuu leaders signed with Isaac Stevens and Joel Palmer in the Walla Walla Valley. The Tribe estimates that it reserved about 7.5 million acres, including the Wallowa country. Article III protected fishing and other activities beyond the reservation. Federal approval followed nearly four years later.',
    actors: ['Lawyer (Hallalhotsoot)', 'Looking Glass', 'Joseph the Elder', 'Isaac I. Stevens', 'Joel Palmer'],
    nations: [nimiipuu, josephBand], places: ['walla-walla', reservation, valley],
    sources: ['np-text-1855', 'np-scan-1855-957', 'np-scan-1855-960', 'np-scan-1855-961', 'np-history', 'np-joseph'],
    treaties: {
      [walla]: 'Treaty action — Camp Stevens was the signing place. Articles I and II describe the lands at issue and the reservation.',
      [lapwai]: 'Earlier agreement — The 1863 negotiators proposed taking most of the land reserved here while continuing other provisions.'
    }
  },
  {
    id: 'nez-1855-consent', date: '1859-03-08', type: 'Senate consent',
    title: 'The Senate consents to the 1855 treaty',
    description: 'The published treaty heading calls this Senate ratification. The resolution itself records advice and consent to ratification. Article XI also required action by the president.',
    places: [capital], sources: ['np-scan-1855-962', 'np-scan-1855-957', 'np-scan-1855-960'],
    treaties: { [walla]: 'Treaty action — The Senate approved the agreement signed in 1855, one of the two approvals required.' }
  },
  {
    id: 'nez-1855-ratification', date: '1859-04-29', type: 'Ratification',
    title: 'James Buchanan ratifies the 1855 agreement',
    description: 'In a document signed in Washington, President James Buchanan accepted and confirmed the treaty, citing the Senate resolution of March 8.',
    actors: ['James Buchanan'], places: [capital], sources: ['np-scan-1855-962'],
    treaties: { [walla]: 'Treaty action — The president supplied the remaining federal approval required by Article XI.' }
  },
  {
    id: 'nez-1855-proclamation', date: '1859-04-29', type: 'Proclamation',
    title: 'The United States proclaims the Walla Walla treaty',
    description: 'Buchanan’s proclamation made the terms public. The same instrument records the president’s ratification, the text agreed at Camp Stevens and the Senate resolution.',
    actors: ['James Buchanan'], places: [capital], sources: ['np-scan-1855-957', 'np-scan-1855-962'],
    treaties: { [walla]: 'Treaty action — The proclamation and presidential ratification appear in one document dated April 29.' }
  },
  {
    id: 'nez-1855-effective', date: '1859-04-29', type: 'Effective date',
    title: 'The 1855 treaty takes effect under Article XI',
    description: 'With both approvals complete, the treaty’s terms became binding under Article XI. Article II tied its one-year relocation period to ratification and protected residents against having to give up improved property before compensation.',
    places: [reservation, valley], sources: ['np-scan-1855-960', 'np-scan-1855-962', 'np-scan-1855-958', 'np-joseph'],
    treaties: {
      [walla]: 'Implementation — The effective date follows from Article XI. It does not establish when any family moved or received payment.',
      [lapwai]: 'Background — These were the reservation terms in force when miners entered Nimiipuu lands.'
    }
  },
  {
    id: 'nez-gold-discovery', date: '1860', type: 'Encroachment',
    title: 'Gold seekers enter the reservation near present-day Pierce',
    description: 'Elias Pierce’s party found gold in streams above Orofino within the 1855 reservation. Thousands of miners arrived by the summer of 1861. The Nez Perce Tribe describes widespread trespass and theft as federal officials failed to protect the reserved lands.',
    actors: ['Elias Davidson Pierce'], places: ['pierce', reservation],
    sources: ['np-history', 'np-treaty-period', 'np-pierce', 'np-pierce-rush'],
    treaties: {
      [walla]: 'Enforcement — The rush exposed failures to enforce the restrictions on white settlement in Article II.',
      [lapwai]: 'Background — Federal officials sought new boundaries that would leave mining settlements outside the reservation.'
    }
  },
  {
    id: 'nez-lapwai-negotiations', date: '1863-05-25', type: 'Negotiation',
    title: 'Federal commissioners press for new terms at Lapwai',
    description: 'Calvin Hale told the Lapwai council that federal officials would struggle to keep miners out. He proposed dividing land into individual holdings. Commissioners presented terms before all bands were represented and before Perrin Whitman, the interpreter Nimiipuu delegates requested, arrived.',
    actors: ['Calvin H. Hale', 'Perrin B. Whitman'], places: ['lapwai', reservation],
    sources: ['np-lapwai', 'np-1863-context', 'np-history'],
    treaties: {
      [walla]: 'Enforcement — The federal response to encroachment put the extent of the 1855 reservation in question.',
      [lapwai]: 'Negotiation — Hale’s first speech documented the pressure on the delegates and introduced individual land assignments.'
    }
  },
  {
    id: 'nez-lapwai-dispute', date: '1863-06-03', type: 'Negotiation',
    title: 'The interpreter finds the Lapwai council divided',
    description: 'When Perrin Whitman arrived, Nimiipuu leaders were debating whether any more land should be ceded. Lawyer supported an agreement. Joseph the Elder and White Bird rejected the proposed terms. The dispute turned in part on whether a leader from one band could commit another band to give up its home.',
    actors: ['Perrin B. Whitman', 'Lawyer (Hallalhotsoot)', 'Joseph the Elder', 'White Bird'],
    nations: [nimiipuu, josephBand], places: ['lapwai', valley],
    sources: ['np-lapwai', 'np-1863-context', 'np-joseph'],
    treaties: { [lapwai]: 'Negotiation — June 3 dates Whitman’s arrival. The opposition among bands continued through the signing.' }
  },
  {
    id: lapwai, date: '1863-06-09', type: 'Signing',
    title: 'Some Nimiipuu leaders sign the Lapwai treaty',
    description: 'Lawyer, Timothy, Jason and other delegates signed with Calvin Hale, Charles Hutchins and S. D. Howe at Lapwai. The proposed reservation in present-day Idaho measured about 750,000 acres, roughly one tenth of the earlier area. The United States treated the agreement as binding on all bands. Joseph the Elder’s Wallowa band disputed that authority.',
    actors: ['Lawyer (Hallalhotsoot)', 'Timothy', 'Jason', 'Calvin H. Hale', 'Charles Hutchins', 'S. D. Howe'],
    nations: [nimiipuu, josephBand], places: ['lapwai', reservation, valley],
    sources: ['np-text-1863', 'np-scan-1863-647', 'np-scan-1863-652', 'np-scan-1863-653', 'np-history', 'np-1863-context', 'np-dug-bar'],
    treaties: {
      [walla]: 'Later agreement — The new boundary excluded the Wallowa Valley. Article VIII carried forward the earlier off-reservation rights.',
      [lapwai]: 'Treaty action — The signatures record agreement by particular leaders. Opposition continued during the years before federal approval.',
      [amendment]: 'Earlier agreement — The 1868 signers revisited the Lapwai terms on land assignments, timber use and schools.',
      [allotment]: 'Earlier agreement — The 1893 text identifies the land reserved by Article II of this treaty.'
    }
  },
  {
    id: 'nez-1863-amendments', date: '1866-06-26', type: 'Senate amendments',
    title: 'The Senate proposes changes to the Lapwai text',
    description: 'The Senate agreed to amendments almost three years after the signing. Its later resolution records this date and expressly withdraws those changes. The proposed changes never became part of the ratified text.',
    places: [capital], sources: ['np-scan-1863-653'],
    treaties: { [lapwai]: 'Treaty action — This intermediate vote explains why the final Senate resolution refers back to the original terms.' }
  },
  {
    id: 'nez-1863-consent', date: '1867-04-17', type: 'Senate consent',
    title: 'Senators withdraw the amendments and approve the original treaty',
    description: 'The Senate withdrew its 1866 amendments and consented to ratification of the agreement as signed at Lapwai in 1863. The resolution records a federal vote. It left the objections of non-signing bands unresolved.',
    places: [capital], sources: ['np-scan-1863-653', 'np-1863-context'],
    treaties: { [lapwai]: 'Treaty action — The Senate consented to the original text three days before presidential ratification.' }
  },
  {
    id: 'nez-1863-ratification', date: '1867-04-20', type: 'Ratification',
    title: 'Andrew Johnson ratifies the 1863 treaty',
    description: 'President Andrew Johnson accepted and confirmed the Lapwai agreement in Washington. The closing pages of the printed record reproduce the Senate vote, Johnson’s ratification and his dated signature.',
    actors: ['Andrew Johnson'], places: [capital], sources: ['np-scan-1863-653', 'np-scan-1863-654'],
    treaties: { [lapwai]: 'Treaty action — Presidential approval completed the federal process specified in Article X.' }
  },
  {
    id: 'nez-1863-proclamation', date: '1867-04-20', type: 'Proclamation',
    title: 'The federal proclamation sets out the Lapwai terms',
    description: 'Johnson proclaimed the treaty in the same instrument in which he ratified it. The published heading separately records the 1863 signing, the Senate’s action and this proclamation.',
    actors: ['Andrew Johnson'], places: [capital], sources: ['np-scan-1863-647', 'np-scan-1863-653', 'np-scan-1863-654'],
    treaties: { [lapwai]: 'Treaty action — The proclamation identifies which version the federal government adopted.' }
  },
  {
    id: 'nez-1863-effective', date: '1867-04-20', type: 'Effective date',
    title: 'The smaller reservation takes effect under Article X',
    description: 'Federal approval triggered the new treaty terms. Articles I and II put the Wallowa Valley outside the revised reservation, while Article VIII continued earlier rights beyond it. Wallowa families remained in their homeland. The federal effort to force their departure came years later.',
    nations: [nimiipuu, josephBand], places: [reservation, valley],
    sources: ['np-scan-1863-647', 'np-scan-1863-651', 'np-scan-1863-652', 'np-scan-1863-654', 'np-wallowa', 'np-dug-bar'],
    treaties: {
      [walla]: 'Documented consequence — The federal reservation boundary changed while retained rights to use lands and waters continued.',
      [lapwai]: 'Implementation — Article X establishes the effective date. Band consent and the timing of actual departures are separate questions.'
    }
  },

  {
    id: amendment, date: '1868-08-13', type: 'Signing',
    title: 'A Washington agreement addresses timber, farms and school funds',
    description: 'Lawyer, Timothy and Jason signed with U.S. commissioner Nathaniel G. Taylor in Washington, D.C. They negotiated protections against timber cutting, conditions for moving to individual farms and reimbursement for school funds spent elsewhere. The 1863 reservation perimeter remained in place.',
    actors: ['Lawyer (Hallalhotsoot)', 'Timothy', 'Jason', 'Nathaniel G. Taylor'],
    places: [capital, reservation], sources: ['np-text-1868', 'np-scan-1868-693', 'np-scan-1868-694', 'np-history'],
    treaties: {
      [walla]: 'Later related history — The provision on diverted education funds concerned schooling first promised under Article V.',
      [lapwai]: 'Later agreement — The negotiators changed how officials could implement farm assignments and removed the exception for timber used at forts.',
      [amendment]: 'Treaty action — The parties signed three amendments in Washington. Their provisions concerned lands and services in the Northwest.'
    }
  },
  {
    id: 'nez-1868-consent', date: '1869-02-16', type: 'Senate consent',
    title: 'The Senate consents to the Washington amendments',
    description: 'The resolution identifies the amendment signed on August 13, 1868. This was a separate agreement from the Senate’s earlier, withdrawn proposals to amend the Lapwai text.',
    places: [capital], sources: ['np-scan-1868-694', 'np-scan-1863-653'],
    treaties: { [amendment]: 'Treaty action — Senators advised the president to ratify the agreement reached with Lawyer, Timothy and Jason.' }
  },
  {
    id: 'nez-1868-ratification', date: '1869-02-24', type: 'Ratification',
    title: 'Andrew Johnson ratifies the Washington amendments',
    description: 'The president ratified the three articles eight days after the Senate vote. The text contains no separate clause specifying a later date for the agreement to take effect.',
    actors: ['Andrew Johnson'], places: [capital], sources: ['np-scan-1868-694', 'np-scan-1868-695', 'np-text-1868'],
    treaties: {
      [lapwai]: 'Later agreement — Presidential approval confirmed the negotiated changes to the administration of the reservation.',
      [amendment]: 'Treaty action — Johnson explicitly ratified the amendatory treaty in the February 24 instrument.'
    }
  },
  {
    id: 'nez-1868-proclamation', date: '1869-02-24', type: 'Proclamation',
    title: 'The federal government proclaims the 1868 agreement',
    description: 'The proclamation published the new safeguards, including a requirement to document the amount, location and price of timber to be cut. Confirming an actual timber sale or reimbursement would require a separate record.',
    actors: ['Andrew Johnson'], places: [capital], sources: ['np-scan-1868-693', 'np-scan-1868-694', 'np-scan-1868-695'],
    treaties: { [amendment]: 'Treaty action — Johnson issued the proclamation in the same document as his ratification.' }
  },
  {
    id: 'nez-wallowa-order', date: '1873-06-16', type: 'Executive order',
    title: 'Grant sets aside a Wallowa Valley reserve',
    description: 'Joseph the Elder’s son, also known as Joseph, continued to defend his band’s home in Oregon. President Ulysses S. Grant withdrew a defined Wallowa tract from public entry and settlement and set it aside for Nimiipuu use. This separate reserve covered only part of the earlier homeland.',
    actors: ['Chief Joseph', 'Ulysses S. Grant'], nations: [nimiipuu, josephBand], places: [valley],
    sources: ['np-order-1873', 'np-wallowa', 'np-joseph'],
    treaties: { [lapwai]: 'Later federal action — The order addressed lands left outside the 1863 reservation. Its description applied to a separate tract in Oregon.' }
  },
  {
    id: 'nez-wallowa-revocation', date: '1875-06-10', type: 'Executive order',
    title: 'Grant revokes the Wallowa order',
    description: 'Less than two years later Grant revoked his order, returning the described lands to the federal public domain. Wallowa families still lived there. In 1877 the government forced Joseph’s band to leave the valley.',
    actors: ['Ulysses S. Grant'], nations: [nimiipuu, josephBand], places: [valley],
    sources: ['np-order-1875', 'np-wallowa', 'np-dug-bar'],
    treaties: { [lapwai]: 'Later federal action — Revocation ended the separate Wallowa reserve while the dispute over removal to Idaho continued.' }
  },
  {
    id: 'nez-1893-ratification', date: '1894-08-15', type: 'Congressional ratification',
    title: 'Congress approves the 1893 land agreement',
    description: 'Congress ratified the Nimiipuu agreement through an appropriations law. Section 16 addressed what would happen after the government issued patents documenting individual allotments. The law provided for a later opening of lands the agreement conveyed to the United States, with specified exceptions.',
    places: [capital, reservation], sources: ['np-1894-act', 'np-1895-proclamation', 'np-history'],
    treaties: {
      [lapwai]: 'Later related history — The agreement concerned land within the 1863 reservation, where federal policy now divided much of the land into parcels.',
      [allotment]: 'Treaty action — Congress approved the agreement by statute more than a year after its signing.'
    }
  },
  {
    id: 'nez-1895-proclamation', date: '1895-11-08', type: 'Proclamation',
    title: 'Cleveland schedules the opening of unallotted lands',
    description: 'President Grover Cleveland announced a date ten days ahead for settlers to enter eligible lands. The proclamation distinguished lands conveyed to the United States from parcels held by individual allottees and tracts reserved for other uses.',
    actors: ['Grover Cleveland'], places: [capital, reservation], sources: ['np-1895-proclamation', 'np-1894-act'],
    treaties: { [allotment]: 'Implementation — The proclamation specified the opening time, conditions and exceptions under the 1893 agreement.' }
  },
  {
    id: 'nez-1895-opening', date: '1895-11-18', type: 'Land opening',
    title: 'Federal authorities open eligible parcels to settlement',
    description: 'At noon Pacific time the unallotted and unreserved lands covered by Cleveland’s proclamation opened to entry. The Nez Perce Tribe traces today’s interspersed pattern of Indian allotments and non-Indian parcels to allotment and this opening. Neighboring parcels within the same reservation can have very different ownership histories.',
    places: [reservation], sources: ['np-1895-proclamation', 'np-history'],
    treaties: {
      [lapwai]: 'Later related history — Settlement changed ownership within the reservation. A map of its outer boundary cannot show who held each parcel.',
      [allotment]: 'Implementation — The opening applied to the lands covered by the cession after exclusions for allotments and other reserved tracts.'
    }
  },
  {
    id: 'nez-state-v-arthur', date: '1953-08-21', type: 'Court decision',
    title: 'An Idaho court examines David Arthur’s treaty hunting right',
    description: 'Idaho charged Nimiipuu hunter David Arthur with taking a deer outside the state season in a national forest beyond the reservation. The Idaho Supreme Court examined the Walla Walla council record and held that the forest land at issue qualified as open and unclaimed under Article III. The state’s seasonal restriction could not displace his treaty right there.',
    actors: ['David Arthur'], places: [], sources: ['np-arthur', 'np-scan-1855-958', 'np-scan-1863-651'],
    treaties: {
      [walla]: 'Legal legacy — The court read Article III in light of assurances made during the 1855 council.',
      [lapwai]: 'Legal legacy — The court found that the later treaty preserved the earlier right to hunt beyond the reservation.',
      [allotment]: 'Legal legacy — The court also considered the 1893 agreement and found the right survived it.'
    }
  },
  {
    id: 'nez-critfc-founding', date: '1977', type: 'Treaty rights',
    title: 'Four tribal governments form a Columbia River fish commission',
    description: 'The Nez Perce, Umatilla, Warm Springs and Yakama governments established the Columbia River Inter-Tribal Fish Commission. Each held fishing rights under its own 1855 treaty. Working together gave the tribes shared technical support for restoring fisheries and protecting the ability of their people to fish.',
    nations: [nimiipuu, 'nez-perce-tribe', 'confederated-tribes-of-the-umatilla-indian-reservation', 'confederated-tribes-of-the-warm-springs-reservation-of-oregon', 'yakama'],
    places: [], sources: ['np-fish', 'np-history', 'np-scan-1855-958', 'np-scan-1863-651'],
    treaties: {
      [walla]: 'Continuing rights — Article III reserved Nimiipuu fishing rights at customary places beyond the reservation.',
      [lapwai]: 'Continuing rights — Article VIII preserved the earlier rights that the Nez Perce Tribe helps defend through the commission.',
      [umatilla]: 'Continuing rights — The Confederated Tribes of the Umatilla Indian Reservation helped establish the commission to protect their treaty fisheries.',
      [yakama]: 'Continuing rights — The Yakama Nation joined the commission in support of its own treaty fishing rights.',
      'middle-oregon-1855': 'Continuing rights — The Confederated Tribes of Warm Springs brought the fishing rights reserved in their own 1855 agreement to this partnership.'
    }
  },
  {
    id: 'nez-amsaaxpa-purchase', date: '2020-12-09', type: 'Land purchase',
    title: 'The Nez Perce Tribe buys 148 acres at Am’sáaxpa',
    description: 'The Tribe closed on farmland and riverfront in Joseph, Oregon, at Am’sáaxpa, meaning Place of Boulders. Tribal Executive Committee chair Shannon Wheeler and secretary Rachel Edwards completed the paperwork. The Tribe’s announcement connects this purchase to the forced departure of Joseph’s band from the Wallowa Valley in 1877. The purchase changed ownership of this property and left reservation boundaries unchanged.',
    actors: ['Shannon Wheeler', 'Rachel Edwards'], nations: [nimiipuu, 'nez-perce-tribe', josephBand],
    places: ['amsaaxpa', valley], sources: ['np-purchase', 'np-dug-bar', 'np-joseph'],
    treaties: {
      [walla]: 'Later related history — The Tribe bought land in Wallowa country that Joseph the Elder had sought to retain in 1855.',
      [lapwai]: 'Later related history — The 1863 boundary excluded the valley. The Tribe links its later recovery of this parcel to the Wallowa band’s displacement.'
    }
  }
].map(event => ({ nations: [nimiipuu], ...event }))

// Each note names the article, opens its first printed page, and provides a
// searchable transcript. Include adjacent pages for articles that span a break.
function explain(slug, rows) {
  const [year] = documents[slug]
  return rows.map(([number, title, text, pages, related = []]) => ({
    label: 'Article ' + number, title, text,
    sources: [...pages.map(page => 'np-scan-' + year + '-' + page), 'np-text-' + year, ...related]
  }))
}

export const articles = {
  [walla]: explain(walla, [
    ['I', 'The country described in the cession',
      'The treaty traces a perimeter along rivers, ridges and divides, then describes a transfer of rights in that country to the United States. Article II immediately reserves land within it. Reading the first line alone would overstate what the signers gave up.',
      [957]],
    ['II', 'Reservation, residence and compensation',
      'The Nimiipuu reserved a home within the larger tract. The text also contemplated other friendly bands in limited numbers. Most white residents needed permission from the Tribe and federal officials. Families faced a one-year deadline after ratification to relocate, with payment or equivalent improvements due before they had to leave qualifying homes and fields.',
      [957, 958]],
    ['III', 'Fishing, travel, hunting and gathering',
      'Nimiipuu fishing remained exclusive in streams running through or bordering the reservation. At customary fishing places elsewhere, the right was shared with territorial citizens and included temporary structures for curing fish. The article also protected hunting, gathering roots and berries, and grazing on open and unclaimed land. Separate clauses addressed roads and river travel.',
      [958], ['np-history']],
    ['IV', 'What the United States agreed to pay',
      'The $200,000 pledge included $60,000 for the first year’s relocation, farms, housing and supplies. Annual payments declined over twenty years under presidential control. The schedule names September 1, 1856, even though federal approval came in 1859. The schedule alone cannot establish when funds reached families.',
      [958, 959], ['np-scan-1855-962']],
    ['V', 'Schools, livelihoods and health care',
      'The United States pledged to build and staff two schools, workshops, mills and a hospital. Maintenance and staffing were to continue for twenty years. A separate annual salary of $500 went to the office of a head chief chosen by the Tribe. The 1863 agreement acknowledges that several building commitments remained unmet.',
      [959], ['np-scan-1863-650']],
    ['VI', 'An option to survey individual lots',
      'The president could order surveys and assign lots to willing individuals or families who would make permanent homes there. The article incorporated applicable conditions from Article VI of the 1854 Omaha treaty. It authorized future assignments without identifying any individual allottee.',
      [959]],
    ['VII', 'Protection of the Tribe’s annual payments',
      'Creditors could not take the Tribe’s annual payments to cover an individual’s debts. The next two articles separately authorized federal officials to draw on or withhold money under particular circumstances.',
      [960]],
    ['VIII', 'Disputes, compensation and federal authority',
      'This provision asserted federal authority over disputes, limited intertribal warfare to self-defense and required the surrender of accused people for trial. If an agent found a property claim proved, the article allowed restitution or compensation from tribal payments.',
      [960]],
    ['IX', 'Alcohol and individual shares',
      'The article described the desire to exclude liquor from the reservation. It gave the president discretion to withhold an individual’s share of the annual payments for drinking liquor or bringing it onto the reservation, and to determine how long that penalty lasted.',
      [960]],
    ['X', 'William Craig’s tract',
      'The council wished William Craig to remain among the Nimiipuu. The article excluded the particular tract he occupied from the reservation while continuing to apply the federal law regulating relations with Indian country there. It did not create a general right for settlers to move in.',
      [960]],
    ['XI', 'When the agreement became binding',
      'Both the Senate and the president had to approve the treaty. The Senate consented on March 8, 1859. President Buchanan ratified and proclaimed it on April 29, 1859, completing the condition in this article.',
      [960], ['np-scan-1855-962']]
  ]),
  [lapwai]: explain(lapwai, [
    ['I', 'Which lands the new agreement concerned',
      'The proposed cession reached into the land the Nimiipuu had reserved in 1855. The signers agreed to give up the earlier reservation except for the smaller tract described in Article II. Leaders including Joseph the Elder and White Bird disputed the signers’ authority to make that commitment for other bands.',
      [647], ['np-1863-context', 'np-joseph']],
    ['II', 'A smaller reservation and relocation terms',
      'The United States undertook to mark the new perimeter. The text called for relocation within a year of ratification, with conditions on federal preparations and compensation. Residents could choose livestock or equivalent improvements for qualifying property before leaving. An approved sale of improvements could take the place of federal compensation.',
      [647, 648]],
    ['III', 'Twenty-acre assignments and common pasture',
      'The treaty called for twenty-acre farm lots for male members aged twenty-one or older or heading a family. Certificates would protect the assignees and heirs, with restrictions on transfer. The president could cancel assignments or withhold payments for failing to occupy and cultivate the land. The remainder served as common pasture, subject to further assignments.',
      [648, 649]],
    ['IV', 'New funding commitments',
      'The United States promised $262,500 in addition to the earlier annual payments. The agreement assigned $150,000 to moving and preparing farms, $50,000 to equipment and livestock, $10,000 to a mill, $50,000 to boarding, clothing and school supplies, and $2,500 to build two churches.',
      [649, 650]],
    ['V', 'Unfinished obligations from 1855',
      'The parties recorded federal failures to provide buildings and supplies promised in 1855. New appropriations covered schools with boarding facilities and manual work, a hospital, shops and housing. The article also provided for the Tribe to elect two leaders to assist the head chief, with salaries and housing.',
      [650], ['np-scan-1855-959']],
    ['VI', 'A house for Timothy',
      'The United States promised $600 toward a house for Timothy in recognition of his service. The house was to stand on a lot assigned to him under Article III. The appropriation was specific to him and gives no evidence of when a house was built.',
      [650]],
    ['VII', 'Outstanding claims for horses and service',
      'Some Nimiipuu had provided horses and services to Oregon mounted volunteers. The article identified a certificate dated March 6, 1856, and required the United States to pay those claimants $4,665 in gold coin, separate from the general payments in Article IV.',
      [650, 651]],
    ['VIII', 'Rights beyond the boundary and resources within it',
      'Earlier treaty terms continued unless changed, including Nimiipuu rights beyond the reservation. The article regulated roads and stage stops, reserved ferry and bridge income for the Tribe, and protected access to certain springs. It recognized tribal ownership of timber while allowing some federal uses. The 1868 agreement narrowed that exception.',
      [651], ['np-scan-1855-958', 'np-scan-1868-694', 'np-history']],
    ['IX', 'Robert Newell’s individual tract',
      'The article referred to a gift documented by several chiefs on June 9, 1861. The United States agreed to issue Robert Newell a patent, a formal title document, for that specific tract between the Snake and Clearwater rivers. The clause concerned individual ownership.',
      [651, 652]],
    ['X', 'A condition on federal approval',
      'The written terms became binding upon approval by the Senate and president. Senators withdrew their proposed changes on April 17, 1867. Johnson ratified and proclaimed the original terms on April 20. Those federal acts left the underlying dispute over representation unresolved.',
      [652], ['np-scan-1863-653', 'np-scan-1863-654', 'np-1863-context']]
  ]),
  [amendment]: explain(amendment, [
    ['I', 'Conditions on movement to farms',
      'Officials were to survey suitable farmland, prepare lots with plowing and fences, and establish schools before relocating people chosen by the agent and the Nimiipuu. If land proved insufficient, eligible people could remain on limited holdings they had improved outside the reservation, with military protection there and for grazing on surrounding unoccupied land.',
      [693, 694], ['np-scan-1863-648']],
    ['II', 'Consent before timber cutting',
      'The amendment removed the earlier allowance for timber to maintain forts or garrisons. It required military help protecting tribal timber. Written permission from the head chief, agent and superintendent had to specify the location, quantity and price before anyone cut or removed timber.',
      [694], ['np-scan-1863-651']],
    ['III', 'Restoring diverted school money',
      'The United States agreed to calculate how much school and teacher funding it had diverted since 1864. Congress was to reimburse the Tribe, with the funds invested in federal bonds held in trust. Annual interest would support teachers.',
      [694]]
  ])
}
