/* SAT Reading & Writing: 4 domains, 10 skills.
   Boundaries, Form/Structure/Sense and Transitions are built from sentence templates (new versions every time).
   The passage-based skills use a bank of original, hand-written questions; teachers can add more in the Admin Panel. */
(function () {
  'use strict';
  const { pick, shuffle } = U;
  const P = (passage, prompt) => `<div class="passage">${passage}</div><p class="prompt">${prompt}</p>`;
  const BL = '<span class="blank">______</span>';
  const COMPLETE = 'Which choice completes the text so that it conforms to the conventions of Standard English?';
  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);

  // ---------------- Domains & skills (real SAT order: C&S, I&I, SEC, EOI) ----------------
  [
    { id: 'eoi', section: 'rw', name: 'Expression of Ideas', short: 'Expression' },
    { id: 'sec', section: 'rw', name: 'Standard English Conventions', short: 'Conventions' },
    { id: 'ii', section: 'rw', name: 'Information & Ideas', short: 'Info & Ideas' },
    { id: 'cs', section: 'rw', name: 'Craft & Structure', short: 'Craft' },
  ].forEach((d) => QB.addDomain(d, true));

  // ---------------- Templated: Boundaries ----------------
  const BOUND = {
    // two independent clauses → semicolon
    ic: [
      ['The Atacama Desert in Chile receives almost no', 'rain', 'some', 'weather stations there have never recorded a single drop.'],
      ['Sea otters often wrap themselves in strands of', 'kelp', 'the', 'seaweed keeps them from drifting apart while they sleep.'],
      ['Mount Everest grows a few millimeters each', 'year', 'the', 'collision of two tectonic plates keeps pushing the Himalayas upward.'],
      ['Octopuses have three', 'hearts', 'two', 'pump blood to the gills, and the third pumps it to the rest of the body.'],
      ['The ancient city of Petra was carved directly into sandstone', 'cliffs', 'its', 'most famous building, the Treasury, rises about 40 meters high.'],
      ['Honey found in ancient Egyptian tombs was still edible when archaeologists opened', 'them', 'its', 'low moisture and natural acidity keep bacteria from growing.'],
      ['The first public library funded by taxes in the United States opened in', '1833', 'it', 'was supported by the town of Peterborough rather than by private donors.'],
    ],
    // dependent introductory clause → comma
    intro: [
      ['Although the Brooklyn Bridge was completed in', '1883', 'it', 'remained the longest suspension bridge in the world for two decades.'],
      ['When composer Florence Price premiered her first symphony in', '1933', 'she', 'became the first Black woman to have a work performed by a major American orchestra.'],
      ['Because some species of bamboo can grow nearly a meter in a single', 'day', 'they', 'are among the fastest-growing plants on Earth.'],
      ['After analyzing thousands of hours of whale', 'recordings', 'researchers', 'identified patterns that resemble the structure of human speech.'],
      ['Since the Eiffel Tower is made of iron, which expands in', 'heat', 'the', 'structure grows about 15 centimeters taller on hot summer days.'],
      ['While most birds rely on sight to find', 'food', 'kiwis', 'use nostrils at the tip of their long beaks to smell insects underground.'],
      ['Before the invention of the mechanical', 'clock', 'many', 'towns marked the hours by ringing bells.'],
    ],
    // complete sentence followed by a list → colon
    list: [
      ['The traditional Uzbek dish plov is built on a few essential', 'ingredients', 'rice,', 'carrots, onions, and lamb.'],
      ['Marie Curie won Nobel Prizes in two different', 'sciences', 'physics', 'in 1903 and chemistry in 1911.'],
      ['The museum’s new wing will display artifacts from three ancient', 'civilizations', 'Egypt,', 'Mesopotamia, and the Indus Valley.'],
      ['A healthy coral reef depends on a delicate balance of', 'conditions', 'warm', 'water, clear sunlight, and stable salt levels.'],
      ['Traditional sourdough bread calls for just three', 'ingredients', 'flour,', 'water, and salt.'],
      ['Merchants on the Silk Road traded many goods besides', 'silk', 'spices,', 'paper, glass, and horses.'],
      ['Monarch butterflies cross three countries on their yearly', 'migration', 'Canada,', 'the United States, and Mexico.'],
    ],
    // subject and verb → no punctuation
    sv: [
      ['The researchers who spent three winters studying emperor', 'penguins', 'found', 'that the birds huddle in rotating groups to share warmth.'],
      ['The ancient manuscripts discovered in caves near the Dead', 'Sea', 'include', 'some of the oldest known copies of biblical texts.'],
      ['A recent survey of more than 2,000 high school', 'students', 'suggests', 'that most teenagers sleep less than doctors recommend.'],
      ['The bright blue color of the morpho butterfly’s', 'wings', 'comes', 'not from pigment but from tiny structures that reflect light.'],
      ['The chief engineer of the Golden Gate', 'Bridge', 'was', 'Joseph Strauss, though many others shaped its final design.'],
      ['Every student in the school’s robotics', 'club', 'learns', 'to program, wire, and test a working machine.'],
      ['The tallest of the redwood trees in California’s national', 'parks', 'stands', 'more than 115 meters high.'],
    ],
  };
  const boundQ = (kind) => () => {
    const [before, L, R, after] = pick(BOUND[kind]);
    const opt = { ic: [`${L}; ${R}`, [`${L}, ${R}`, `${L} ${R}`, `${L} and ${R}`]],
      intro: [`${L}, ${R}`, [`${L}; ${R}`, `${L}. ${cap(R)}`, `${L}: ${R}`]],
      list: [`${L}: ${R}`, [`${L}; ${R}`, `${L}. ${cap(R)}`, `${L} ${R}`]],
      sv: [`${L} ${R}`, [`${L}, ${R}`, `${L}; ${R}`, `${L}: ${R}`]] }[kind];
    const why = {
      ic: `“${before} ${L}” is a complete sentence, and “${R} ${after}” is another one. A semicolon can join two independent clauses. A comma alone makes a comma splice, no punctuation makes a run-on, and “and” needs a comma before it to join two independent clauses.`,
      intro: `“${before} ${L}” is a dependent clause that introduces the main clause, so a comma separates them. A semicolon, colon, or period would leave the dependent clause standing alone as a fragment.`,
      list: `“${before} ${L}” is a complete sentence, and what follows is a list that explains it. A colon introduces a list after a complete sentence. A semicolon or period would leave the list as a fragment, and no punctuation runs it into the sentence.`,
      sv: `“${before} ${L}” is the subject and “${R}” is its verb. No punctuation should come between a subject and its verb.`,
    }[kind];
    return { stem: P(`${before} ${BL} ${after}`, COMPLETE), ans: opt[0], dis: opt[1], val: null, mcqOnly: true, exp: why };
  };
  QB.addSkill({ id: 'bound', domain: 'sec', name: 'Boundaries (punctuation)' }, {
    easy: boundQ('intro'), medium: () => boundQ(pick(['ic', 'list']))(), hard: boundQ('sv'),
  });

  // ---------------- Templated: Form, Structure & Sense ----------------
  const FSS = {
    easy: [
      ['Last summer, my sister and I ____ a small vegetable garden behind our school.', 'planted', ['plant', 'will plant', 'are planting'], '“Last summer” places the action in the past, so the past tense “planted” is needed.'],
      ['When the city finally opened its new library, residents praised ____ bright reading rooms and late hours.', 'its', ['their', 'it’s', 'they’re'], 'The pronoun refers to “library,” which is singular, and it shows possession, so “its” is correct. “It’s” means “it is.”'],
      ['Scientists studying the volcano say that it ____ likely to erupt again within the next century.', 'is', ['are', 'were', 'have been'], 'The subject “it” is singular and the sentence describes the present, so “is” is needed.'],
      ['The documentary follows two climbers as ____ attempt to reach the summit of K2 in winter.', 'they', ['it', 'he or she', 'one'], 'The pronoun refers to “two climbers,” which is plural, so “they” is needed.'],
    ],
    medium: [
      ['The flock of geese ____ south every October, flying in a familiar V shape.', 'migrates', ['migrate', 'are migrating', 'have migrated'], '“Flock” is a singular collective noun, and “every October” describes a habit, so the singular present “migrates” is correct.'],
      ['The collection of letters, which historians found in an attic in 2019, ____ new details about the poet’s early life.', 'reveals', ['reveal', 'have revealed', 'are revealing'], 'The subject is the singular “collection,” not “letters,” so the verb must be singular: “reveals.”'],
      ['The number of students taking computer science classes ____ doubled over the past decade.', 'has', ['have', 'are', 'were'], '“The number” is singular (unlike “a number of”), so the singular “has” is correct.'],
      ['Each of the paintings in the exhibit ____ created by an artist under the age of twenty.', 'was', ['were', 'are', 'have been'], 'The subject is “Each,” which is singular. “Of the paintings” does not change that, so “was” is correct.'],
    ],
    hard: [
      ['Neither the coach nor the players ____ expecting the storm that canceled the final match.', 'were', ['was', 'is', 'has been'], 'With “neither … nor,” the verb agrees with the closer subject. “Players” is plural, so “were” is correct.'],
      ['The results of the experiment, along with data from two earlier trials, ____ that the new vaccine is effective.', 'suggest', ['suggests', 'has suggested', 'is suggesting'], 'The subject is “results,” which is plural. The phrase “along with data from two earlier trials” does not change the subject, so “suggest” is correct.'],
      ['By the time the rescue team arrived, the hikers ____ for nearly two days.', 'had waited', ['have waited', 'wait', 'will wait'], 'The waiting happened before another past event (the team arriving), so the past perfect “had waited” is needed.'],
      ['Among the oldest surviving musical instruments ____ a set of flutes carved from bird bones about 40,000 years ago.', 'is', ['are', 'were', 'have been'], 'The sentence is inverted: the subject is “a set of flutes,” and “set” is singular. The present tense matches “surviving,” so “is” is correct.'],
      ['Having studied the ocean for more than fifty years, ____ was not surprised by the new data.', 'the oceanographer Sylvia Earle', ['the new data from the survey', 'Sylvia Earle’s reaction', 'the oceanographer’s report'], 'The opening phrase describes someone who studied the ocean, so that person must come right after the comma. Data, a reaction, or a report cannot study the ocean.'],
    ],
  };
  const fssQ = (diff) => () => {
    const [text, ans, dis, why] = pick(FSS[diff]);
    return { stem: P(text.replace('____', BL), COMPLETE), ans, dis, val: null, mcqOnly: true, exp: why };
  };
  QB.addSkill({ id: 'fss', domain: 'sec', name: 'Form, structure & sense (grammar)' }, { easy: fssQ('easy'), medium: fssQ('medium'), hard: fssQ('hard') }, 'bound');

  // ---------------- Templated: Transitions ----------------
  const REL = {
    contrast: { words: ['However,', 'Nevertheless,', 'In contrast,', 'Still,'], why: 'The second sentence goes against what the first sentence leads you to expect, so a contrast transition is needed.' },
    result: { words: ['Therefore,', 'As a result,', 'Consequently,', 'Thus,'], why: 'The second sentence describes a result of what the first sentence describes, so a cause-and-effect transition is needed.' },
    addition: { words: ['Moreover,', 'Additionally,', 'Furthermore,', 'In addition,'], why: 'The second sentence adds another, separate benefit or point of the same kind, so an addition transition is needed.' },
    example: { words: ['For example,', 'For instance,'], why: 'The second sentence gives a specific example of the general statement in the first, so an example transition is needed.' },
    similar: { words: ['Similarly,', 'Likewise,'], why: 'The second sentence describes something similar to the first, in a different setting, so a similarity transition is needed.' },
  };
  const CLASH = { addition: ['similar', 'example'], similar: ['addition'], example: ['addition'] };
  const TRANS = {
    easy: [
      ['Many people assume that bats are blind.', 'most bat species can see quite well, and some can even see color.', 'contrast'],
      ['The bridge had been weakened by decades of heavy traffic.', 'city officials closed it for repairs.', 'result'],
      ['Some animals use tools to find food.', 'sea otters use rocks to crack open the shells of clams.', 'example'],
      ['The first draft of the novel took the author only six weeks to write.', 'revising it took nearly three years.', 'contrast'],
    ],
    medium: [
      ['The new subway line will cut commuting times for thousands of residents.', 'it is expected to reduce traffic on the city’s busiest roads.', 'addition'],
      ['In Japan, cherry blossom season is celebrated with picnics under the trees.', 'in Washington, D.C., crowds gather each spring to see the city’s cherry trees bloom.', 'similar'],
      ['Arctic sea ice reflects most of the sunlight that hits it, while dark ocean water absorbs it.', 'as the ice melts, the exposed water absorbs more heat, which causes even more melting.', 'result'],
      ['Several modern inventions were discovered by accident.', 'the microwave oven was developed after an engineer noticed that radar equipment had melted a candy bar in his pocket.', 'example'],
      ['Venus is farther from the Sun than Mercury is.', 'Venus is the hotter planet, because its thick atmosphere traps heat.', 'contrast'],
    ],
    hard: [
      ['The theory was supported by several small studies in the 1990s.', 'a much larger study published in 2015 found no evidence for it, and most researchers have since abandoned the idea.', 'contrast'],
      ['The island’s only freshwater source is a small underground aquifer that refills very slowly.', 'residents are required to collect rainwater for washing and gardening.', 'result'],
      ['Mangrove forests protect coastlines by absorbing the energy of storm waves.', 'they store large amounts of carbon in their roots and in the surrounding soil.', 'addition'],
      ['Some desert plants store water in thick, fleshy leaves to survive long droughts.', 'certain desert animals, such as camels, store fat that their bodies can later turn into energy and water.', 'similar'],
      ['Languages often borrow words from one another.', 'English took “algebra” from Arabic and “kindergarten” from German.', 'example'],
    ],
  };
  const transQ = (diff) => () => {
    const [s1, s2, rel] = pick(TRANS[diff]);
    const others = shuffle(Object.keys(REL).filter((r) => r !== rel && !(CLASH[rel] || []).includes(r))).slice(0, 3);
    return {
      stem: P(`${s1} ${BL} ${s2}`, 'Which choice completes the text with the most logical transition?'),
      ans: pick(REL[rel].words), dis: others.map((r) => pick(REL[r].words)), val: null, mcqOnly: true, exp: REL[rel].why,
    };
  };

  // ---------------- Bank skills ----------------
  QB.addSkill({ id: 'words', domain: 'cs', name: 'Words in context' }, null, 'fss');
  QB.addSkill({ id: 'purpose', domain: 'cs', name: 'Text structure & purpose' }, null, 'words');
  QB.addSkill({ id: 'cross', domain: 'cs', name: 'Cross-text connections' }, null, 'purpose');
  QB.addSkill({ id: 'central', domain: 'ii', name: 'Central ideas & details' }, null, 'cross');
  QB.addSkill({ id: 'evidence', domain: 'ii', name: 'Command of evidence' }, null, 'central');
  QB.addSkill({ id: 'infer', domain: 'ii', name: 'Inferences' }, null, 'evidence');
  QB.addSkill({ id: 'trans', domain: 'eoi', name: 'Transitions' }, { easy: transQ('easy'), medium: transQ('medium'), hard: transQ('hard') }, 'infer');
  QB.addSkill({ id: 'synth', domain: 'eoi', name: 'Rhetorical synthesis' }, null, 'trans');
  // addSkill with null gens registers the skill; its questions come from the bank.
  ['words', 'purpose', 'cross', 'central', 'evidence', 'infer', 'synth'].forEach((id) => { delete QB.generators[id]; });

  const B = (skill, list) => QB.addBank(skill, list.map(([difficulty, passage, prompt, ans, dis, exp], i) => ({ id: `rw-${skill}-${i + 1}`, difficulty, stem: P(passage, prompt), ans, dis, exp })));
  const WIC = 'Which choice completes the text with the most logical and precise word or phrase?';
  const MAIN = 'Which choice best states the main idea of the text?';
  const LOGIC = 'Which choice most logically completes the text?';
  const SYN = (goal) => `The student wants to ${goal}. Which choice most effectively uses relevant information from the notes to accomplish this goal?`;
  const notes = (items) => `While researching a topic, a student has taken the following notes:<ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul>`;
  const table = (head, rows) => `<table class="qtable"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

  B('words', [
    ['easy', `In her field notes, ecologist Rosa Mendes describes the hillside after the first spring rain as ${BL}: within days, the brown slopes were covered in poppies, lupines, and new grass.`, WIC,
      'transformed', ['abandoned', 'predictable', 'silent'], 'The colon introduces evidence of a dramatic change (brown slopes covered in flowers), so “transformed” fits.'],
    ['easy', `Although the committee expected the proposal to be controversial, most members found it ${BL}, and it passed with almost no debate.`, WIC,
      'unobjectionable', ['incomprehensible', 'extravagant', 'urgent'], '“Although” signals a contrast with “controversial,” and the proposal passed easily, so members found nothing to object to: “unobjectionable.”'],
    ['medium', `The novelist’s early stories were praised for their ${BL} style: she used short sentences, plain words, and almost no description, leaving readers to imagine the details.`, WIC,
      'spare', ['ornate', 'careless', 'sentimental'], 'Short sentences, plain words, and little description describe a minimal style, so “spare” is precise. “Ornate” means the opposite.'],
    ['medium', `Some historians argue that the printing press did not cause a sudden revolution in reading; rather, its effects were ${BL}, unfolding slowly over several generations.`, WIC,
      'incremental', ['immediate', 'negligible', 'reversible'], '“Rather” contrasts with “sudden,” and the effects “unfolded slowly,” so “incremental” (happening in small steps) is correct. “Negligible” would mean there were almost no effects.'],
    ['medium', 'Predators such as wolves can keep deer populations in <b>check</b>; without them, deer may overgraze young trees and change the shape of an entire forest.', 'As used in the text, what does the word “check” most nearly mean?',
      'restraint', ['inspection', 'payment', 'pattern'], 'Wolves limit how large deer populations grow; without wolves the deer overgraze. “In check” means under restraint.'],
    ['hard', `The economist’s forecast was ${BL}: she acknowledged that interest rates might rise, fall, or stay flat, and she declined to say which outcome was most likely.`, WIC,
      'equivocal', ['emphatic', 'erroneous', 'optimistic'], 'She allowed every possibility and refused to commit, which is what “equivocal” means. Nothing shows the forecast was wrong (“erroneous”) or forceful (“emphatic”).'],
    ['hard', `Critics who dismissed the architect’s glass pavilion as a passing novelty were ${BL} when, decades later, its design had been imitated by museums around the world.`, WIC,
      'confounded', ['vindicated', 'consulted', 'encouraged'], 'The critics predicted the design would fade, but it became widely imitated, so they were proven wrong, or “confounded.” “Vindicated” would mean they were proven right.'],
  ]);

  B('purpose', [
    ['easy', 'Honeybees share the location of food through a movement called the “waggle dance.” A bee that has found flowers moves in a figure-eight pattern, and the angle of its dance shows other bees which direction to fly relative to the sun.', 'Which choice best describes the function of the second sentence in the overall structure of the text?',
      'It explains how the behavior introduced in the first sentence works.', ['It presents a challenge to the claim made in the first sentence.', 'It describes an exception to the behavior introduced in the first sentence.', 'It offers a historical example of a scientific discovery.'], 'The first sentence names the waggle dance; the second explains the mechanics of it (the figure-eight and the angle).'],
    ['easy', 'Researchers attached small cameras to sea turtles to record what the turtles ate. The footage showed that the turtles often ate jellyfish, which scientists had previously believed made up only a small part of their diet.', 'Which choice best describes the function of the second sentence in the overall structure of the text?',
      'It presents a finding produced by the method described in the first sentence.', ['It explains why the researchers chose to study sea turtles.', 'It questions the reliability of the cameras described in the first sentence.', 'It describes a problem that prevented the researchers from completing their study.'], 'The first sentence describes the method (cameras); the second reports what that method revealed.'],
    ['medium', 'For decades, scientists assumed that octopuses, which live only a year or two, had little use for learning. Recent experiments complicate that view: octopuses in laboratory tanks quickly learned to open jars, and some learned simply by watching other octopuses do it.', 'Which choice best describes the main purpose of the text?',
      'To describe evidence that challenges a long-held assumption about octopuses', ['To explain why octopuses live for only a short time', 'To compare octopuses raised in laboratories with octopuses in the wild', 'To argue that jars are the best tools for studying animal intelligence'], 'The text states an old assumption and then presents experiments that “complicate that view.”'],
    ['medium', 'The following text is from a short story. Mrs. Hale stood at the window for a long time. The street below was empty, but she kept watching it, <b>as if the empty road might change its mind and bring someone home</b>.', 'Which choice best describes the function of the bolded portion in the text as a whole?',
      'It suggests that Mrs. Hale is hoping for someone’s return.', ['It indicates that the street is usually crowded.', 'It reveals that Mrs. Hale dislikes her neighbors.', 'It describes a sudden change in the weather.'], 'Watching an empty road as though it might “bring someone home” shows that she is waiting and hoping for someone.'],
    ['medium', 'Some critics read the painter’s late works, with their thick, uneven brushstrokes, as signs of failing eyesight. But letters she wrote at the time describe in detail her decision to abandon fine lines in favor of texture. The paintings, these letters suggest, were not accidents of age but deliberate experiments.', 'Which choice best describes the main purpose of the text?',
      'To use the painter’s own writing to challenge an interpretation of her later work', ['To explain how poor eyesight affects a painter’s technique', 'To describe several common painting techniques', 'To argue that critics should not use letters as evidence'], 'The text presents the critics’ reading and then uses the painter’s letters to argue against it.'],
    ['hard', 'Many accounts credit a single inventor with the telephone. Yet patent records show that several engineers in different countries were developing similar devices at the same time, often unaware of one another. The story of a lone genius, in other words, may reflect how we like to tell history more than how invention usually happens.', 'Which choice best describes the overall structure of the text?',
      'It presents a common belief, offers evidence that complicates it, and then draws a broader conclusion.', ['It describes an invention, explains how it works, and predicts its future.', 'It compares two inventors and argues that one deserves more credit.', 'It summarizes a debate between historians and declines to take a position.'], 'Sentence 1: common belief. Sentence 2: patent evidence that complicates it. Sentence 3: a broader point about how history is told.'],
  ]);

  B('cross', [
    ['medium', '<b>Text 1</b><br>Some nutrition researchers argue that breakfast is the most important meal of the day. They point to studies in which children who ate breakfast scored higher on morning tests.<br><br><b>Text 2</b><br>Studies linking breakfast to better test scores often fail to account for other factors. Children who eat breakfast may also sleep more and have more stable routines at home, and any of these could explain the higher scores.', 'Based on the texts, how would the author of Text 2 most likely respond to the researchers in Text 1?',
      'By arguing that the studies they cite may not show that breakfast itself causes higher scores', ['By agreeing that breakfast is the most important meal of the day', 'By claiming that children should not take tests in the morning', 'By suggesting that sleep has no effect on school performance'], 'Text 2 says other factors (sleep, routines) could explain the results, so the studies do not prove that breakfast is the cause.'],
    ['medium', '<b>Text 1</b><br>Many teachers believe that taking notes by hand helps students remember lectures better than typing does, because writing by hand forces students to summarize instead of copying word for word.<br><br><b>Text 2</b><br>In a 2021 study, students who typed their notes but were told to summarize in their own words remembered just as much as students who wrote by hand.', 'Based on the texts, what would the author of Text 2 most likely say about the explanation in Text 1?',
      'Summarizing, rather than handwriting itself, may be what improves memory.', ['Typing always leads to better memory than handwriting.', 'Lectures should be recorded instead of taken down in notes.', 'Handwriting makes learning slower and less effective.'], 'Typists who summarized did as well as hand-writers, which points to summarizing as the real cause.'],
    ['hard', '<b>Text 1</b><br>The decline of birds in North American cities is driven mainly by habitat loss: as green spaces are paved over, birds lose places to nest and feed.<br><br><b>Text 2</b><br>Habitat loss matters, but recent estimates suggest that collisions with glass windows kill hundreds of millions of birds each year in the United States alone, a toll that restoring habitat cannot address on its own.', 'Which choice best describes how Text 2 relates to Text 1?',
      'It accepts the factor discussed in Text 1 but argues that another factor also requires attention.', ['It rejects the idea that bird populations are declining.', 'It gives an example that supports Text 1’s claim that habitat loss is the only cause.', 'It argues that windows help protect birds in cities.'], '“Habitat loss matters, but …” accepts Text 1’s point and then adds window collisions as another major cause.'],
    ['hard', '<b>Text 1</b><br>The 1920s are often called the “Jazz Age,” as if everyone listened to jazz. In fact, record sales show that sentimental ballads outsold jazz for most of the decade.<br><br><b>Text 2</b><br>Record sales capture what people bought to play at home, but jazz spread mainly through live performances and radio, neither of which sales figures measure.', 'Based on the texts, how would the author of Text 2 most likely respond to the evidence in Text 1?',
      'By suggesting that record sales may underestimate how widely people heard jazz', ['By agreeing that jazz was unpopular in the 1920s', 'By arguing that ballads were played on the radio more often than jazz', 'By claiming that the 1920s should not be called the Jazz Age'], 'Text 2 says sales miss live shows and radio, the main ways jazz spread, so sales data undercount jazz listening.'],
  ]);

  B('central', [
    ['easy', 'City gardens do more than provide fresh vegetables. In many neighborhoods, community gardens have become places where neighbors meet, older residents teach younger ones, and people who might never otherwise talk share tools and advice.', MAIN,
      'Community gardens can strengthen relationships among neighbors.', ['City gardens produce more vegetables than farms do.', 'Older residents prefer gardening to other hobbies.', 'Gardening tools are too expensive for most families.'], 'The text says gardens do “more than” grow food and lists social benefits: meeting, teaching, and sharing.'],
    ['easy', 'Teodor had played the violin for twenty years, but on the night of the competition his hands shook so badly that he nearly dropped the bow. Then he heard the first notes of the orchestra, and the familiar music took over, carrying him through the piece as it always had.', MAIN,
      'Despite his nerves, Teodor’s long experience allows him to perform.', ['Teodor decides to give up the violin after the competition.', 'The orchestra plays poorly during the competition.', 'Teodor has never performed in front of an audience before.'], 'He is nervous, but the music he has played for twenty years “carried him through.”'],
    ['medium', 'Glaciers are often described as rivers of ice, and the comparison is apt. Although they move too slowly to see, glaciers flow downhill under their own weight, carve valleys as they go, and carry rocks and soil far from where they started.', MAIN,
      'Despite their slow movement, glaciers behave in several ways like rivers.', ['Glaciers move faster than most rivers.', 'Most rivers are formed from melting glaciers.', 'The valleys carved by glaciers contain no rocks or soil.'], 'The text agrees with the river comparison and lists ways glaciers act like rivers.'],
    ['medium', 'When Medellín, Colombia, built cable cars linking hillside neighborhoods to its metro system in 2004, the goal was simply to shorten commutes. Studies since then suggest broader effects: residents near the new lines gained access to more jobs, and some areas saw declines in crime.', MAIN,
      'A transportation project in Medellín appears to have had benefits beyond its original purpose.', ['Cable cars are cheaper to build than metro lines.', 'Medellín’s metro system was first built in 2004.', 'Commuting times in Medellín did not change after 2004.'], 'The goal was shorter commutes, but studies found “broader effects”: jobs and lower crime.'],
    ['hard', 'Linguists once assumed that languages with complex grammar would simplify over time as more people learned them. But a survey of hundreds of languages found no such pattern: some widely spoken languages have become simpler, while others have kept or even added grammatical complexity. The forces shaping grammar, the survey’s authors conclude, are more varied than the old assumption allowed.', MAIN,
      'Evidence from many languages does not support a single, simple rule about how grammar changes.', ['Widely spoken languages always become simpler over time.', 'The grammar of most languages never changes.', 'Linguists have stopped studying how grammar develops.'], 'The survey found no consistent pattern, so the old one-rule assumption is too simple.'],
    ['hard', 'Nadia had always believed that her grandmother’s garden grew by itself, that the roses simply arrived each June. Only after her grandmother moved away, and the beds filled with weeds in a single summer, did Nadia understand how many hours of quiet work had been hidden behind all that apparent ease.', MAIN,
      'Nadia comes to recognize the effort behind something she had taken for granted.', ['Nadia’s grandmother never enjoyed working in the garden.', 'Roses bloom every June without any care.', 'Nadia decides to sell her grandmother’s garden.'], 'Nadia thought the garden “grew by itself” and later realizes the hidden work behind it.'],
  ]);

  B('evidence', [
    ['easy', 'In a speech, an environmental activist argued that small daily actions can add up to large effects.', 'Which quotation from the speech most effectively illustrates the activist’s claim?',
      '“If every household in this city replaced one light bulb, we would save enough energy to power a small town.”', ['“Our city was founded more than a century and a half ago.”', '“Many people in this city enjoy walking in the park on weekends.”', '“Last winter was colder than usual across much of the region.”'], 'Replacing one bulb is a small action; powering a town is a large effect. That matches the claim exactly.'],
    ['medium', 'A student claims that in the poem “Harbor Light,” the speaker uses the image of the sea to express a feeling of freedom.', 'Which quotation from the poem most effectively illustrates the student’s claim?',
      '“Out where the sea runs wide and has no wall, / I felt my narrow days come loose and fall.”', ['“The harbor clock struck six above the docks.”', '“My mother kept the shells inside a jar.”', '“The fishermen argued over the price of nets.”'], 'The open sea “has no wall” and the speaker’s “narrow days come loose”: the sea is linked to release and freedom.'],
    ['medium', `A researcher surveyed commuters in four cities about how they travel to work. ${table(['City', 'Share who bike to work'], [['Amsterdam', '38%'], ['Copenhagen', '49%'], ['Portland', '6%'], ['Minneapolis', '4%']])}The researcher claims that cycling to work is far more common in the two European cities in the survey than in the two US cities.`, 'Which choice best describes data from the table that support the researcher’s claim?',
      'Amsterdam (38%) and Copenhagen (49%) both have much higher shares than Portland (6%) and Minneapolis (4%).', ['Copenhagen has a higher share than Amsterdam.', 'Portland has a higher share than Minneapolis.', 'Minneapolis has the lowest share of the four cities.'], 'The claim compares the European cities with the US cities, so the answer must compare both pairs.'],
    ['hard', `Researchers recorded average nightly sleep for two groups of teenagers. ${table(['School start time', 'School nights', 'Weekends'], [['7:30 a.m.', '6.8 hours', '8.9 hours'], ['8:45 a.m.', '7.6 hours', '8.6 hours']])}The researchers concluded that a later school start time is associated with a smaller gap between school-night and weekend sleep.`, 'Which choice best describes data from the table that support the researchers’ conclusion?',
      'The 8:45 a.m. group’s gap (1.0 hour) is smaller than the 7:30 a.m. group’s gap (2.1 hours).', ['The 7:30 a.m. group slept 8.9 hours on weekends.', 'Both groups slept more on weekends than on school nights.', 'The 8:45 a.m. group slept 7.6 hours on school nights.'], 'The conclusion is about the gap. 8.6 − 7.6 = 1.0 and 8.9 − 6.8 = 2.1, so the later-start group has the smaller gap.'],
    ['hard', 'Biologist Mei Tanaka hypothesizes that a species of desert lizard changes color mainly to control its body temperature rather than to hide from predators.', 'Which finding, if true, would most directly support Tanaka’s hypothesis?',
      'The lizards turn darker in the cool early morning and lighter in the afternoon heat, even when no predators are nearby.', ['The lizards are often hunted by hawks and snakes.', 'The lizards usually live in small groups.', 'The lizards are most active during the middle of the day.'], 'Dark colors absorb heat and light colors reflect it. Changing with temperature, even with no predators around, points to temperature control.'],
    ['hard', 'Economist Ama Owusu claims that farmers in a region switched to a new drought-resistant maize mainly because of a government program that gave out free seeds.', 'Which finding, if true, would most directly weaken Owusu’s claim?',
      'Most farmers in the region had already switched to the new maize before the seed program began.', ['The new maize grows well in dry conditions.', 'The government spent a large amount of money on the program.', 'Farmers in the region grow several other crops besides maize.'], 'If farmers switched before the program existed, the program cannot be the main reason they switched.'],
  ]);

  B('infer', [
    ['easy', `Plants that grow in deep shade often have larger, thinner leaves than plants of the same species growing in full sun. Because a larger leaf surface can capture more of the little light available, these leaves most likely ${BL}`, LOGIC,
      'help shaded plants make the most of scarce sunlight.', ['stop the plants from growing taller.', 'make the plants easier for animals to find.', 'develop because the plants receive too much sunlight.'], 'Larger leaves capture more light, which helps when light is limited.'],
    ['medium', `Archaeologists found traces of milk fats in pottery at a 4,000-year-old site, even though the site contained almost no bones of cattle, sheep, or goats. One explanation is that the site’s residents did not raise these animals themselves but ${BL}`, LOGIC,
      'obtained milk products by trading with nearby herding communities.', ['did not eat or drink any dairy products.', 'used the pots only for storing water.', 'raised large herds of cattle at the site.'], 'There was milk but no herd animals, so the milk most likely came from somewhere else, for example through trade.'],
    ['medium', `In a coastal wetland, researchers found far less marsh grass in areas where crabs had been overharvested than in areas with healthy crab populations. Because the crabs eat snails that feed on marsh grass, the researchers concluded that ${BL}`, LOGIC,
      'losing the crabs allowed snail numbers to grow, which reduced the marsh grass.', ['crabs feed directly on marsh grass.', 'snails help protect marsh grass from damage.', 'marsh grass grows best when no animals are present.'], 'Fewer crabs means fewer snails eaten, so more snails, and more snails eat more grass.'],
    ['medium', `Most species of fig tree can be pollinated by only one species of tiny wasp, and that wasp can reproduce only inside the figs of that tree species. Because of this dependence, scientists expect that if a fig species disappeared from a region, ${BL}`, LOGIC,
      'its pollinating wasp would likely disappear from that region as well.', ['other wasp species would begin to pollinate it.', 'the wasp population in that region would grow.', 'fig trees in other regions would also die out.'], 'The wasp can only reproduce inside that fig, so without the fig it cannot survive there.'],
    ['hard', `A novelist published her first five books under a man’s name and revealed her identity only after the fifth became a bestseller. Reviews of the earlier books rarely commented on the author’s background, but after the reveal, several critics reread them as “unmistakably feminine.” This shift suggests that ${BL}`, LOGIC,
      'critics’ readings were shaped by what they knew about the author rather than by the texts alone.', ['the books were rewritten after the author revealed her identity.', 'the author chose her pen name at random.', 'critics disliked the fifth book more than the others.'], 'The texts did not change; only the critics’ knowledge changed, and so did their readings.'],
    ['hard', `Early maps of North America’s Pacific coast often showed California as an island, an error that lasted for more than a century even after explorers had sailed around the Gulf of California. Historians blame the error’s persistence partly on mapmakers’ habit of copying older maps instead of consulting new reports, which suggests that ${BL}`, LOGIC,
      'a map’s accuracy could depend more on its sources than on the latest exploration.', ['explorers never actually reached California.', 'California was an island until the 1700s.', 'mapmakers rarely copied one another’s work.'], 'Copying old maps kept the error alive despite new evidence, so accuracy depended on the sources used.'],
  ]);

  B('synth', [
    ['easy', notes(['The axolotl is a salamander native to Mexico.', 'It can regrow lost limbs.', 'It is critically endangered in the wild.']), SYN('highlight a threat facing the axolotl'),
      'The axolotl, a salamander native to Mexico, is critically endangered in the wild.', ['The axolotl is able to regrow its lost limbs.', 'The axolotl is a type of salamander.', 'Salamanders are found in many countries.'], 'Only “critically endangered” describes a threat.'],
    ['easy', notes(['The Great Barrier Reef lies off the coast of Australia.', 'It is the world’s largest coral reef system.', 'It stretches about 2,300 kilometers.']), SYN('emphasize the size of the Great Barrier Reef'),
      'The Great Barrier Reef, the world’s largest coral reef system, stretches about 2,300 kilometers.', ['The Great Barrier Reef lies off the coast of Australia.', 'Coral reefs are found in many oceans.', 'Australia has a very long coastline.'], 'Only this choice uses both size details: “largest” and “2,300 kilometers.”'],
    ['medium', notes(['Wangari Maathai was a Kenyan environmental activist.', 'In 1977, she founded the Green Belt Movement.', 'The movement has planted more than 50 million trees.', 'In 2004, she became the first African woman to win the Nobel Peace Prize.']), SYN('introduce Wangari Maathai to an audience unfamiliar with her'),
      'Wangari Maathai, a Kenyan environmental activist, founded the Green Belt Movement in 1977.', ['The Green Belt Movement has planted more than 50 million trees.', 'In 2004, she won the Nobel Peace Prize.', 'The movement began in 1977 and continues today.'], 'An introduction should say who she is. Only this choice names her and identifies her as a Kenyan activist.'],
    ['medium', notes(['The Hubble Space Telescope launched in 1990.', 'Hubble observes mainly visible and ultraviolet light.', 'The James Webb Space Telescope launched in 2021.', 'Webb observes mainly infrared light, which can pass through clouds of dust.']), SYN('contrast the types of light the two telescopes observe'),
      'While Hubble observes mainly visible and ultraviolet light, Webb observes mainly infrared light.', ['Hubble launched in 1990, and Webb launched in 2021.', 'Infrared light can pass through clouds of dust.', 'Both Hubble and Webb are telescopes in space.'], 'Only this choice compares the light each telescope observes, using “while” to show the contrast.'],
    ['medium', notes(['Mansa Musa ruled the Mali Empire in the 1300s.', 'On his pilgrimage to Mecca in 1324, he gave away so much gold that its value in Cairo fell for years.', 'Under his rule, Timbuktu became a center of learning.']), SYN('emphasize the economic impact of Mansa Musa’s pilgrimage'),
      'Mansa Musa gave away so much gold on his 1324 pilgrimage that its value in Cairo fell for years.', ['Mansa Musa ruled the Mali Empire in the 1300s.', 'Under Mansa Musa, Timbuktu became a center of learning.', 'Mansa Musa traveled to Mecca in 1324.'], 'The fall in gold’s value is the economic impact; the other choices do not mention it.'],
    ['hard', notes(['Tardigrades are tiny animals about 0.5 millimeters long.', 'They can survive temperatures close to absolute zero.', 'They can survive the vacuum of space.', 'In 2007, tardigrades were sent into orbit, and many survived the trip.']), SYN('present the 2007 experiment as evidence of how tough tardigrades are'),
      'Showing just how tough they are, many tardigrades survived after being sent into orbit in 2007.', ['In 2007, tardigrades were sent into orbit.', 'Tardigrades are tiny animals about 0.5 millimeters long.', 'Tardigrades can survive temperatures close to absolute zero.'], 'The goal needs both the 2007 experiment and the idea of toughness. Choice “In 2007 …” mentions the trip but not that they survived or what it shows.'],
  ]);
})();
