# Story queue

The daily story run takes 2 rows a day (3 until 2026-11-30). Rules:

- **Mix every day:** no two stories with the same theme on one day, and at least 1 original story (with the name swap). Holiday rows go first when the holiday is 3 to 30 days away.
- **Classics** (`classic: <source>`) are retold in our own words from public domain tales only (published before 1929, or traditional folk tales). Never use film versions, their songs, character designs or added characters. Set `type: "classic"` and `retoldFrom`.
- Run `python3 scripts/dupes.py "<title>"` and check `src/content/stories/` before writing. After publishing change `todo` to `done YYYY-MM-DD`. When fewer than 30 rows are `todo`, add 30 new rows across all themes.

| # | Status | Slug | Theme | Type | Level | Idea and value add |
|---|---|---|---|---|---|---|
| 0 | done 2026-11-24 | maya-thankful-leaf-garland | Holiday Stories | original | Early reader | Thankful garland, Thanksgiving |
| 1 | done 2026-11-25 | the-tortoise-and-the-hare | Classic Tales | classic: Aesop's Fables | Early reader | Slow and steady wins; talk about not giving up |
| 2 | done 2026-11-26 | the-lion-and-the-mouse | Classic Tales | classic: Aesop's Fables | Read aloud | Small friends can help in big ways |
| 3 | done 2026-11-30 | the-ant-and-the-grasshopper | Classic Tales | classic: Aesop's Fables | Early reader | Planning ahead and hard work |
| 4 | done 2026-12-01 | the-boy-who-cried-wolf | Classic Tales | classic: Aesop's Fables | Early reader | Why telling the truth matters |
| 5 | done 2026-12-02 | the-crow-and-the-pitcher | Classic Tales | classic: Aesop's Fables | Read aloud | Thinking smart to solve a problem, with a water and pebbles try-it activity |
| 6 | done 2026-12-03 | the-town-mouse-and-the-country-mouse | Classic Tales | classic: Aesop's Fables | Early reader | Being happy with what you have |
| 7 | done 2026-12-04 | the-north-wind-and-the-sun | Classic Tales | classic: Aesop's Fables | Early reader | Kindness works better than force |
| 8 | done 2026-12-06 | the-fox-and-the-grapes | Classic Tales | classic: Aesop's Fables | Read aloud | Being honest about disappointment |
| 9 | done 2026-12-07 | the-monkey-and-the-crocodile | Classic Tales | classic: Jataka Tales (Babbitt 1912; same tale is in the Panchatantra) | Early reader | Quick thinking and true friendship |
| 10 | done 2026-12-08 | the-clever-rabbit-and-the-lion | Classic Tales | classic: Panchatantra (read from the Hitopadesa version, Wiggin and Smith 1922) | Early reader | Brains over strength |
| 11 | done 2026-12-09 | the-talkative-tortoise | Classic Tales | classic: Jataka Tales (Jacobs, Indian Fairy Tales 1892; same tale is in the Panchatantra) | Early reader | Knowing when to stay quiet |
| 12 | done 2026-12-10 | the-blue-jackal | Classic Tales | classic: Panchatantra | Confident reader | Being yourself |
| 13 | done 2026-12-12 | the-monkey-king-bridge | Classic Tales | classic: Jataka Tales | Confident reader | A leader who cares for others |
| 14 | done 2026-12-11 | the-elves-and-the-shoemaker | Classic Tales | classic: Brothers Grimm | Early reader | Gratitude and giving back |
| 15 | done 2026-12-14 | the-ugly-duckling | Classic Tales | classic: Hans Christian Andersen | Early reader | Everyone grows in their own time |
| 16 | done 2026-12-15 | the-emperors-new-clothes | Classic Tales | classic: Hans Christian Andersen | Confident reader | Speaking up honestly |
| 17 | done 2026-12-16 | birbal-and-the-crows | Classic Tales | classic: Akbar and Birbal folk tales | Confident reader | Clever answers and good humor |
| 18 | done 2026-12-17 | tenali-rama-and-the-thieves | Classic Tales | classic: Tenali Rama folk tales | Confident reader | Smart thinking to stay safe |
| 19 | done 2026-11-25 | mowgli-joins-the-wolf-pack | Jungle Tales | classic: Rudyard Kipling, The Jungle Book (1894) | Confident reader | Belonging and family, told gently; our own character designs only |
| 20 | done 2026-11-26 | mowgli-learns-the-jungle-law | Jungle Tales | classic: Rudyard Kipling, The Jungle Book (1894) | Confident reader | Listening to teachers and following good rules |
| 21 | done 2026-11-30 | toomai-of-the-elephants | Jungle Tales | classic: Rudyard Kipling, The Jungle Book (1894) | Confident reader | Courage and caring for animals |
| 22 | done 2026-12-18 | how-the-elephant-got-its-trunk | Jungle Tales | classic: Rudyard Kipling, Just So Stories (1902) | Early reader | Curiosity and asking questions |
| 23 | done 2026-12-19 | how-the-camel-got-its-hump | Jungle Tales | classic: Rudyard Kipling, Just So Stories (1902) | Early reader | Why everyone should help with the work |
| 24 | done 2026-12-21 | how-the-leopard-got-its-spots | Jungle Tales | classic: Rudyard Kipling, Just So Stories (1902) | Confident reader | Animal camouflage, with facts from a zoo source |
| 25 | done 2026-12-01 | leo-and-the-sparkly-teeth | Good Habits | original | Read aloud | Brushing twice a day, AAP tooth care facts |
| 26 | done 2026-12-03 | mia-and-the-messy-room | Good Habits | original | Early reader | Tidying up in small steps, with a cleanup game |
| 27 | done 2026-12-04 | sam-goes-to-bed-on-time | Good Habits | original | Read aloud | Bedtime routine, links to bedtime chart |
| 28 | done 2026-12-06 | rainbow-plate-day | Good Habits | original | Early reader | Trying colorful fruits and vegetables, MyPlate facts |
| 29 | done 2026-12-07 | the-piggy-bank-plan | Good Habits | original | Confident reader | Saving money for a goal |
| 30 | done 2026-12-08 | the-screen-time-timer | Good Habits | original | Early reader | Balancing screens and play |
| 31 | done 2026-12-09 | washing-hands-superhero | Good Habits | original | Read aloud | Handwashing steps from the CDC |
| 32 | done 2026-12-10 | helping-dad-in-the-kitchen | Family and Respect | original | Early reader | Helping parents and saying thank you |
| 33 | done 2026-12-11 | grandpas-garden-secret | Family and Respect | original | Early reader | Respecting elders and learning from them |
| 34 | done 2026-12-12 | listening-to-mom | Family and Respect | original | Read aloud | Why we listen to parents, gently told |
| 35 | done 2026-12-15 | the-family-chore-team | Family and Respect | original | Early reader | Everyone helps at home, links to chore chart |
| 36 | done 2026-12-16 | a-letter-for-grandma | Family and Respect | original | Confident reader | Showing love to grandparents |
| 37 | done 2026-12-17 | the-new-baby-sister | Family and Respect | original | Early reader | Big sibling feelings and helping |
| 38 | done 2026-12-18 | the-magic-words | Good Communication | original | Read aloud | Please, thank you and sorry |
| 39 | done 2026-12-21 | the-big-sorry | Good Communication | original | Early reader | How to say sorry and fix it |
| 40 | done 2026-12-19 | the-listening-ears | Good Communication | original | Read aloud | Taking turns to talk and listen |
| 41 | done 2026-12-20 | the-truth-about-the-broken-vase | Good Communication | original | Early reader | Telling the truth even when it is hard |
| 42 | done 2026-12-22 | using-words-not-shouts | Good Communication | original | Early reader | Naming feelings and calming down |
| 43 | done 2026-12-23 | asking-for-help-is-brave | Good Communication | original | Early reader | When and how to ask a grown up for help |
| 44 | done 2026-12-22 | the-new-kid-at-school | Kindness and Friends | original | Early reader | Making a new friend feel welcome |
| 45 | done 2026-12-23 | sharing-the-red-bike | Kindness and Friends | original | Read aloud | Sharing and taking turns |
| 46 | done 2026-12-24 | the-kindness-jar | Kindness and Friends | original | Early reader | Small kind acts add up, with a kindness jar activity |
| 47 | done 2026-12-25 | the-lonely-bench | Kindness and Friends | original | Confident reader | Including others at recess |
| 48 | done 2026-12-24 | the-raindrop-who-traveled | Learning and Science | original | Early reader | The water cycle, NOAA facts |
| 49 | done 2026-12-25 | the-little-seed | Learning and Science | original | Read aloud | How seeds grow, with a bean in a jar activity |
| 50 | done 2026-12-26 | the-trip-to-the-planets | Learning and Science | original | Confident reader | The planets in order, NASA facts |
| 51 | done 2026-12-27 | the-four-seasons-tree | Learning and Science | original | Read aloud | Seasons through one tree's year |
| 52 | done 2026-12-28 | the-recycling-robot | Learning and Science | original | Early reader | Sorting recycling, EPA facts |
| 53 | done 2026-12-29 | the-busy-bees | Learning and Science | original | Early reader | How bees help flowers, USDA facts |
| 54 | done 2026-12-30 | counting-stars-at-the-campout | Learning and Science | original | Read aloud | Counting to 10 and night sky facts |
| 55 | done 2026-11-30 | the-snowflake-who-was-different | Holiday Stories | original | Read aloud | Every snowflake is unique, NOAA facts |
| 56 | done 2026-11-25 | the-christmas-cookie-mix-up | Holiday Stories | original | Early reader | Sharing and giving at Christmas |
| 57 | done 2026-11-26 | the-reindeer-who-was-late | Holiday Stories | original | Early reader | Patience and teamwork (our own reindeer, no famous ones) |
| 58 | done 2026-12-02 | the-new-years-promise | Holiday Stories | original | Early reader | Setting a small goal for the new year |
| 59 | todo | the-valentines-surprise | Holiday Stories | original | Read aloud | Showing kindness to classmates |
| 60 | todo | the-hundredth-day-party | Holiday Stories | original | Early reader | Counting to 100 at school |
| 61 | done 2026-12-13 | the-christmas-giving-box | Holiday Stories | original | Early reader | Giving toys and food at Christmas, with a family giving box activity |
| 62 | done 2026-12-14 | the-snowman-who-shared-his-scarf | Holiday Stories | original | Read aloud | Sharing warmth with a friend on a cold Christmas Eve |
| 63 | done 2026-12-13 | the-shortest-day-lantern-walk | Learning and Science | original | Early reader | The winter solstice and short winter days, NASA or NOAA facts |
| 64 | done 2026-12-26 | the-little-red-hen | Classic Tales | classic: English folk tale | Read aloud | Everyone helps, everyone shares (kind ending where the friends learn to help) |
| 65 | done 2026-12-27 | stone-soup | Classic Tales | classic: European folk tale | Early reader | Sharing a little makes a lot for everyone |
| 66 | done 2026-12-28 | the-gingerbread-man | Classic Tales | classic: American folk tale (St. Nicholas Magazine, 1875) | Read aloud | Gentle ending; staying close and not trusting tricksters |
| 67 | done 2026-12-29 | the-golden-goose | Classic Tales | classic: Brothers Grimm | Confident reader | Kindness to strangers comes back to you |
| 68 | done 2026-12-30 | the-princess-and-the-pea | Classic Tales | classic: Hans Christian Andersen | Early reader | Noticing small things and being yourself |
| 69 | done 2026-12-31 | the-dog-and-his-reflection | Classic Tales | classic: Aesop's Fables | Read aloud | Being happy with what you have |
| 70 | done 2027-01-02 | the-milkmaid-and-her-pail | Classic Tales | classic: Aesop's Fables | Early reader | Dream big, but take one step at a time |
| 71 | todo | how-the-rhinoceros-got-his-skin | Jungle Tales | classic: Rudyard Kipling, Just So Stories (1902) | Early reader | Good manners and sharing food |
| 72 | todo | the-white-seal | Jungle Tales | classic: Rudyard Kipling, The Jungle Book (1894) | Confident reader | Never giving up on finding a safe home, told gently |
| 73 | todo | how-the-whale-got-his-throat | Jungle Tales | classic: Rudyard Kipling, Just So Stories (1902) | Early reader | Thinking your way out of trouble |
| 74 | todo | the-butterfly-that-stamped | Jungle Tales | classic: Rudyard Kipling, Just So Stories (1902) | Confident reader | Not bragging, and keeping peace at home |
| 75 | done 2027-01-01 | the-ready-for-school-race | Good Habits | original | Read aloud | Getting ready in the morning, links to morning routine chart |
| 76 | todo | the-water-bottle-buddy | Good Habits | original | Early reader | Drinking water during the day, CDC facts |
| 77 | todo | the-library-book-promise | Good Habits | original | Early reader | Taking care of borrowed things |
| 78 | todo | the-coat-flip-trick | Good Habits | original | Read aloud | Learning to do things by yourself |
| 79 | todo | the-grandparents-video-call | Family and Respect | original | Read aloud | Kind words and good manners with faraway family |
| 80 | todo | the-homework-helper-sibling | Family and Respect | original | Early reader | Patience and helping a younger brother or sister |
| 81 | todo | the-family-game-night | Family and Respect | original | Early reader | Taking turns and losing kindly |
| 82 | todo | the-inside-voice-outside-voice | Good Communication | original | Read aloud | Using the right voice for the place |
| 83 | todo | waiting-my-turn-to-talk | Good Communication | original | Early reader | Not interrupting, with a talking stick activity |
| 84 | todo | the-thank-you-letter | Good Communication | original | Confident reader | Writing a real thank you note, links to Christmas thank you notes |
| 85 | todo | the-snow-day-helpers | Kindness and Friends | original | Early reader | Helping a neighbor after a snowfall |
| 86 | todo | when-best-friends-disagree | Kindness and Friends | original | Confident reader | Solving a disagreement kindly |
| 87 | todo | the-card-for-everyone | Kindness and Friends | original | Read aloud | Including every classmate |
| 88 | todo | why-the-moon-changes-shape | Learning and Science | original | Early reader | Moon phases, NASA facts, with a moon diary activity |
| 89 | todo | the-penguin-and-polar-bear-mix-up | Learning and Science | original | Read aloud | Penguins live in the south, polar bears in the north, NOAA or zoo facts |
| 90 | done 2026-12-20 | the-dream-kindness-paper-chain | Holiday Stories | original | Early reader | Kindness and fairness for Martin Luther King Jr. Day, facts from official sources, no likeness of real people |
| 91 | todo | the-dove-and-the-ant | Classic Tales | classic: Aesop's Fables | Read aloud | One good turn deserves another |
| 92 | todo | the-bundle-of-sticks | Classic Tales | classic: Aesop's Fables | Early reader | A family is stronger together |
| 93 | todo | the-bremen-town-musicians | Classic Tales | classic: Brothers Grimm | Early reader | Friends who feel left behind find a home together, told gently |
| 94 | todo | the-sweet-porridge | Classic Tales | classic: Brothers Grimm | Read aloud | Listening carefully and remembering the right words |
| 95 | todo | the-mice-that-set-the-elephants-free | Jungle Tales | classic: Panchatantra | Early reader | Small friends can help big friends |
| 96 | todo | the-cat-that-walked-by-himself | Jungle Tales | classic: Rudyard Kipling, Just So Stories (1902) | Confident reader | Making fair deals and being yourself |
| 97 | todo | how-the-first-letter-was-written | Jungle Tales | classic: Rudyard Kipling, Just So Stories (1902) | Confident reader | Why clear pictures and words matter |
| 98 | todo | the-quarrelsome-quails | Jungle Tales | classic: Jataka Tales | Early reader | Working together instead of quarreling |
| 99 | todo | birbals-khichdi | Classic Tales | classic: Akbar and Birbal folk tale | Early reader | Being fair and keeping promises |
| 100 | todo | thumbelina | Classic Tales | classic: Hans Christian Andersen | Confident reader | Kindness to a hurt swallow comes back to you, told gently |
| 101 | todo | the-sneeze-in-your-elbow | Good Habits | original | Read aloud | Covering coughs and sneezes, CDC facts |
| 102 | todo | the-backpack-check | Good Habits | original | Early reader | Packing your own school bag the night before |
| 103 | todo | the-tidy-up-song | Good Habits | original | Read aloud | Putting toys away after play |
| 104 | todo | the-sunscreen-shield | Good Habits | original | Early reader | Sun safety, AAP or CDC facts |
| 105 | todo | the-family-recipe | Family and Respect | original | Early reader | Learning a family dish from a grandparent |
| 106 | todo | quiet-please-baby-is-napping | Family and Respect | original | Read aloud | Being gentle when a little sibling naps |
| 107 | todo | the-moving-day | Family and Respect | original | Confident reader | Big feelings about moving to a new home |
| 108 | todo | the-feelings-weather-report | Good Communication | original | Early reader | Naming feelings with weather words |
| 109 | todo | the-polite-phone-call | Good Communication | original | Early reader | Answering the phone and taking a message |
| 110 | todo | the-i-feel-sentence | Good Communication | original | Confident reader | Saying how you feel without blaming |
| 111 | todo | the-lost-mitten | Kindness and Friends | original | Read aloud | Returning lost things to their owner |
| 112 | todo | the-get-well-card | Kindness and Friends | original | Early reader | Cheering up a friend who is sick at home |
| 113 | todo | the-welcome-basket | Kindness and Friends | original | Early reader | Welcoming a new neighbor |
| 114 | todo | hello-in-sign-language | Kindness and Friends | original | Confident reader | Learning a few signs to include a friend, facts from NIDCD |
| 115 | todo | the-magnet-hunt | Learning and Science | original | Early reader | What magnets pick up, with a magnet hunt activity |
| 116 | todo | the-rainbow-after-the-rain | Learning and Science | original | Read aloud | How rainbows form, NOAA facts |
| 117 | todo | the-caterpillar-countdown | Learning and Science | original | Read aloud | Butterfly life cycle, zoo or USDA facts |
| 118 | todo | the-fossil-dig | Learning and Science | original | Confident reader | How fossils form, Smithsonian or museum facts |
| 119 | todo | the-lunar-new-year-lanterns | Holiday Stories | original | Early reader | Lunar New Year with family, museum or official facts, check the date |
| 120 | todo | the-earth-day-cleanup | Holiday Stories | original | Early reader | Earth Day park cleanup, EPA facts |
