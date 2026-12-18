// The province or territory gives modern orientation for the documented meeting.
// It does not assign a treaty area, community affiliation or reserve boundary.
// Administrative orders need a venue in the instrument itself. The 1921 order
// names Ottawa. Publishing addresses, later confirmations and travel itineraries
// alone do not locate an event. Neither 1878 Cree sheet names a venue for
// the August 19 memorandum or September 18 subscription.
//
// Additional checks on historical names and present-day provinces:
// Fort Ellice: https://www.mhs.mb.ca/docs/sites/fortellice.shtml
// Swan Lake: https://atssc-rwut.sct-trp.ca/apption/cms/UploadedDocuments/20165001/001-SCT-5001-16-Doc1%281%29.pdf#page=3
// Smith’s Landing: https://iaac-aeic.gc.ca/050/documents/p65505/126282E.pdf#page=11
// James Bay posts: https://nantreaties.ca/treaty-9/interactive-maps/
// Brochet: Indian Claims Commission, Athabasca Denesuline Inquiry, note 73,
// and https://www.gov.mb.ca/inr/publications/community_profiles/pubs/brochet.pdf#page=1
// NWT posts: https://www.gov.nt.ca/en/newsroom/treaty-11-document-returns-nwt-after-100-years

export const adhesionPlaces = {
  // Treaty 1
  'adh-1-fort-alexander': {
    name: 'Fort Alexander area', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-1-fort-alexander',
    accuracy: 'The August 1875 annuity subscription says the parties signed near Fort Alexander.'
  },
  'adh-1-broken-head': {
    name: 'Broken Head River', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-1-broken-head',
    accuracy: 'The August 1875 subscription identifies the river as the meeting place without fixing a point on its banks.'
  },
  'adh-1-roseau': {
    name: 'Roseau River', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-1-roseau',
    accuracy: 'The September 1875 annuity subscription uses the spelling Rosseau River.'
  },

  // Treaty 3
  'adh-3-shebandowan': {
    name: 'Shebandowan Lake', region: 'Ontario', regionIds: ['CA-ON'],
    source: 'adh-source-daugherty',
    accuracy: 'Dawson’s account, cited by Daugherty, places the October 1873 meeting at Shebandowan Lake. The subscription gives the date.'
  },
  'adh-3-lac-seul': {
    name: 'Lac Seul', region: 'Ontario', regionIds: ['CA-ON'],
    source: 'adh-source-3-lac-seul',
    accuracy: 'The June 1874 subscription names Lac Seul as the meeting place for representatives from several lakes.'
  },
  'adh-3-rainy-river': {
    name: 'Fort Frances', region: 'Ontario', regionIds: ['CA-ON'],
    source: 'adh-source-3-rainy-river',
    accuracy: 'The memorandum names the signing place as Fort Francis. Rainy River and Rainy Lake describe the wider community.'
  },

  // Treaty 4
  'adh-4-fort-ellice': {
    name: 'Fort Ellice', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-4-fort-ellice',
    accuracy: 'The September 1874 supplement names Fort Ellice. The post site lies in present-day Manitoba.'
  },
  'adh-4-cheecuk': {
    name: 'Qu’Appelle Lakes', region: 'Saskatchewan', regionIds: ['CA-SK'],
    source: 'adh-source-4-cheecuk',
    accuracy: 'The witness clause places Chee Cuk’s September 8 subscription at the Qu’Appelle Lakes.'
  },
  'adh-4-quappelle': {
    name: 'Qu’Appelle Lakes', region: 'Saskatchewan', regionIds: ['CA-SK'],
    source: 'adh-source-4-quappelle',
    accuracy: 'The second September subscription names the same lakes and dates this meeting to September 9.'
  },
  'adh-4-swan-lake': {
    name: 'Swan Lake', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-4-swan-lake',
    accuracy: 'The September 1875 signature block names Swan Lake. The meeting took place in what is now Manitoba.'
  },
  'adh-4-fort-pelly': {
    name: 'Fort Pelly', region: 'Saskatchewan', regionIds: ['CA-SK'],
    source: 'adh-source-4-fort-pelly',
    accuracy: 'The August 1876 witness clause names the post at Fort Pelly in present-day Saskatchewan.'
  },
  'adh-4-fort-walsh': {
    name: 'Fort Walsh', region: 'Saskatchewan', regionIds: ['CA-SK'],
    source: 'adh-source-4-fort-walsh',
    accuracy: 'The Assiniboine adhesion names Fort Walsh in its September 1877 witness clause.'
  },

  // Treaty 5
  'adh-5-norway-house': {
    name: 'Norway House', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-5-norway-house',
    accuracy: 'The opening treaty and the September 24 signature list identify Norway House as the second original signing place.'
  },
  'adh-5-grand-rapids': {
    name: 'Grand Rapids', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-5-grand-rapids',
    accuracy: 'The September 1875 adhesion records the signing at Grand Rapids on the Saskatchewan River.'
  },
  'adh-5-thickfoot': {
    name: 'Wa-pang (Dog Head Island)', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-5-thickfoot',
    accuracy: 'The memorandum records a request at Wa-pang on Lake Winnipeg. This meeting preceded the 1876 adhesion.'
  },
  'adh-5-dog-head': {
    name: 'Wa-pang (Dog Head Island)', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-5-dog-head',
    accuracy: 'The July 1876 adhesion identifies Wapang, also called Dog Head, on Lake Winnipeg.'
  },
  'adh-5-berens-rapids': {
    name: 'Berens River', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-5-berens-rapids',
    accuracy: 'The August 1876 attestation names Berens River. The reference to the rapids describes where families lived.'
  },
  'adh-5-black-river': {
    name: 'Winnipeg', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-5-black-river',
    accuracy: 'The Black River representatives signed in Winnipeg. The community name and the venue differ.'
  },
  'adh-5-the-pas': {
    name: 'The Pas', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-5-the-pas',
    accuracy: 'The three groups signed at the place called the Pas on the Saskatchewan River.'
  },
  'adh-5-split-nelson': {
    name: 'Split Lake', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-5-split-nelson',
    accuracy: 'The June 26 signatures at Split Lake began a joint instrument completed later at Nelson House.'
  },
  'adh-5-three-posts': {
    name: 'Norway House', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-5-three-posts',
    accuracy: 'The July 8 signatures at Norway House opened the 1908 instrument shared with Cross Lake and Fisher River.'
  },
  'adh-5-cross-lake': {
    name: 'Cross Lake', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-5-cross-lake',
    accuracy: 'The July 15 signature block identifies Cross Lake as the second stop recorded on this joint instrument.'
  },
  'adh-5-nelson-house': {
    name: 'Nelson House', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-5-nelson-house',
    accuracy: 'The July 30 subscription places these signatures at Nelson House, separately from the earlier meeting at Split Lake.'
  },
  'adh-5-fisher-river': {
    name: 'Fisher River', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-5-fisher-river',
    accuracy: 'The August 24 subscription at Fisher River completed the three-community instrument.'
  },
  'adh-5-oxford': {
    name: 'Oxford House', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-5-oxford',
    accuracy: 'The July 1909 signature block names Oxford House. Two additional delegations signed elsewhere in August.'
  },
  'adh-5-gods-lake': {
    name: 'God’s Lake', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-5-gods-lake',
    accuracy: 'This signature block records the August 6 meeting at God’s Lake on the 1909 journey.'
  },
  'adh-5-island-lake': {
    name: 'Island Lake', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-5-island-lake',
    accuracy: 'The August 13 signing at Island Lake concluded the instrument begun at Oxford House.'
  },
  'adh-5-deer-churchill-york': {
    name: 'Deer’s Lake East', region: 'Ontario', regionIds: ['CA-ON'],
    source: 'adh-source-5-deer-churchill-york',
    accuracy: 'The June 1910 instrument names Deer’s Lake East. Ontario is the present-day province. The later account distinguishes the signing from the move to Sandy Lake.'
  },
  'adh-5-fort-churchill': {
    name: 'Fort Churchill', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-5-fort-churchill',
    accuracy: 'The August 1 signatures belong to the Fort Churchill meeting on the 1910 journey.'
  },
  'adh-5-york-factory': {
    name: 'York Factory', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-5-york-factory',
    accuracy: 'The August 10 signature block uses York Factory. The opening clause refers to the band as Fort York.'
  },

  // Treaty 6
  'adh-6-carlton-second': {
    name: 'Fort Carlton area', region: 'Saskatchewan', regionIds: ['CA-SK'],
    source: 'adh-source-6-carlton-second',
    accuracy: 'The opening articles and signature sheet place this second August signing near Fort Carlton.'
  },
  'adh-6-fort-pitt-original': {
    name: 'Fort Pitt area', region: 'Saskatchewan', regionIds: ['CA-SK'],
    source: 'adh-source-6-fort-pitt-original',
    accuracy: 'The September 1876 signing near Fort Pitt formed part of the original treaty.'
  },
  'adh-6-fort-pitt': {
    name: 'Fort Pitt area', region: 'Saskatchewan', regionIds: ['CA-SK'],
    source: 'adh-source-6-fort-pitt',
    accuracy: 'The August 1877 adhesion names Fort Pitt, where the original treaty had been signed the year before.'
  },
  'adh-6-edmonton': {
    name: 'Edmonton', region: 'Alberta', regionIds: ['CA-AB'],
    source: 'adh-source-six-fr',
    accuracy: 'The French transcription identifies Edmonton as the place of the August 21 signing.'
  },
  'adh-6-blackfoot-crossing': {
    name: 'Blackfoot Crossing', region: 'Alberta', regionIds: ['CA-AB'],
    source: 'adh-source-6-blackfoot-crossing',
    accuracy: 'The September 1877 Cree adhesion names Blackfoot Crossing on the Bow River.'
  },
  'adh-6-battleford': {
    name: 'Battleford', region: 'Saskatchewan', regionIds: ['CA-SK'],
    source: 'adh-source-6-battleford',
    accuracy: 'The August 29 adhesion records the Plains Stoney representatives signing at Battleford.'
  },
  'adh-6-carlton': {
    name: 'Fort Carlton area', region: 'Saskatchewan', regionIds: ['CA-SK'],
    source: 'adh-source-6-carlton',
    accuracy: 'The Wood Cree signature clause uses the name Carlton for the September 3 meeting.'
  },
  'adh-6-little-pine-lucky-man': {
    name: 'Fort Walsh', region: 'Saskatchewan', regionIds: ['CA-SK'],
    source: 'adh-source-6-little-pine-lucky-man',
    accuracy: 'The July 1879 attestation places Little Pine and Lucky Man’s signing at Fort Walsh in the then North-West Territories.'
  },
  'adh-6-big-bear': {
    name: 'Fort Walsh', region: 'Saskatchewan', regionIds: ['CA-SK'],
    source: 'adh-source-6-big-bear',
    accuracy: 'The December 1882 signature clause places Big Bear’s adhesion at Fort Walsh in present-day Saskatchewan.'
  },
  'adh-6-montreal-lake': {
    name: 'Montreal Lake', region: 'Saskatchewan', regionIds: ['CA-SK'],
    source: 'adh-source-6-montreal-lake',
    accuracy: 'The February 1889 instrument names Montreal Lake as the signing place. It separately describes a larger northern tract.'
  },
  'adh-6-sunchild': {
    name: 'Rocky Mountain House', region: 'Alberta', regionIds: ['CA-AB'],
    source: 'adh-source-six-fr',
    accuracy: 'The May 1944 signature sheet identifies Rocky Mountain House as the meeting place for representatives from the Baptiste River area.'
  },
  'adh-6-ochiese': {
    name: 'Rocky Mountain House', region: 'Alberta', regionIds: ['CA-AB'],
    source: 'adh-source-six-fr',
    accuracy: 'The French transcription names Rocky Mountain House. The French and English records differ on the day in May 1950.'
  },
  'adh-6-witchekan-lake': {
    name: 'Witchekan Lake', region: 'Saskatchewan', regionIds: ['CA-SK'],
    source: 'adh-source-six-fr',
    accuracy: 'The November 1950 signature clause identifies Witchekan Lake in Saskatchewan.'
  },
  'adh-6-cochin': {
    name: 'Cochin', region: 'Saskatchewan', regionIds: ['CA-SK'],
    source: 'adh-source-six-fr',
    accuracy: 'The August 1954 attestation places the Saulteaux signing at Cochin in Saskatchewan.'
  },
  'adh-6-cochin-followup': {
    name: 'Cochin', region: 'Saskatchewan', regionIds: ['CA-SK'],
    source: 'adh-source-six-fr',
    accuracy: 'The May 1956 subscription names Cochin for the additional Saulteaux signatures.'
  },

  // Treaty 7
  'adh-7-three-bulls': {
    name: 'Fort Macleod', region: 'Alberta', regionIds: ['CA-AB'],
    source: 'adh-source-7-three-bulls',
    accuracy: 'The December 1877 supplementary agreement names Fort Macleod, distinct from the earlier council at Blackfoot Crossing.'
  },

  // Treaty 8
  'adh-8-peace-river': {
    name: 'Peace River Landing', region: 'Alberta', regionIds: ['CA-AB'],
    source: 'adh-source-8-peace-river',
    accuracy: 'The July 1 attestation and the commissioners’ account both place this meeting at Peace River Landing.'
  },
  'adh-8-dunvegan': {
    name: 'Dunvegan', region: 'Alberta', regionIds: ['CA-AB'],
    source: 'adh-source-8-dunvegan',
    accuracy: 'The signature clause names Dunvegan and dates the meeting to July 6. The commissioners’ narrative gives a different date.'
  },
  'adh-8-vermilion': {
    name: 'Fort Vermilion', region: 'Alberta', regionIds: ['CA-AB'],
    source: 'adh-source-8-vermilion',
    accuracy: 'The July 8 subscription uses Vermilion. The accompanying report places it on the Peace River.'
  },
  'adh-8-chipewyan': {
    name: 'Fort Chipewyan', region: 'Alberta', regionIds: ['CA-AB'],
    source: 'adh-source-8-chipewyan',
    accuracy: 'The adhesion records the July 13 meeting and signing at Fort Chipewyan.'
  },
  'adh-8-smiths-landing': {
    name: 'Smith’s Landing', region: 'Alberta', regionIds: ['CA-AB'],
    source: 'adh-source-8-smiths-landing',
    accuracy: 'The July 17 instrument names Smith’s Landing on the Slave River, in present-day Alberta.'
  },
  'adh-8-fond-du-lac': {
    name: 'Fond du Lac', region: 'Saskatchewan', regionIds: ['CA-SK'],
    source: 'adh-source-8-fond-du-lac',
    accuracy: 'The attestation at Fond du Lac gives two July dates. This event records the first day.'
  },
  'adh-8-fond-du-lac-second': {
    name: 'Fond du Lac', region: 'Saskatchewan', regionIds: ['CA-SK'],
    source: 'adh-source-8-fond-du-lac-second',
    accuracy: 'The same attestation at Fond du Lac names July 27 as the second signing day.'
  },
  'adh-8-mcmurray': {
    name: 'Fort McMurray', region: 'Alberta', regionIds: ['CA-AB'],
    source: 'adh-source-8-mcmurray',
    accuracy: 'The August 4 signature clause places the meeting at Fort McMurray.'
  },
  'adh-8-wapiscow': {
    name: 'Wapiscow Lake', region: 'Alberta', regionIds: ['CA-AB'],
    source: 'adh-source-8-wapiscow',
    accuracy: 'The August 14 attestation names Wapiscow Lake. The label follows the spelling in the treaty.'
  },
  'adh-8-fort-st-john': {
    name: 'Fort St. John', region: 'British Columbia', regionIds: ['CA-BC'],
    source: 'adh-source-8-fort-st-john',
    accuracy: 'The May 1900 record places the meeting at Fort St. John in British Columbia.'
  },
  'adh-8-sturgeon-lake': {
    name: 'Lesser Slave Lake', region: 'Alberta', regionIds: ['CA-AB'],
    source: 'adh-source-8-sturgeon-lake',
    accuracy: 'The Sturgeon Lake representatives met the commissioner at Lesser Slave Lake.'
  },
  'adh-8-upper-hay': {
    name: 'Fort Vermilion', region: 'Alberta', regionIds: ['CA-AB'],
    source: 'adh-source-8-upper-hay',
    accuracy: 'The June 1900 record names Vermilion as the meeting place for representatives from the Upper Hay River.'
  },
  'adh-8-resolution': {
    name: 'Fort Resolution', region: 'Northwest Territories', regionIds: ['CA-NT'],
    source: 'adh-source-8-resolution',
    accuracy: 'The July 1900 instrument locates the joint signing at Fort Resolution. Several groups are listed in the accompanying account.'
  },

  // Treaty 9
  'adh-9-fort-hope': {
    name: 'Fort Hope', region: 'Ontario', regionIds: ['CA-ON'],
    source: 'adh-source-9-fort-hope',
    accuracy: 'The July 19 signature list and commissioners’ travel account identify the historical post at Fort Hope.'
  },
  'adh-9-marten-falls': {
    name: 'Marten Falls', region: 'Ontario', regionIds: ['CA-ON'],
    source: 'adh-source-9-marten-falls',
    accuracy: 'The July 25 signing took place at the historical Marten Falls post.'
  },
  'adh-9-english-river': {
    name: 'English River post', region: 'Ontario', regionIds: ['CA-ON'],
    source: 'adh-source-9-english-river',
    accuracy: 'The commissioners report explaining the treaty and making payments at English River. No separate signature block appears for this stop.'
  },
  'adh-9-fort-albany': {
    name: 'Fort Albany', region: 'Ontario', regionIds: ['CA-ON'],
    source: 'adh-source-9-fort-albany',
    accuracy: 'The August 3 signature block names the historical post at Fort Albany.'
  },
  'adh-9-moose-factory': {
    name: 'Moose Factory', region: 'Ontario', regionIds: ['CA-ON'],
    source: 'adh-source-9-moose-factory',
    accuracy: 'The August 9 signature list names Moose Factory on the commissioners’ James Bay journey.'
  },
  'adh-9-new-post': {
    name: 'New Post', region: 'Ontario', regionIds: ['CA-ON'],
    source: 'adh-source-9-new-post',
    accuracy: 'The August 21 signing took place at the historical New Post. The report describes the commissioners’ last treaty signing of 1905.'
  },
  'adh-9-abitibi': {
    name: 'Abitibi post', region: 'Quebec', regionIds: ['CA-QC'],
    source: 'adh-source-james-1906',
    accuracy: 'The commissioners locate this post in Quebec. They limited the annuity list to families whose hunting grounds were in Ontario.'
  },
  'adh-9-matachewan': {
    name: 'Matachewan', region: 'Ontario', regionIds: ['CA-ON'],
    source: 'adh-source-9-matachewan',
    accuracy: 'The June 20 signing took place at the historical Matachewan post.'
  },
  'adh-9-mattagami': {
    name: 'Mattagami', region: 'Ontario', regionIds: ['CA-ON'],
    source: 'adh-source-9-mattagami',
    accuracy: 'The July 7 signature block places the meeting at Mattagami during the 1906 journey.'
  },
  'adh-9-flying-post': {
    name: 'Flying Post', region: 'Ontario', regionIds: ['CA-ON'],
    source: 'adh-source-9-flying-post',
    accuracy: 'The July 16 signature list names Flying Post, a stop on the commissioners’ route through northern Ontario.'
  },
  'adh-9-new-brunswick-house': {
    name: 'New Brunswick House', region: 'Ontario', regionIds: ['CA-ON'],
    source: 'adh-source-9-new-brunswick-house',
    accuracy: 'The July 25 signing took place at a post in Ontario. New Brunswick House is the post’s name.'
  },
  'adh-9-long-lake': {
    name: 'Long Lake', region: 'Ontario', regionIds: ['CA-ON'],
    source: 'adh-source-9-long-lake',
    accuracy: 'The August 9 subscription names Long Lake, the final signing place on the 1906 journey.'
  },
  'adh-9-north': {
    name: 'Trout Lake', region: 'Ontario', regionIds: ['CA-ON'],
    source: 'adh-source-9-north',
    accuracy: 'The July 1929 subscription at Trout Lake begins the instrument for the northern extension in Ontario.'
  },
  'adh-9-windigo': {
    name: 'Windigo River', region: 'Ontario', regionIds: ['CA-ON'],
    source: 'adh-source-9-windigo',
    accuracy: 'The July 18 signature block identifies Windigo River as the first recorded signing place of the 1930 journey.'
  },
  'adh-9-fort-severn': {
    name: 'Fort Severn', region: 'Ontario', regionIds: ['CA-ON'],
    source: 'adh-source-9-fort-severn',
    accuracy: 'The July 25 signature list names Fort Severn. The accompanying schedules describe separate lands.'
  },
  'adh-9-winisk': {
    name: 'Winisk', region: 'Ontario', regionIds: ['CA-ON'],
    source: 'adh-source-9-winisk',
    accuracy: 'The July 28 signing took place at the historical post at Winisk. The label refers to the 1930 meeting.'
  },

  // Treaty 10
  'adh-10-canoe-lake': {
    name: 'Île-à-la-Crosse', region: 'Saskatchewan', regionIds: ['CA-SK'],
    source: 'adh-source-10-canoe-lake',
    accuracy: 'McKenna describes returning to Île-à-la-Crosse and meeting the Canoe Lake representatives there the next day.'
  },
  'adh-10-barren-lands': {
    name: 'Lac du Brochet (Brochet)', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-10-barren-lands',
    accuracy: 'The August 19 attestation names Lac du Brochet. Borthwick’s report places the post at the north end of Reindeer Lake.'
  },
  'adh-10-hatchet-lake': {
    name: 'Lac du Brochet (Brochet)', region: 'Manitoba', regionIds: ['CA-MB'],
    source: 'adh-source-10-hatchet-lake',
    accuracy: 'The August 22 adhesion places the Hatchet Lake representatives at the same Reindeer Lake post as the Barren Lands delegation.'
  },

  // Treaty 11
  'adh-11-fort-simpson': {
    name: 'Fort Simpson', region: 'Northwest Territories', regionIds: ['CA-NT'],
    source: 'adh-source-11-fort-simpson',
    accuracy: 'The July 11 signature block uses Simpson. Conroy’s report identifies the post as Fort Simpson.'
  },
  'adh-11-wrigley': {
    name: 'Wrigley', region: 'Northwest Territories', regionIds: ['CA-NT'],
    source: 'adh-source-11-wrigley',
    accuracy: 'The July 13 signatures were taken at Wrigley on the commissioner’s Mackenzie River journey.'
  },
  'adh-11-norman': {
    name: 'Fort Norman', region: 'Northwest Territories', regionIds: ['CA-NT'],
    source: 'adh-source-11-norman',
    accuracy: 'The July 15 subscription uses Norman. Conroy identifies this stop as Fort Norman.'
  },
  'adh-11-good-hope': {
    name: 'Fort Good Hope', region: 'Northwest Territories', regionIds: ['CA-NT'],
    source: 'adh-source-11-good-hope',
    accuracy: 'The signature block at Good Hope identifies the July 21 signing at Fort Good Hope.'
  },
  'adh-11-arctic-red-river': {
    name: 'Arctic Red River', region: 'Northwest Territories', regionIds: ['CA-NT'],
    source: 'adh-source-11-arctic-red-river',
    accuracy: 'The July 26 signature list uses Arctic Red River as the name of the post.'
  },
  'adh-11-mcpherson': {
    name: 'Fort McPherson', region: 'Northwest Territories', regionIds: ['CA-NT'],
    source: 'adh-source-11-mcpherson',
    accuracy: 'The July 28 subscription uses McPherson. The commissioner records his visit to Fort McPherson.'
  },
  'adh-11-rae': {
    name: 'Behchokǫ̀ (Rae)', region: 'Northwest Territories', regionIds: ['CA-NT'],
    source: 'adh-source-tlicho',
    accuracy: 'The treaty uses Rae. A centennial exhibit with Tłı̨chǫ contributors identifies Behchokǫ̀ as the community where Chief Mǫwhì signed.'
  },
  'adh-11-confirmation': {
    name: 'Ottawa', region: 'Ontario', regionIds: ['CA-ON'],
    source: 'adh-source-11-confirmation',
    accuracy: 'The October 22 federal order names Government House in Ottawa. This was a confirmation proceeding, separate from the northern signings.'
  },
  'adh-11-liard': {
    name: 'Fort Liard', region: 'Northwest Territories', regionIds: ['CA-NT'],
    source: 'adh-source-11-liard',
    accuracy: 'The dated instrument and report identify the July 1922 meeting at Fort Liard. The earlier blank heading records no signing.'
  },
}
