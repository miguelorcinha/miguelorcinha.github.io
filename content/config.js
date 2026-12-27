/* ==========================================================================
   SITE CONTENT: edit this file to change the text on the website.
   Publications and talks are read automatically from the .bib files in bib/.
   Only entries whose `keywords` contain ORCINHA are shown.
   ========================================================================== */

window.SITE = {
  name: "Miguel Reis Orcinha",
  role: "Astroparticle physicist",   // shown above your affiliations on the home page

  // The big headline on the home page. \n starts a new line.
  headline: "Researching how the Sun\nshapes the cosmic rays\nthat reach Earth.",

  // The sentence under the headline.
  lead: "Using more than a decade of AMS-02 data from the International Space Station, I measure, model and forecast how the cosmic-ray flux changes with solar activity.",

  // Affiliations, next to the lead and under the photo on the About page.
  affiliations: [
    "Postdoc, INFN Perugia",
    "Member, AMS-02 Collaboration",
    "PhD, IST Lisbon"
  ],

  cv: "files/cv_morcinha_20261112.pdf",

  // Visitor counting with Cloudflare Web Analytics (free, no cookies).
  // Paste the token from your Cloudflare snippet here, the part after "token":
  // Leave it "" to turn counting off. See README.md, "Visitor statistics".
  analyticsToken: "dd521d0df0444920956e482cd95de6d5",

  // Profile links shown in the footer and the contact section. Leave url empty to hide one.
  links: [
    { label: "Google Scholar", url: "https://scholar.google.com/citations?user=Xp7cCeIAAAAJ" },
    { label: "INSPIRE-HEP",    url: "https://inspirehep.net/literature?sort=mostrecent&size=25&page=1&q=orcinha" },
    { label: "ORCID",          url: "https://orcid.org/0000-0003-1874-2144" },
    { label: "GitHub",         url: "https://github.com/miguelorcinha" },
    { label: "LinkedIn",       url: "https://www.linkedin.com/in/miguel-reis-orcinha" },
    { label: "AMS profile",    url: "https://ams02.space/collaboration/collaborator/miguel-reis-orcinha" }
  ],
  // Email, split in two so spam bots that scan the site's files don't find it.
  // The page joins the parts with "@" when it loads. Leave both "" to hide.
  email: ["miguel.reis.orcinha", "cern.ch"],

  // The About page (about.html, linked as "About" in the top bar).
  // Each string in `paragraphs` becomes one paragraph.
  about: {
    photo: "images/portrait.jpg",
    paragraphs: [
      "Every second, particles from far beyond the Solar System arrive near Earth after a long journey through the Galaxy. The last stretch of that journey, through the Sun's heliosphere and Earth's magnetic field, changes how many of them reach us, and working out how and why is what gets me excited about physics.",
      "I have been a member of the Alpha Magnetic Spectrometer (AMS) Collaboration since 2013, working with data from AMS-02, a particle detector on the International Space Station that has recorded more than 260 billion cosmic rays since 2011. During my PhD in Lisbon I worked on the analysis of its proton fluxes, from selecting the protons from all other particles and measuring the detector and selection efficiencies, to working out, for every second of the orbit, which ones Earth's magnetic field lets through, and unfolding the detector effects.",
      "With Fourier, wavelet and Hilbert methods I study how the cosmic-ray flux responds to solar activity. In 2017 we showed that it lags solar activity by about eight months, and our newest, still preliminary, results suggest that the lag of protons and helium and the lag of antiprotons evolve in opposite directions, which points to a dependence on the particle's charge. Since 2023 I have been in Perugia, where we model how cosmic rays travel through the heliosphere. Our latest model, [PgLis](https://pypi.org/project/pglis/), reproduces the flux of every nucleus from hydrogen to nickel over more than 30 years and is available as a Python package.",
      "I am currently computing the geomagnetic cutoff over the whole sky along any orbit, including Earth's magnetic shadow, and combining it with our models to estimate the radiation dose received by astronauts and instruments, which we compare with measurements from the CRaTER detector orbiting the Moon.",
      "I believe that sharing knowledge and teaching the next generation of physicists is a key part of doing research. I taught Computational Physics at Instituto Superior Técnico in Lisbon for six semesters, and I now co-supervise PhD and master's students in Perugia and Lisbon."
    ]
  },

  /* Research topics. Each one becomes a block on the home page.
     - tab: the short name, used on the block, the filters and the tags.
     - text: \n starts a new paragraph.
     - figure: path to an image (e.g. "images/research/modulation.png"); leave "" for no figure.
     - figureOnDark: optional version with white axes and no background, used when the block is dark (the second one).
     - keywords: words in a paper title that put it in this topic automatically.
     - include / exclude: bib keys to force into or out of this topic. */
  topics: {
    modulation: {
      tab: "Solar modulation",
      title: "Modelling the solar modulation of cosmic rays",
      text: "How does the heliosphere reshape the spectrum of galactic cosmic rays? As they travel towards Earth, cosmic rays are pushed outwards by the solar wind, diffuse and drift in its magnetic field, and lose energy as the wind expands. This lowers their flux, mostly at low energies, by an amount that changes with solar activity.\nTo describe these processes, I develop numerical solutions of the Parker transport equation and data-driven models such as [PgLis](https://pypi.org/project/pglis/), constrained by AMS-02 proton, helium and antiparticle fluxes, and use them for long-term flux and dose-rate forecasts.",
      figure: "images/research/fig8_light.webp",
      caption: "PgLis compared with proton and helium fluxes from AMS-02, PAMELA, BESS and SOHO, 1995–2024. From Pelosi et al., Phys. Rev. D 114, 063005 (2026).",
      keywords: ["model", "transport", "diffusion", "forecast", "pglis", "modulation index", "simulation", "heliospheric modulation"],
      include: [],
      exclude: []
    },
    variability: {
      tab: "Time variability",
      title: "Time variability of the galactic cosmic-ray flux",
      text: "The solar wind carries the Sun's magnetic field through the heliosphere, where it scatters cosmic rays and slows their way in. Their flux therefore follows the 11-year solar cycle in reverse, falling when the Sun is more active, with a delay of several months. On shorter scales it also varies as the Sun rotates, with periods of about 27, 13.5 and 9 days.\nI measure the time lag, its dependence on rigidity and solar cycle, and the periodicities in daily fluxes, using cross-correlation and spectral analysis.",
      figure: "images/research/wavelet_p_daily_inverted_light.webp",
      figureOnDark: "images/research/wavelet_p_daily_inverted.webp",
      caption: "Wavelet power of the AMS-02 daily proton flux in three rigidity bins, 2016–2017, with the 27-, 13.5- and 9-day periods marked.",
      keywords: ["time lag", "time-lag", "variab", "periodic", "temporal", "daily", "time structure", "solar cycle", "cross-correlation", "hourly"],
      include: [],
      exclude: []
    },
    ams: {
      tab: "AMS fluxes",
      title: "AMS-02 flux measurements",
      text: "AMS-02 is a particle detector that has been measuring cosmic rays from orbit since 2011. A flux tells us how many particles of a given type arrive per unit of area, solid angle, time and rigidity, which is their momentum divided by their charge. To obtain it, we count the particles identified by AMS-02 and correct for the exposure time and for the acceptance and efficiencies of the detector.\nI work on the time-resolved fluxes measured by AMS-02, installed on the International Space Station, including proton fluxes and solar energetic particle (SEP) events.",
      figure: "images/research/comparison_e_p_light.webp",
      caption: "AMS-02 daily positron and proton fluxes at 1.00–1.71 GV, 2011–2021, and how closely they track each other.",
      keywords: ["ams", "alpha magnetic", "proton", "helium"],   // AMS Collaboration papers are always in this topic
      alsoFrom: ["variability"],   // every Time variability paper is also tagged AMS fluxes
      include: [],
      exclude: ["Vaisanen2026"]   // neutron-monitor paper, not AMS data
    },
    cutoff: {
      tab: "Geomagnetic cutoff",
      title: "The geomagnetic cutoff and Earth's magnetic shadow",
      text: "Earth's magnetic field shields low Earth orbit: at each position and arrival direction, only particles above a cutoff rigidity get through. I compute this cutoff over the whole sky along any orbit, including Earth's magnetic shadow, the directions whose curved paths run into the planet. Along the orbit of the International Space Station from 1998 to 2026, the magnetic shadow raises the daily median cutoff by 9%. The results feed the exposure time of AMS flux measurements and estimates of the radiation dose in orbit.",
      figure: "images/research/traced_cutoff_clear.webp",
      caption: "Traced proton cutoff at 408 km over the sky. Light red marks the magnetic shadow. From Orcinha et al., in preparation.",
      keywords: ["cutoff", "geomagnetic", "magnetic shadow", "transfer function"],
      include: ["orcinha2025_ecrsarxiv", "Pelosi2026"],   // ECRS 2024 proceeding and the PgLis paper
      exclude: []
    }
  },

  // How many recent papers the home page shows.
  recentShown: 4
};
